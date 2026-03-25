import { getSupabaseClient, type Profile, type TimeEntryWithBreaks, type Break } from '@/lib/supabase';

/**
 * Admin Service
 * Handles privileged operations for users with 'admin' role
 */
export class AdminService {
    private supabase = getSupabaseClient();

    /**
     * Check if current user is admin
     */
    async isAdmin(): Promise<boolean> {
        const { data: user } = await this.supabase.auth.getUser();
        if (!user.user) return false;

        const { data: profile } = await this.supabase
            .from('profiles')
            .select('role')
            .eq('id', user.user.id)
            .single();

        return profile?.role === 'admin';
    }

    /**
     * Get all users (profiles)
     */
    async getAllUsers(): Promise<Profile[]> {
        const { data, error } = await this.supabase
            .from('profiles')
            .select('*')
            .order('full_name', { ascending: true });

        if (error) throw new Error(error.message);
        return (data || []) as Profile[];
    }

    /**
     * Get dashboard summary stats for all users
     */
    async getAdminStats(): Promise<{
        activeUsers: number;
        totalUsers: number;
        activeEntriesToday: number;
    }> {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get all profiles
        const { count: totalUsers } = await this.supabase
            .from('profiles')
            .select('id', { count: 'exact', head: true });

        // Get entries created today
        const { count: activeEntriesToday } = await this.supabase
            .from('time_entries')
            .select('id', { count: 'exact', head: true })
            .gte('check_in', today.toISOString());

        // Get currently active (not completed) entries
        const { count: activeUsers } = await this.supabase
            .from('time_entries')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'active');

        return {
            totalUsers: totalUsers || 0,
            activeUsers: activeUsers || 0,
            activeEntriesToday: activeEntriesToday || 0
        };
    }

    /**
     * Get full history for a specific user
     */
    async getUserHistory(userId: string): Promise<TimeEntryWithBreaks[]> {
        const { data: entries, error } = await this.supabase
            .from('time_entries')
            .select('*')
            .eq('user_id', userId)
            .order('check_in', { ascending: false });

        if (error) throw new Error(error.message);

        const entriesWithBreaks: TimeEntryWithBreaks[] = await Promise.all(
            (entries || []).map(async (entry: any) => {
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
}

export const adminService = new AdminService();
