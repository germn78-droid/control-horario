'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, Square, Coffee } from 'lucide-react';
import { Card, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { timeEntryService } from '@/lib/services/time-entry.service';
import type { TimeEntryWithBreaks } from '@/lib/supabase';
import { formatTime } from '@/lib/utils';

interface TimeTrackerProps {
    onUpdate?: () => void;
}

export function TimeTracker({ onUpdate }: TimeTrackerProps) {
    const [activeEntry, setActiveEntry] = useState<TimeEntryWithBreaks | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [elapsedTime, setElapsedTime] = useState<string>('00:00:00');

    // Calculate elapsed time
    const calculateElapsed = useCallback(() => {
        if (!activeEntry) {
            setElapsedTime('00:00:00');
            return;
        }

        const checkIn = new Date(activeEntry.check_in);
        const now = new Date();

        // Calculate total break time
        let breakTime = 0;
        activeEntry.breaks.forEach(b => {
            if (b.break_end) {
                breakTime += new Date(b.break_end).getTime() - new Date(b.break_start).getTime();
            } else if (activeEntry.status === 'paused') {
                // Active break
                breakTime += now.getTime() - new Date(b.break_start).getTime();
            }
        });

        let elapsed = now.getTime() - checkIn.getTime();

        // Only subtract break time if not currently on break
        if (activeEntry.status !== 'paused') {
            elapsed -= breakTime;
        } else {
            // If on break, show time until break started
            const activeBreak = activeEntry.breaks.find(b => !b.break_end);
            if (activeBreak) {
                elapsed = new Date(activeBreak.break_start).getTime() - checkIn.getTime();
                elapsed -= (breakTime - (now.getTime() - new Date(activeBreak.break_start).getTime()));
            }
        }

        const hours = Math.floor(elapsed / (1000 * 60 * 60));
        const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((elapsed % (1000 * 60)) / 1000);

        setElapsedTime(
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
    }, [activeEntry]);

    // Load active entry
    const loadActiveEntry = useCallback(async () => {
        try {
            const entry = await timeEntryService.getActiveEntry();
            setActiveEntry(entry);
        } catch (err) {
            console.error('Error loading active entry:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadActiveEntry();
    }, [loadActiveEntry]);

    // Update elapsed time every second
    useEffect(() => {
        calculateElapsed();
        const interval = setInterval(calculateElapsed, 1000);
        return () => clearInterval(interval);
    }, [calculateElapsed]);

    const handleCheckIn = async () => {
        setActionLoading('checkin');
        setError(null);
        try {
            await timeEntryService.checkIn();
            await loadActiveEntry();
            onUpdate?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al registrar entrada');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCheckOut = async () => {
        if (!activeEntry) return;
        setActionLoading('checkout');
        setError(null);
        try {
            await timeEntryService.checkOut(activeEntry.id);
            setActiveEntry(null);
            onUpdate?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al registrar salida');
        } finally {
            setActionLoading(null);
        }
    };

    const handleStartBreak = async () => {
        if (!activeEntry) return;
        setActionLoading('break');
        setError(null);
        try {
            await timeEntryService.startBreak(activeEntry.id);
            await loadActiveEntry();
            onUpdate?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al iniciar descanso');
        } finally {
            setActionLoading(null);
        }
    };

    const handleEndBreak = async () => {
        if (!activeEntry) return;
        const activeBreak = activeEntry.breaks.find(b => !b.break_end);
        if (!activeBreak) return;

        setActionLoading('break');
        setError(null);
        try {
            await timeEntryService.endBreak(activeBreak.id, activeEntry.id);
            await loadActiveEntry();
            onUpdate?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al finalizar descanso');
        } finally {
            setActionLoading(null);
        }
    };

    if (isLoading) {
        return (
            <Card className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full mx-auto"></div>
                <p className="mt-4 text-[var(--color-text-muted)]">Cargando...</p>
            </Card>
        );
    }

    const isActive = activeEntry?.status === 'active';
    const isPaused = activeEntry?.status === 'paused';

    return (
        <Card className="relative overflow-hidden">
            {/* Status indicator gradient */}
            <div
                className={`absolute top-0 left-0 right-0 h-1 ${isActive
                        ? 'bg-[var(--color-success)]'
                        : isPaused
                            ? 'bg-[var(--color-warning)]'
                            : 'bg-[var(--color-border)]'
                    }`}
            />

            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Control de Jornada</CardTitle>
                {activeEntry && (
                    <Badge
                        variant={isActive ? 'active' : 'paused'}
                        dot
                    >
                        {isActive ? 'Trabajando' : 'En descanso'}
                    </Badge>
                )}
            </CardHeader>

            <div className="px-6 pb-6">
                {/* Timer Display */}
                <div className="text-center mb-6">
                    <div className={`text-5xl font-bold tracking-tight ${isPaused ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-primary)]'
                        }`}>
                        {elapsedTime}
                    </div>
                    {activeEntry && (
                        <p className="text-sm text-[var(--color-text-muted)] mt-2">
                            Entrada: {formatTime(activeEntry.check_in)}
                            {activeEntry.breaks.length > 0 && (
                                <> · {activeEntry.breaks.length} descanso(s)</>
                            )}
                        </p>
                    )}
                </div>

                {/* Error message */}
                {error && (
                    <div className="mb-4 rounded-xl bg-[var(--color-danger)]/10 p-3 text-sm text-[var(--color-danger)] text-center">
                        {error}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                    {!activeEntry ? (
                        // No active entry - show Check In button
                        <Button
                            onClick={handleCheckIn}
                            fullWidth
                            size="lg"
                            isLoading={actionLoading === 'checkin'}
                            className="gap-2"
                        >
                            <Play className="h-5 w-5" />
                            Iniciar Jornada
                        </Button>
                    ) : (
                        // Active entry - show controls
                        <>
                            {isActive ? (
                                // Working - can take break or end shift
                                <>
                                    <Button
                                        onClick={handleStartBreak}
                                        variant="outline"
                                        size="lg"
                                        isLoading={actionLoading === 'break'}
                                        className="flex-1 gap-2"
                                    >
                                        <Coffee className="h-5 w-5" />
                                        Descanso
                                    </Button>
                                    <Button
                                        onClick={handleCheckOut}
                                        variant="danger"
                                        size="lg"
                                        isLoading={actionLoading === 'checkout'}
                                        className="flex-1 gap-2"
                                    >
                                        <Square className="h-5 w-5" />
                                        Fin Jornada
                                    </Button>
                                </>
                            ) : (
                                // On break - can only end break
                                <Button
                                    onClick={handleEndBreak}
                                    fullWidth
                                    size="lg"
                                    variant="secondary"
                                    isLoading={actionLoading === 'break'}
                                    className="gap-2"
                                >
                                    <Pause className="h-5 w-5" />
                                    Fin Descanso
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </Card>
    );
}
