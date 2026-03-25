'use client';

import React, { useState, useEffect } from 'react';
import { Clock, TrendingUp, Calendar, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';
import { timeEntryService } from '@/lib/services/time-entry.service';
import type { TimeEntry } from '@/lib/supabase';
import { formatDate, formatTime, formatHours } from '@/lib/utils';

interface StatCardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: React.ElementType;
    trend?: string;
    color?: 'primary' | 'secondary' | 'success';
}

function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'primary' }: StatCardProps) {
    const colorMap = {
        primary: 'bg-[var(--color-primary)] text-[var(--color-sidebar-bg)]',
        secondary: 'bg-[var(--color-secondary)] text-white',
        success: 'bg-[var(--color-success)] text-white',
    };

    return (
        <Card className="relative overflow-hidden">
            <CardContent className="pb-4 pt-4">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm text-[var(--color-text-muted)] mb-1">{title}</p>
                        <p className="text-3xl font-bold text-[var(--color-text-primary)]">{value}</p>
                        {subtitle && (
                            <p className="text-sm text-[var(--color-text-muted)] mt-1">{subtitle}</p>
                        )}
                    </div>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorMap[color]}`}>
                        <Icon className="h-6 w-6" />
                    </div>
                </div>
                {trend && (
                    <div className="mt-3 flex items-center gap-1 text-sm text-[var(--color-success)]">
                        <ArrowUpRight className="h-4 w-4" />
                        {trend}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

import { CorrectionModal } from './CorrectionModal';
import { Edit3 } from 'lucide-react';

interface RecentEntriesProps {
    entries: TimeEntry[];
    onRefresh?: () => void;
}

function RecentEntries({ entries, onRefresh }: RecentEntriesProps) {
    const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const statusMap = {
        active: { variant: 'active' as const, label: 'Activo' },
        paused: { variant: 'paused' as const, label: 'Pausado' },
        completed: { variant: 'completed' as const, label: 'Completado' },
    };

    const handleRequestCorrection = (entry: TimeEntry) => {
        setSelectedEntry(entry);
        setIsModalOpen(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Jornadas Recientes</CardTitle>
            </CardHeader>
            <CardContent>
                {entries.length === 0 ? (
                    <div className="text-center py-8 text-[var(--color-text-muted)]">
                        <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No hay jornadas registradas</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {entries.map((entry) => {
                            const status = statusMap[entry.status];
                            return (
                                <div
                                    key={entry.id}
                                    className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-background)] hover:bg-[var(--color-surface-hover)] transition-colors group"
                                >
                                    <div className="flex-1">
                                        <p className="font-medium text-[var(--color-text-primary)]">
                                            {formatDate(entry.check_in)}
                                        </p>
                                        <p className="text-sm text-[var(--color-text-muted)]">
                                            {formatTime(entry.check_in)}
                                            {entry.check_out && <> - {formatTime(entry.check_out)}</>}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {entry.total_hours !== null && (
                                            <span className="text-lg font-semibold text-[var(--color-text-primary)]">
                                                {formatHours(entry.total_hours)}h
                                            </span>
                                        )}
                                        <Badge variant={status.variant} dot>
                                            {status.label}
                                        </Badge>

                                        {entry.status === 'completed' && (
                                            <button
                                                onClick={() => handleRequestCorrection(entry)}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-all"
                                                title="Solicitar corrección"
                                            >
                                                <Edit3 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                {selectedEntry && (
                    <CorrectionModal
                        entry={selectedEntry}
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={onRefresh}
                    />
                )}
            </CardContent>
        </Card>
    );
}

interface DashboardStatsProps {
    onRefreshKey?: number;
}

export function DashboardStats({ onRefreshKey }: DashboardStatsProps) {
    const [todayHours, setTodayHours] = useState(0);
    const [weekHours, setWeekHours] = useState(0);
    const [recentEntries, setRecentEntries] = useState<TimeEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadStats() {
            try {
                const [today, week, recent] = await Promise.all([
                    timeEntryService.getTodaySummary(),
                    timeEntryService.getWeekSummary(),
                    timeEntryService.getRecentEntries(5),
                ]);

                setTodayHours(today.totalHours);
                setWeekHours(week.totalHours);
                setRecentEntries(recent);
            } catch (err) {
                console.error('Error loading stats:', err);
            } finally {
                setIsLoading(false);
            }
        }

        loadStats();
    }, [onRefreshKey]);

    if (isLoading) {
        return (
            <div className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="h-32 animate-pulse bg-[var(--color-surface-hover)]" />
                    ))}
                </div>
                <Card className="h-64 animate-pulse bg-[var(--color-surface-hover)]" />
            </div>
        );
    }

    return (
        <div className="grid gap-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Horas Hoy"
                    value={formatHours(todayHours)}
                    subtitle="horas trabajadas"
                    icon={Clock}
                    color="primary"
                />
                <StatCard
                    title="Horas Semana"
                    value={formatHours(weekHours)}
                    subtitle="esta semana"
                    icon={TrendingUp}
                    color="secondary"
                />
                <StatCard
                    title="Jornadas"
                    value={recentEntries.length.toString()}
                    subtitle="últimos registros"
                    icon={Calendar}
                    color="success"
                />
            </div>

            {/* Recent Entries */}
            <RecentEntries entries={recentEntries} onRefresh={() => {
                // Trigger a local reload of stats
                setIsLoading(true);
            }} />
        </div>
    );
}

export { RecentEntries, StatCard };
