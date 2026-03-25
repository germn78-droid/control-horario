'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { timeEntryService } from '@/lib/services/time-entry.service';
import type { TimeEntryWithBreaks } from '@/lib/supabase';
import { formatDate, formatTime, formatHours } from '@/lib/utils';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ReportsPage() {
    const [entries, setEntries] = useState<TimeEntryWithBreaks[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setDate(1); // First day of month
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => {
        return new Date().toISOString().split('T')[0];
    });

    useEffect(() => {
        loadEntries();
    }, [startDate, endDate]);

    const loadEntries = async () => {
        setIsLoading(true);
        try {
            const data = await timeEntryService.getEntriesForDateRange(
                new Date(startDate),
                new Date(endDate + 'T23:59:59')
            );
            setEntries(data);
        } catch (err) {
            console.error('Error loading entries:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // RF-007: Calculate total hours
    const totalHours = entries.reduce((sum, entry) => sum + (entry.total_hours || 0), 0);
    const completedEntries = entries.filter(e => e.status === 'completed').length;

    // RF-008: Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(20);
        doc.setTextColor(26, 26, 46); // sidebar-bg color
        doc.text('Informe de Jornadas', 14, 22);

        doc.setFontSize(12);
        doc.setTextColor(107, 114, 128); // text-muted color
        doc.text(`Período: ${formatDate(startDate)} - ${formatDate(endDate)}`, 14, 32);
        doc.text(`Total horas: ${formatHours(totalHours)}h`, 14, 40);

        // Table
        const tableData = entries.map(entry => [
            formatDate(entry.check_in),
            formatTime(entry.check_in),
            entry.check_out ? formatTime(entry.check_out) : '-',
            entry.breaks.length.toString(),
            entry.total_hours !== null ? `${formatHours(entry.total_hours)}h` : '-',
            entry.status === 'completed' ? 'Completado' : entry.status === 'active' ? 'Activo' : 'Pausado'
        ]);

        autoTable(doc, {
            startY: 50,
            head: [['Fecha', 'Entrada', 'Salida', 'Descansos', 'Horas Netas', 'Estado']],
            body: tableData,
            theme: 'striped',
            headStyles: {
                fillColor: [197, 255, 60], // primary color
                textColor: [26, 26, 46],
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 10,
            }
        });

        doc.save(`informe-jornadas-${startDate}-${endDate}.pdf`);
    };

    // RF-008: Export to CSV
    const exportToCSV = () => {
        const headers = ['Fecha', 'Entrada', 'Salida', 'Descansos', 'Horas Netas', 'Estado'];
        const rows = entries.map(entry => [
            formatDate(entry.check_in),
            formatTime(entry.check_in),
            entry.check_out ? formatTime(entry.check_out) : '',
            entry.breaks.length.toString(),
            entry.total_hours !== null ? formatHours(entry.total_hours) : '',
            entry.status
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `informe-jornadas-${startDate}-${endDate}.csv`;
        link.click();
    };

    const statusMap = {
        active: { variant: 'active' as const, label: 'Activo' },
        paused: { variant: 'paused' as const, label: 'Pausado' },
        completed: { variant: 'completed' as const, label: 'Completado' },
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="py-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Filter className="h-5 w-5 text-[var(--color-text-muted)]" />
                            <span className="font-medium">Filtrar:</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 flex-1">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-[var(--color-text-muted)]">Desde:</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-[var(--color-text-muted)]">Hasta:</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2 md:pt-0">
                            <Button variant="outline" size="sm" onClick={exportToCSV} className="flex-1 md:flex-none">
                                <Download className="h-4 w-4" />
                                <span className="hidden sm:inline">CSV</span>
                            </Button>
                            <Button variant="primary" size="sm" onClick={exportToPDF} className="flex-1 md:flex-none">
                                <FileText className="h-4 w-4" />
                                <span className="hidden sm:inline">PDF</span>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-[var(--color-sidebar-bg)]">
                    <CardContent className="py-4">
                        <p className="text-sm opacity-80">Total Horas</p>
                        <p className="text-3xl font-bold">{formatHours(totalHours)}h</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="py-4">
                        <p className="text-sm text-[var(--color-text-muted)]">Jornadas Completadas</p>
                        <p className="text-3xl font-bold text-[var(--color-text-primary)]">{completedEntries}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="py-4">
                        <p className="text-sm text-[var(--color-text-muted)]">Total Registros</p>
                        <p className="text-3xl font-bold text-[var(--color-text-primary)]">{entries.length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Entries Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Listado de Jornadas
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full"></div>
                        </div>
                    ) : entries.length === 0 ? (
                        <div className="text-center py-12 text-[var(--color-text-muted)]">
                            <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                            <p className="text-lg">No hay jornadas en este período</p>
                            <p className="text-sm">Ajusta las fechas para ver más registros</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto -mx-6 px-6">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[var(--color-border)]">
                                        <th className="px-4 py-3 text-left text-sm font-medium text-[var(--color-text-muted)]">Fecha</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-[var(--color-text-muted)] hidden sm:table-cell">Entrada/Salida</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-[var(--color-text-muted)] hidden lg:table-cell">Descansos</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-[var(--color-text-muted)]">Horas</th>
                                        <th className="px-4 py-3 text-left text-sm font-medium text-[var(--color-text-muted)]">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entries.map((entry) => {
                                        const status = statusMap[entry.status];
                                        const totalBreakMins = entry.breaks.reduce((sum, b) => sum + (b.duration_min || 0), 0);

                                        return (
                                            <tr
                                                key={entry.id}
                                                className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="font-medium whitespace-nowrap">{formatDate(entry.check_in)}</div>
                                                    <div className="sm:hidden text-xs text-[var(--color-text-muted)] mt-1">
                                                        {formatTime(entry.check_in)} - {entry.check_out ? formatTime(entry.check_out) : '...'}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-sm hidden sm:table-cell whitespace-nowrap">
                                                    {formatTime(entry.check_in)}
                                                    {entry.check_out && ` - ${formatTime(entry.check_out)}`}
                                                </td>
                                                <td className="px-4 py-4 text-sm hidden lg:table-cell">
                                                    {entry.breaks.length > 0 ? (
                                                        <span className="text-[var(--color-text-secondary)]">
                                                            {entry.breaks.length} ({totalBreakMins} min)
                                                        </span>
                                                    ) : '-'}
                                                </td>
                                                <td className="px-4 py-4 font-bold">
                                                    {entry.total_hours !== null ? `${formatHours(entry.total_hours)}h` : '-'}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Badge variant={status.variant} className="scale-75 origin-left">
                                                        {status.label}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
