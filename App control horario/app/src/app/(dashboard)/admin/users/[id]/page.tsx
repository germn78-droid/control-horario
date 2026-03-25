'use client';

import React, { useEffect, useState, use } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from '@/components/ui';
import { adminService } from '@/lib/services/admin.service';
import { TimeEntryWithBreaks } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Calendar, Clock } from 'lucide-react';
import { formatDuration, formatHours } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [entries, setEntries] = useState<TimeEntryWithBreaks[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadHistory() {
            try {
                const data = await adminService.getUserHistory(id);
                setEntries(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        loadHistory();
    }, [id]);

    if (loading) return <Loader2 className="h-8 w-8 animate-spin" />;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Historial de Empleado</h1>
                    <p className="text-sm text-gray-500">ID: {id}</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Registro de Jornadas</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-[#1a1a1a] text-gray-400">
                                <tr>
                                    <th className="p-3">Fecha</th>
                                    <th className="p-3 hidden sm:table-cell">Entrada</th>
                                    <th className="p-3 hidden md:table-cell">Salida</th>
                                    <th className="p-3">Estado</th>
                                    <th className="p-3 hidden lg:table-cell">Descansos</th>
                                    <th className="p-3 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {entries.map((entry) => (
                                    <tr key={entry.id}>
                                        <td className="p-3">
                                            <div className="font-medium">
                                                {format(new Date(entry.check_in), 'dd/MM/yy')}
                                            </div>
                                            <div className="sm:hidden text-xs text-gray-500 mt-1">
                                                {format(new Date(entry.check_in), 'HH:mm')}
                                                {entry.check_out && ` - ${format(new Date(entry.check_out), 'HH:mm')}`}
                                            </div>
                                        </td>
                                        <td className="p-3 hidden sm:table-cell">
                                            {format(new Date(entry.check_in), 'HH:mm')}
                                        </td>
                                        <td className="p-3 hidden md:table-cell">
                                            {entry.check_out ? format(new Date(entry.check_out), 'HH:mm') : '-'}
                                        </td>
                                        <td className="p-3">
                                            <Badge variant={entry.status === 'active' ? 'active' : 'default'} className="scale-75 origin-left">
                                                {entry.status}
                                            </Badge>
                                        </td>
                                        <td className="p-3 hidden lg:table-cell text-gray-500">
                                            {entry.breaks.length > 0 ? (
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {entry.breaks.reduce((acc, b) => acc + (b.duration_min || 0), 0)} min
                                                </span>
                                            ) : '-'}
                                        </td>
                                        <td className="p-3 text-right font-bold whitespace-nowrap">
                                            {entry.total_hours ? `${formatHours(Number(entry.total_hours))}h` : '-'}
                                        </td>
                                    </tr>
                                ))}
                                {entries.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-gray-500">
                                            No hay registros disponibles.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
