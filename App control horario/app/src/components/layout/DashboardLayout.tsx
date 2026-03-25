'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    userName?: string;
    onLogout?: () => void;
}

export function DashboardLayout({
    children,
    title,
    subtitle,
    userName,
    onLogout
}: DashboardLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            <Sidebar
                onLogout={onLogout}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <div className={cn(
                "transition-all duration-300",
                "lg:ml-64" // Fixed margin only on large screens
            )}>
                <Header
                    title={title}
                    subtitle={subtitle}
                    userName={userName}
                    onMenuClick={() => setIsSidebarOpen(true)}
                />

                <main className="p-4 md:p-8">
                    {children}
                </main>
            </div>

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}
        </div>
    );
}
