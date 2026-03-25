'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Label, Textarea } from '@/components/ui';
import { X, Calendar, Clock, AlertCircle } from 'lucide-react';
import { correctionService } from '@/lib/services/correction.service';
import type { TimeEntry } from '@/lib/supabase';
import { formatDate, formatTime } from '@/lib/utils';

interface CorrectionModalProps {
    entry: TimeEntry;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

// Helper to format ISO strings to YYYY-MM-DDThh:mm required by datetime-local
const formatToDateTimeLocal = (isoString: string | null) => {
    if (!isoString) return '';
    try {
        const date = new Date(isoString);
        if (isNaN(date.getTime())) return '';

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
        return '';
    }
};

export function CorrectionModal({ entry, isOpen, onClose, onSuccess }: CorrectionModalProps) {
    const [reason, setReason] = useState('');
    const [checkIn, setCheckIn] = useState(formatToDateTimeLocal(entry.check_in));
    const [checkOut, setCheckOut] = useState(formatToDateTimeLocal(entry.check_out));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason.trim()) {
            setError('Por favor, indica un motivo para la corrección');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            await correctionService.createRequest({
                time_entry_id: entry.id,
                requested_check_in: new Date(checkIn).toISOString(),
                requested_check_out: checkOut ? new Date(checkOut).toISOString() : undefined,
                reason
            });
            onSuccess?.();
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al enviar solicitud');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
            <Card className="w-full max-w-lg shadow-2xl border-[var(--color-border)] animate-in fade-in zoom-in duration-200">
                <CardHeader className="flex flex-row items-center justify-between border-b border-[var(--color-border)] pb-4">
                    <div>
                        <CardTitle className="text-xl">Solicitar Corrección</CardTitle>
                        <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            Jornada del {formatDate(entry.check_in)}
                        </p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-500 text-sm">
                                <AlertCircle className="h-4 w-4" />
                                {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="check_in" className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-[var(--color-primary)]" />
                                    Nueva Entrada
                                </Label>
                                <Input
                                    id="check_in"
                                    type="datetime-local"
                                    value={checkIn}
                                    onChange={(e) => setCheckIn(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="check_out" className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-red-500" />
                                    Nueva Salida
                                </Label>
                                <Input
                                    id="check_out"
                                    type="datetime-local"
                                    value={checkOut}
                                    onChange={(e) => setCheckOut(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reason">Motivo del cambio</Label>
                            <Textarea
                                id="reason"
                                placeholder="Ej: Me olvidé de fichar la salida a tiempo..."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="resize-none h-24"
                                required
                            />
                        </div>

                        <div className="flex gap-3 justify-end pt-4">
                            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                                Cancelar
                            </Button>
                            <Button type="submit" isLoading={isLoading}>
                                Enviar Solicitud
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
