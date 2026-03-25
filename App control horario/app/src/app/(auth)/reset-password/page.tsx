'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input } from '@/components/ui';
import { getSupabaseClient } from '@/lib/supabase';

// RF-001: Password validation (8+ chars, alphanumeric mix)
function validatePassword(password: string): { valid: boolean; message: string } {
    if (password.length < 8) {
        return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres' };
    }
    if (!/[a-zA-Z]/.test(password)) {
        return { valid: false, message: 'La contraseña debe contener letras' };
    }
    if (!/[0-9]/.test(password)) {
        return { valid: false, message: 'La contraseña debe contener números' };
    }
    return { valid: true, message: 'Contraseña válida' };
}

export default function ResetPasswordPage() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isValidToken, setIsValidToken] = useState<boolean | null>(null);

    const passwordValidation = validatePassword(password);

    // Verify token on mount
    useEffect(() => {
        const checkSession = async () => {
            const supabase = getSupabaseClient();
            const { data: { session } } = await supabase.auth.getSession();

            // If there's a session after clicking the reset link, the token is valid
            if (session) {
                setIsValidToken(true);
            } else {
                setIsValidToken(false);
                setError('El enlace de recuperación es inválido o ha expirado.');
            }
        };

        checkSession();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validate password
        if (!passwordValidation.valid) {
            setError(passwordValidation.message);
            return;
        }

        // Confirm password match
        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setIsLoading(true);

        try {
            const supabase = getSupabaseClient();

            // Update password
            const { error: updateError } = await supabase.auth.updateUser({
                password: password
            });

            if (updateError) {
                setError(updateError.message);
                return;
            }

            // Sign out after password reset
            await supabase.auth.signOut();
            setSuccess(true);
        } catch {
            setError('Error al cambiar la contraseña. Inténtalo de nuevo.');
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
                    <h2 className="text-xl font-semibold mb-2">¡Contraseña actualizada!</h2>
                    <p className="text-[var(--color-text-muted)] mb-6">
                        Tu contraseña ha sido cambiada exitosamente.
                        Ya puedes iniciar sesión con tu nueva contraseña.
                    </p>
                    <Button onClick={() => router.push('/login')} fullWidth>
                        Ir a iniciar sesión
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // Show error if token is invalid
    if (isValidToken === false) {
        return (
            <Card className="animate-slideUp text-center">
                <CardContent className="py-8">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-danger)]/20">
                        <Lock className="h-8 w-8 text-[var(--color-danger)]" />
                    </div>
                    <h2 className="text-xl font-semibold mb-2">Enlace inválido</h2>
                    <p className="text-[var(--color-text-muted)] mb-6">
                        {error || 'El enlace de recuperación es inválido o ha expirado.'}
                    </p>
                    <Button onClick={() => router.push('/forgot-password')} fullWidth>
                        Solicitar nuevo enlace
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // Loading state while checking token
    if (isValidToken === null) {
        return (
            <Card className="animate-slideUp text-center">
                <CardContent className="py-8">
                    <div className="animate-spin mx-auto mb-4 flex h-16 w-16 items-center justify-center">
                        <Clock className="h-8 w-8 text-[var(--color-primary)]" />
                    </div>
                    <p className="text-[var(--color-text-muted)]">Verificando enlace...</p>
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
                <CardTitle className="text-2xl">Nueva contraseña</CardTitle>
                <CardDescription>Ingresa tu nueva contraseña</CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="rounded-xl bg-[var(--color-danger)]/10 p-4 text-sm text-[var(--color-danger)]">
                            {error}
                        </div>
                    )}

                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Nueva contraseña (min. 8 caracteres)"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-12 pr-12"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>

                    {password && (
                        <div className={`text-sm ${passwordValidation.valid ? 'text-[var(--color-success)]' : 'text-[var(--color-text-muted)]'}`}>
                            {passwordValidation.valid ? '✓ ' : '○ '}
                            {passwordValidation.message}
                        </div>
                    )}

                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Confirmar contraseña"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="pl-12"
                            required
                        />
                    </div>

                    <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                        Cambiar contraseña
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
