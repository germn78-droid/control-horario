'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { getSupabaseClient } from '@/lib/supabase';

export default function DashboardLayoutWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [userName, setUserName] = React.useState('Usuario');

    React.useEffect(() => {
        async function loadUser() {
            const supabase = getSupabaseClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Try to get profile name
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name')
                    .eq('id', user.id)
                    .single() as { data: { full_name: string | null } | null };

                setUserName(profile?.full_name || user.email?.split('@')[0] || 'Usuario');
            }
        }
        loadUser();
    }, []);

    const handleLogout = async () => {
        const supabase = getSupabaseClient();
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    return (
        <DashboardLayout
            title="Dashboard"
            subtitle="Gestiona tu jornada laboral"
            userName={userName}
            onLogout={handleLogout}
        >
            {children}
        </DashboardLayout>
    );
}
