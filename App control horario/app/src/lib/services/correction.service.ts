import { getSupabaseClient, type CorrectionRequest } from '@/lib/supabase';

export class CorrectionService {
    private supabase = getSupabaseClient();

    /**
     * Create a new correction request
     */
    async createRequest(params: {
        time_entry_id: string;
        requested_check_in?: string;
        requested_check_out?: string;
        reason: string;
    }): Promise<CorrectionRequest> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) throw new Error('No autenticado');

        const { data, error } = await this.supabase
            .from('correction_requests')
            .insert({
                user_id: user.user.id,
                time_entry_id: params.time_entry_id,
                requested_check_in: params.requested_check_in,
                requested_check_out: params.requested_check_out,
                reason: params.reason,
                status: 'pending'
            })
            .select()
            .single();

        if (error) throw new Error('Error al crear solicitud: ' + error.message);
        return data as CorrectionRequest;
    }

    /**
     * Get requests for current user
     */
    async getMyRequests(): Promise<CorrectionRequest[]> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) return [];

        const { data, error } = await this.supabase
            .from('correction_requests')
            .select('*, time_entries(*)')
            .eq('user_id', user.user.id)
            .order('created_at', { ascending: false });

        if (error) return [];
        return data as CorrectionRequest[];
    }

    /**
     * Get all pending requests (ADMIN)
     */
    async getPendingRequests(): Promise<CorrectionRequest[]> {
        const { data, error } = await this.supabase
            .from('correction_requests')
            .select('*, profiles(full_name), time_entries(*)')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) return [];
        return data as any[];
    }

    /**
     * Resolve a request (ADMIN)
     */
    async resolveRequest(requestId: string, status: 'approved' | 'rejected', notes?: string): Promise<void> {
        // 1. Get the request details
        const { data: request } = await this.supabase
            .from('correction_requests')
            .select('*')
            .eq('id', requestId)
            .single();

        if (!request) throw new Error('Solicitud no encontrada');

        // 2. If approved, update the time entry
        if (status === 'approved') {
            const updates: any = {};
            if (request.requested_check_in) updates.check_in = request.requested_check_in;
            if (request.requested_check_out) updates.check_out = request.requested_check_out;

            // Recalculate total_hours
            // Fetch current entry and its breaks for accurate calculation
            const { data: entry } = await this.supabase
                .from('time_entries')
                .select('check_in, check_out')
                .eq('id', request.time_entry_id)
                .single();

            if (entry) {
                const finalCheckIn = new Date(updates.check_in || entry.check_in);
                const finalCheckOut = updates.check_out ? new Date(updates.check_out) : (entry.check_out ? new Date(entry.check_out) : null);

                if (finalCheckIn && finalCheckOut) {
                    // Fetch breaks
                    const { data: breaks } = await this.supabase
                        .from('breaks')
                        .select('duration_min')
                        .eq('time_entry_id', request.time_entry_id);

                    const totalBreakMinutes = (breaks as { duration_min: number | null }[] | null)?.reduce((sum, b) => sum + (b.duration_min || 0), 0) || 0;
                    const totalMinutes = (finalCheckOut.getTime() - finalCheckIn.getTime()) / (1000 * 60);
                    const netHours = Math.max(0, (totalMinutes - totalBreakMinutes) / 60);

                    updates.total_hours = parseFloat(netHours.toFixed(2));
                    updates.status = 'completed';
                }
            }

            const { error: updateError } = await this.supabase
                .from('time_entries')
                .update(updates)
                .eq('id', request.time_entry_id);

            if (updateError) throw new Error('Error al actualizar registro horario: ' + updateError.message);
        }

        // 3. Update request status
        const { error: requestError } = await this.supabase
            .from('correction_requests')
            .update({
                status: status,
                admin_notes: notes,
                updated_at: new Date().toISOString()
            })
            .eq('id', requestId);

        if (requestError) throw new Error('Error al actualizar solicitud: ' + requestError.message);
    }
}

export const correctionService = new CorrectionService();
