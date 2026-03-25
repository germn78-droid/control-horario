/**
 * Database types for Supabase tables
 * Matches the schema defined in the requirements document
 */

export type TimeEntryStatus = 'active' | 'paused' | 'completed';

export interface Profile {
    id: string;
    full_name: string | null;
    role: 'user' | 'admin';
    updated_at: string;
}

export interface CorrectionRequest {
    id: string;
    user_id: string;
    time_entry_id: string;
    requested_check_in: string | null;
    requested_check_out: string | null;
    reason: string | null;
    status: 'pending' | 'approved' | 'rejected';
    admin_notes: string | null;
    created_at: string;
    updated_at: string;
    profiles?: Profile;
    time_entries?: TimeEntry;
}

export interface TimeEntry {
    id: string;
    user_id: string;
    status: TimeEntryStatus;
    check_in: string;
    check_out: string | null;
    total_hours: number | null;
    created_at: string;
}

export interface Break {
    id: string;
    time_entry_id: string;
    break_start: string;
    break_end: string | null;
    duration_min: number | null;
}

// Extended types for UI
export interface TimeEntryWithBreaks extends TimeEntry {
    breaks: Break[];
}

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: Profile;
                Insert: Omit<Profile, 'updated_at'>;
                Update: Partial<Profile>;
            };
            time_entries: {
                Row: TimeEntry;
                Insert: Omit<TimeEntry, 'id' | 'created_at'>;
                Update: Partial<TimeEntry>;
            };
            breaks: {
                Row: Break;
                Insert: Omit<Break, 'id'>;
                Update: Partial<Break>;
            };
        };
    };
}
