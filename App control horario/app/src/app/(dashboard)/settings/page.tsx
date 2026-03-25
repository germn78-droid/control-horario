'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Settings, User, Bell, Shield } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="max-w-2xl space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Perfil
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-[var(--color-text-muted)]">
                        La configuración del perfil estará disponible próximamente.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Notificaciones
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-[var(--color-text-muted)]">
                        La configuración de notificaciones estará disponible próximamente.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Seguridad
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-[var(--color-text-muted)]">
                        La configuración de seguridad estará disponible próximamente.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
