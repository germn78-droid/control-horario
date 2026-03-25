'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { correctionService } from '@/lib/services/correction.service';
import type { CorrectionRequest } from '@/lib/supabase';
import { formatDate, formatTime } from '@/lib/utils';
import { Check, X, Clock, User, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminApprovalsPage() {
    const [requests, setRequests] = useState<CorrectionRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    const loadRequests = async () => {
        setLoading(true);
        try {
            const data = await correctionService.getPendingRequests();
            setRequests(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const handleResolve = async (id: string, status: 'approved' | 'rejected') => {
        setProcessingId(id);
        try {
            await correctionService.resolveRequest(id, status);
            setRequests(prev => prev.filter(r => r.id !== id));
        } catch (error) {
            alert('Error al procesar solicitud');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--color-primary)]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Solicitudes de Corrección</h1>
                <p className="text-[var(--color-text-muted)]">
                    Revisa y aprueba los cambios en los registros horarios de los empleados.
                </p>
            </div>

            {requests.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center text-[var(--color-text-muted)]">
                        <Check className="h-12 w-12 mx-auto mb-4 opacity-20 text-green-500" />
                        <p className="text-lg">No hay solicitudes pendientes</p>
                        <p className="text-sm">¡Buen trabajo! Todo está al día.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {requests.map((request: any) => (
                        <Card key={request.id} className="overflow-hidden">
                            <div className="flex flex-col md:flex-row">
                                <div className="flex-1 p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="h-10 w-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
                                            <User className="h-5 w-5 text-[var(--color-primary)]" />
                                        </div>
                                        <div>
                                            <p className="font-bold">{request.profiles?.full_name || 'Empleado'}</p>
                                            <p className="text-xs text-[var(--color-text-muted)]">Solicitado el {formatDate(request.created_at)}</p>
                                        </div>
                                        <Badge className="ml-auto">Pendiente</Badge>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6 bg-[var(--color-background)] p-4 rounded-xl border border-[var(--color-border)]">
                                        <div>
                                            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)] mb-2">Registro Actual</p>
                                            <div className="space-y-1">
                                                <p className="text-sm flex items-center gap-2">
                                                    <Clock className="h-3 w-3 text-red-400" />
                                                    {formatTime(request.time_entries.check_in)} - {request.time_entries.check_out ? formatTime(request.time_entries.check_out) : 'En curso'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="border-l border-[var(--color-border)] pl-6">
                                            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)] mb-2">Cambio Propuesto</p>
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold flex items-center gap-2">
                                                    <Clock className="h-3 w-3 text-green-500" />
                                                    {request.requested_check_in ? formatTime(request.requested_check_in) : formatTime(request.time_entries.check_in)} -
                                                    {request.requested_check_out ? formatTime(request.requested_check_out) : 'Sin cambios'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-4 bg-yellow-500/5 rounded-xl border border-yellow-500/10">
                                        <p className="text-xs font-semibold text-yellow-500 uppercase mb-1 flex items-center gap-1">
                                            <AlertCircle className="h-3 w-3" /> Motivo del cambio:
                                        </p>
                                        <p className="text-sm italic">"{request.reason}"</p>
                                    </div>
                                </div>

                                <div className="bg-[var(--color-surface-hover)] p-6 md:w-48 flex flex-row md:flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-[var(--color-border)]">
                                    <Button
                                        onClick={() => handleResolve(request.id, 'approved')}
                                        className="bg-green-600 hover:bg-green-700 w-full"
                                        isLoading={processingId === request.id}
                                    >
                                        <Check className="h-4 w-4 mr-2" /> Aprobar
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => handleResolve(request.id, 'rejected')}
                                        className="border-red-500 text-red-500 hover:bg-red-500/10 w-full"
                                        isLoading={processingId === request.id}
                                    >
                                        <X className="h-4 w-4 mr-2" /> Rechazar
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
