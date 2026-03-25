// Only re-export client-side utilities
// Server utilities should be imported directly from './server' in Server Components
export { getSupabaseClient } from './client';
export type {
    Database,
    Profile,
    TimeEntry,
    Break,
    TimeEntryStatus,
    TimeEntryWithBreaks,
    CorrectionRequest
} from './types';
