'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, Mail, Lock, Eye, EyeOff, User, CheckCircle } from 'lucide-react';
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

export default function RegisterPage() {
    const router = useRouter();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const passwordValidation = validatePassword(password);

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

            // Sign up user
            const { data, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/dashboard`,
                    data: {
                        full_name: fullName,
                    },
                },
            });

            if (authError) {
                setError(authError.message);
                return;
            }

            // Profile is created automatically by Supabase trigger
            setSuccess(true);
        } catch {
            setError('Error al crear la cuenta. Inténtalo de nuevo.');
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
                    <h2 className="text-xl font-semibold mb-2">¡Cuenta creada!</h2>
                    <p className="text-[var(--color-text-muted)] mb-6">
                        Hemos enviado un correo de verificación a <strong>{email}</strong>.
                        Por favor, verifica tu correo para continuar.
                    </p>
                    <Button onClick={() => router.push('/login')} fullWidth>
                        Ir a iniciar sesión
                    </Button>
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
                <CardTitle className="text-2xl">Crear cuenta</CardTitle>
                <CardDescription>Regístrate para empezar a registrar tus jornadas</CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="rounded-xl bg-[var(--color-danger)]/10 p-4 text-sm text-[var(--color-danger)]">
                            {error}
                        </div>
                    )}

                    <div className="relative">
                        <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <Input
                            type="text"
                            placeholder="Nombre completo"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="pl-12"
                            required
                        />
                    </div>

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

                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Contraseña (min. 8 caracteres)"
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
                        Crear cuenta
                    </Button>

                    <p className="text-center text-sm text-[var(--color-text-muted)]">
                        ¿Ya tienes cuenta?{' '}
                        <Link href="/login" className="text-[var(--color-secondary)] hover:underline font-medium">
                            Inicia sesión
                        </Link>
                    </p>
                </form>
            </CardContent>
        </Card>
    );
}
