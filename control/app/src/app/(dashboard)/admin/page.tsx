'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Button } from '@/components/ui';
import { AdminService, adminService } from '@/lib/services/admin.service';
import { Profile } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Users, Clock, AlertTriangle } from 'lucide-react';

export default function AdminDashboardPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [users, setUsers] = useState<Profile[]>([]);
    const [stats, setStats] = useState({
        activeUsers: 0,
        totalUsers: 0,
        activeEntriesToday: 0
    });

    useEffect(() => {
        async function init() {
            try {
                const isAuth = await adminService.isAdmin();
                if (!isAuth) {
                    setIsAdmin(false);
                    setLoading(false);
                    return;
                }

                setIsAdmin(true);

                const [usersList, statsData] = await Promise.all([
                    adminService.getAllUsers(),
                    adminService.getAdminStats()
                ]);

                setUsers(usersList);
                setStats(statsData);
            } catch (error) {
                console.error('Error loading admin data', error);
            } finally {
                setLoading(false);
            }
        }
        init();
    }, [router]);

    if (loading) {
        return <div className="p-8">Cargando...</div>;
    }

    if (!isAdmin) {
        return (
            <div className="flex h-[50vh] flex-col items-center justify-center gap-4 text-center">
                <AlertTriangle className="h-12 w-12 text-yellow-500" />
                <h1 className="text-2xl font-bold">Acceso Restringido</h1>
                <p className="text-[var(--color-text-muted)]">
                    No tienes permisos de administrador para ver esta página.
                </p>
                <Button onClick={() => router.push('/dashboard')} variant="outline">
                    Volver al Dashboard
                </Button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--color-primary)]" />
            </div>
        );
    }

    if (!isAdmin) return null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-[var(--color-foreground)]">
                    Panel de Administración
                </h1>
                <p className="text-[var(--color-text-muted)]">
                    Gestión de empleados y control horario global.
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Empleados</CardTitle>
                        <Users className="h-4 w-4 text-[var(--color-primary)]" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Trabajando Ahora</CardTitle>
                        <Clock className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.activeUsers}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fichajes Hoy</CardTitle>
                        <Badge variant="default">{stats.activeEntriesToday}</Badge>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.activeEntriesToday}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Employee Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Listado de Empleados</CardTitle>
                    <CardDescription>
                        Haz clic en ver detalles para consultar el historial completo.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border border-[var(--color-border)]">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-[var(--color-background)] text-[var(--color-text-muted)] font-medium">
                                <tr>
                                    <th className="p-4">Empleado</th>
                                    <th className="p-4 hidden md:table-cell">Rol</th>
                                    <th className="p-4 hidden lg:table-cell">ID</th>
                                    <th className="p-4 text-right whitespace-nowrap">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)]">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-[var(--color-hover-overlay)] transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-[var(--color-foreground)]">
                                                {user.full_name || 'Sin nombre'}
                                            </div>
                                            <div className="md:hidden mt-1">
                                                {user.role === 'admin' ? (
                                                    <span className="text-[10px] uppercase font-bold text-purple-400">Admin</span>
                                                ) : (
                                                    <span className="text-[10px] uppercase font-bold text-[var(--color-text-muted)]">User</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 hidden md:table-cell">
                                            {user.role === 'admin' ? (
                                                <Badge variant="default" className="bg-purple-600">Admin</Badge>
                                            ) : (
                                                <Badge variant="default">User</Badge>
                                            )}
                                        </td>
                                        <td className="p-4 font-mono text-xs text-[var(--color-text-muted)] hidden lg:table-cell">
                                            {user.id.substring(0, 8)}...
                                        </td>
                                        <td className="p-4 text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => router.push(`/admin/users/${user.id}`)}
                                                className="h-8 px-2 md:px-3"
                                            >
                                                Ver {/* Hidden text on small but let's keep it simple */}
                                                <span className="hidden sm:inline ml-1">fichajes</span>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
