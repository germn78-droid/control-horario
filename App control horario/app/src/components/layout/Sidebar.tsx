'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    FileBarChart,
    ShieldCheck,
    Link as LinkIcon,
    ChevronLeft,
    ChevronRight,
    Rocket,
    Bell,
    Clock,
    X
} from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';

interface NavItem {
    label: string;
    href: string;
    icon: React.ElementType;
}

interface SidebarProps {
    onLogout?: () => void;
    isOpen?: boolean;
    onClose?: () => void;
}

export function Sidebar({ onLogout, isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const [isAdmin, setIsAdmin] = React.useState(false);

    React.useEffect(() => {
        async function checkAdmin() {
            try {
                const supabase = getSupabaseClient();
                const { data: { user }, error: authError } = await supabase.auth.getUser();

                if (user) {
                    const { data, error: dbError } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', user.id)
                        .single();

                    setIsAdmin(data?.role === 'admin');
                }
            } catch (e) {
                // Fail silently or log to specialized logger
            }
        }
        checkAdmin();
    }, []);

    const links: NavItem[] = [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Reportes', href: '/reports', icon: FileBarChart },
    ];

    if (isAdmin) {
        links.push(
            { label: 'Administración', href: '/admin', icon: ShieldCheck },
            { label: 'Solicitudes', href: '/admin/approvals', icon: Bell }
        );
    }

    return (
        <aside className={cn(
            "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[var(--color-sidebar-bg)] text-white transition-transform duration-300 lg:translate-x-0",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}>
            {/* Logo & Close Button */}
            <div className="flex h-16 items-center justify-between gap-3 px-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]">
                        <Clock className="h-5 w-5 text-[var(--color-sidebar-bg)]" />
                    </div>
                    <span className="text-lg font-semibold">TimeTrack</span>
                </div>

                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="lg:hidden p-2 text-[var(--color-sidebar-text-muted)] hover:text-white"
                >
                    <X className="h-6 w-6" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6">
                <ul className="space-y-2">
                    {links.map((item) => {
                        const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={onClose}
                                    className={cn(
                                        'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                                        isActive
                                            ? 'bg-[var(--color-primary)] text-[var(--color-sidebar-bg)]'
                                            : 'text-[var(--color-sidebar-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>



            {/* Logout */}
            <div className="border-t border-white/10 p-4">
                <button
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[var(--color-sidebar-text-muted)] transition-colors hover:bg-[var(--color-sidebar-hover)] hover:text-white"
                >
                    <LinkIcon className="h-5 w-5" />
                    Cerrar sesión
                </button>
            </div>
        </aside>
    );
}
