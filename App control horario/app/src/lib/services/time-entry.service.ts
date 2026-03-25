import { getSupabaseClient, type TimeEntry, type Break, type TimeEntryWithBreaks } from '@/lib/supabase';

/**
 * Time Entry Service
 * Handles all business logic for time tracking operations
 * Follows SoC principle - separates data access from UI
 */

export class TimeEntryService {
    private supabase = getSupabaseClient();

    /**
     * Get active time entry for current user
     */
    async getActiveEntry(): Promise<TimeEntryWithBreaks | null> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) return null;

        const { data: entry, error } = await this.supabase
            .from('time_entries')
            .select('*')
            .eq('user_id', user.user.id)
            .in('status', ['active', 'paused'])
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error || !entry) return null;

        const { data: breaks } = await this.supabase
            .from('breaks')
            .select('*')
            .eq('time_entry_id', entry.id)
            .order('break_start', { ascending: true });

        return {
            ...entry,
            breaks: breaks || []
        } as TimeEntryWithBreaks;
    }

    /**
     * RF-003: Check in - Start a new work session
     */
    /**
     * RF-003: Check in - Start a new work session
     * Modified: Resumes existing daily entry if found (treating gap as break)
     */
    async checkIn(): Promise<TimeEntry> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) throw new Error('Usuario no autenticado');

        // Check if there's any entry for today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        console.log('[CheckIn Debug] Filtering from:', today.toISOString());

        const { data: todaysEntry, error: queryError } = await this.supabase
            .from('time_entries')
            .select('*')
            .eq('user_id', user.user.id)
            .gte('check_in', today.toISOString())
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        console.log('[CheckIn Debug] Query Result:', { todaysEntry, queryError });

        if (todaysEntry) {
            console.log('[CheckIn Debug] Entry found with status:', todaysEntry.status);
            if (todaysEntry.status === 'active' || todaysEntry.status === 'paused') {
                throw new Error('Ya tienes una jornada activa.');
            }

            if (todaysEntry.status === 'completed') {
                throw new Error('Ya has completado tu jornada de hoy. Si necesitas corregir algo, solicita una modificación al administrador.');
            }
        }

        console.log('[CheckIn Debug] Starting fresh entry');
        // New entry
        const { data, error } = await this.supabase
            .from('time_entries')
            .insert({
                user_id: user.user.id,
                check_in: new Date().toISOString(),
                status: 'active'
            })
            .select()
            .maybeSingle();

        if (error) throw new Error('Error al registrar entrada: ' + error.message);
        return data as TimeEntry;
    }

    /**
     * RF-004 + RF-006: Check out - End work session
     * Validates that no break is currently active
     */
    async checkOut(entryId: string): Promise<TimeEntry> {
        // RF-006: Validate no active break
        const { data: activeBreak } = await this.supabase
            .from('breaks')
            .select('*')
            .eq('time_entry_id', entryId)
            .is('break_end', null)
            .maybeSingle();

        if (activeBreak) {
            throw new Error('No puedes finalizar la jornada con un descanso activo. Por favor, finaliza el descanso primero.');
        }

        // Calculate total break time
        const { data: breaks } = await this.supabase
            .from('breaks')
            .select('duration_min')
            .eq('time_entry_id', entryId);

        const totalBreakMinutes = (breaks as { duration_min: number | null }[] | null)?.reduce((sum, b) => sum + (b.duration_min || 0), 0) || 0;

        // Get entry to calculate hours
        const { data: entry } = await this.supabase
            .from('time_entries')
            .select('check_in')
            .eq('id', entryId)
            .single();

        if (!entry) throw new Error('Jornada no encontrada');

        const checkOut = new Date();
        const checkIn = new Date(entry.check_in);
        const totalMinutes = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60);
        const netHours = Math.max(0, (totalMinutes - totalBreakMinutes) / 60);

        const { data, error } = await this.supabase
            .from('time_entries')
            .update({
                check_out: checkOut.toISOString(),
                status: 'completed',
                total_hours: parseFloat(netHours.toFixed(2))
            })
            .eq('id', entryId)
            .select()
            .single();

        if (error) throw new Error('Error al registrar salida: ' + error.message);
        return data as TimeEntry;
    }

    /**
     * RF-005: Start break
     */
    async startBreak(entryId: string): Promise<Break> {
        // Update entry status to paused
        await this.supabase
            .from('time_entries')
            .update({ status: 'paused' })
            .eq('id', entryId);

        const { data, error } = await this.supabase
            .from('breaks')
            .insert({
                time_entry_id: entryId,
                break_start: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw new Error('Error al iniciar descanso: ' + error.message);
        return data as Break;
    }

    /**
     * RF-005: End break
     */
    async endBreak(breakId: string, entryId: string): Promise<Break> {
        // Get break start time
        const { data: breakData } = await this.supabase
            .from('breaks')
            .select('break_start')
            .eq('id', breakId)
            .single();

        if (!breakData) throw new Error('Descanso no encontrado');

        const breakEnd = new Date();
        const breakStart = new Date(breakData.break_start);
        const durationMin = Math.round((breakEnd.getTime() - breakStart.getTime()) / (1000 * 60));

        const { data, error } = await this.supabase
            .from('breaks')
            .update({
                break_end: breakEnd.toISOString(),
                duration_min: durationMin
            })
            .eq('id', breakId)
            .select()
            .single();

        if (error) throw new Error('Error al finalizar descanso: ' + error.message);

        // Update entry status back to active
        await this.supabase
            .from('time_entries')
            .update({ status: 'active' })
            .eq('id', entryId);

        return data as Break;
    }

    /**
     * Get recent entries for dashboard
     */
    async getRecentEntries(limit: number = 5): Promise<TimeEntry[]> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) return [];

        const { data, error } = await this.supabase
            .from('time_entries')
            .select('*')
            .eq('user_id', user.user.id)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) return [];
        return (data || []) as TimeEntry[];
    }

    /**
     * Get entries for date range (for reports)
     */
    async getEntriesForDateRange(startDate: Date, endDate: Date): Promise<TimeEntryWithBreaks[]> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) return [];

        const { data: entries, error } = await this.supabase
            .from('time_entries')
            .select('*')
            .eq('user_id', user.user.id)
            .gte('check_in', startDate.toISOString())
            .lte('check_in', endDate.toISOString())
            .order('check_in', { ascending: false });

        if (error || !entries) return [];

        // Get breaks for all entries
        const entriesWithBreaks: TimeEntryWithBreaks[] = await Promise.all(
            (entries as TimeEntry[]).map(async (entry) => {
                const { data: breaks } = await this.supabase
                    .from('breaks')
                    .select('*')
                    .eq('time_entry_id', entry.id);

                return {
                    ...entry,
                    breaks: (breaks || []) as Break[]
                };
            })
        );

        return entriesWithBreaks;
    }

    /**
     * Calculate totals for dashboard summary
     */
    async getTodaySummary(): Promise<{ totalHours: number; entries: number }> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const entries = await this.getEntriesForDateRange(today, tomorrow);

        const totalHours = entries.reduce((sum, entry) => sum + (entry.total_hours || 0), 0);

        return {
            totalHours,
            entries: entries.length
        };
    }

    /**
     * Get week summary
     */
    async getWeekSummary(): Promise<{ totalHours: number; entries: number }> {
        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Monday
        weekStart.setHours(0, 0, 0, 0);

        const entries = await this.getEntriesForDateRange(weekStart, today);

        const totalHours = entries.reduce((sum, entry) => sum + (entry.total_hours || 0), 0);

        return {
            totalHours,
            entries: entries.length
        };
    }
}

// Singleton instance
export const timeEntryService = new TimeEntryService();
