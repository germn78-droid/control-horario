'use client';

import React from 'react';
import { User, Menu, X } from 'lucide-react';

interface HeaderProps {
    title: string;
    subtitle?: string;
    userName?: string;
    onMenuClick?: () => void;
}

export function Header({ title, subtitle, userName = 'Usuario', onMenuClick }: HeaderProps) {
    const today = new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });

    return (
        <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-background)] px-4 md:px-8 py-4 sticky top-0 z-20">
            {/* Left side - Menu Toggle (Mobile) + Greeting */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                    <Menu className="h-6 w-6 text-[var(--color-text-primary)]" />
                </button>
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-[var(--color-text-primary)] leading-tight">{title}</h1>
                    {subtitle && (
                        <p className="hidden md:block text-sm text-[var(--color-text-muted)]">{subtitle}</p>
                    )}
                </div>
            </div>

            {/* Right side - Date, Actions */}
            <div className="flex items-center gap-3 md:gap-6">

                {/* Date - Hidden on mobile */}
                <div className="hidden md:flex items-center gap-2 rounded-xl bg-[var(--color-surface)] px-4 py-2 text-sm">
                    <span className="text-[var(--color-text-muted)]">{today}</span>
                </div>



                {/* User Avatar */}
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-secondary)]">
                        <User className="h-5 w-5 text-white" />
                    </div>
                    <div className="hidden lg:block">
                        <p className="text-sm font-medium text-[var(--color-text-primary)]">{userName}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">Empleado</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
