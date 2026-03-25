import { createBrowserClient } from '@supabase/ssr';

/**
 * Supabase client for browser-side usage
 * Uses any type to avoid strict typing issues with Supabase generated types
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let client: ReturnType<typeof createBrowserClient<any>> | null = null;

// Check if we're in a browser environment or if env vars exist
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isConfigured = supabaseUrl && supabaseAnonKey;

export function getSupabaseClient() {
    if (!isConfigured) {
        // Return a mock client for build time / when not configured
        // This allows static pages to build without Supabase credentials
        return {
            auth: {
                getUser: async () => ({ data: { user: null }, error: null }),
                signInWithPassword: async () => ({ data: { user: null }, error: { message: 'Supabase not configured' } }),
                signUp: async () => ({ data: { user: null }, error: { message: 'Supabase not configured' } }),
                signOut: async () => ({ error: null }),
            },
            from: () => ({
                select: () => ({
                    eq: () => ({
                        in: () => ({
                            order: () => ({
                                limit: () => ({
                                    single: async () => ({ data: null, error: null }),
                                }),
                            }),
                        }),
                        is: () => ({
                            single: async () => ({ data: null, error: null }),
                        }),
                        order: () => ({
                            single: async () => ({ data: null, error: null }),
                        }),
                        single: async () => ({ data: null, error: null }),
                        gte: () => ({
                            lte: () => ({
                                order: async () => ({ data: [], error: null }),
                            }),
                        }),
                    }),
                    order: () => ({
                        limit: async () => ({ data: [], error: null }),
                    }),
                }),
                insert: () => ({
                    select: () => ({
                        single: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
                    }),
                }),
                update: () => ({
                    eq: () => ({
                        select: () => ({
                            single: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
                        }),
                    }),
                }),
                upsert: () => ({
                    select: () => ({
                        single: async () => ({ data: null, error: { message: 'Supabase not configured' } }),
                    }),
                }),
            }),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;
    }

    if (client) {
        return client;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    client = createBrowserClient<any>(supabaseUrl, supabaseAnonKey);
    return client;
}

export type SupabaseClient = ReturnType<typeof getSupabaseClient>;
