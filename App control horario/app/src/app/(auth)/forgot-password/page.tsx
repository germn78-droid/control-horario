'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input } from '@/components/ui';
import { getSupabaseClient } from '@/lib/supabase';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const supabase = getSupabaseClient();
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
            });

            if (resetError) {
                setError(resetError.message);
                return;
            }

            setSuccess(true);
        } catch {
            setError('Error al enviar el correo de recuperación. Inténtalo de nuevo.');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <Card className="animate-slideUp text-center">
                <CardContent className="py-8">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-success)]/20">
                        <CheckCircle className="h-8 w-8 text-[var(--color-success)]" />
                    </div>
                    <h2 className="text-xl font-semibold mb-2">Correo enviado</h2>
                    <p className="text-[var(--color-text-muted)] mb-6">
                        Hemos enviado un enlace de recuperación a <strong>{email}</strong>.
                        Por favor, revisa tu bandeja de entrada y sigue las instrucciones.
                    </p>
                    <Link href="/login">
                        <Button fullWidth>
                            Volver al inicio de sesión
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="animate-slideUp">
            <CardHeader className="text-center pb-2">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]">
                    <Clock className="h-7 w-7 text-[var(--color-sidebar-bg)]" />
                </div>
                <CardTitle className="text-2xl">Recuperar contraseña</CardTitle>
                <CardDescription>Ingresa tu correo y te enviaremos un enlace de recuperación</CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="rounded-xl bg-[var(--color-danger)]/10 p-4 text-sm text-[var(--color-danger)]">
                            {error}
                        </div>
                    )}

                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <Input
                            type="email"
                            placeholder="correo@ejemplo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-12"
                            required
                        />
                    </div>

                    <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                        Enviar enlace de recuperación
                    </Button>

                    <Link href="/login" className="flex items-center justify-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                        Volver al inicio de sesión
                    </Link>
                </form>
            </CardContent>
        </Card>
    );
}
