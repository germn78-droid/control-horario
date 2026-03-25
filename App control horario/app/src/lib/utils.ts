import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes with clsx
 * Prevents class conflicts and removes duplicates
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Format duration from minutes to human-readable string
 */
export function formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
        return `${mins}m`;
    }

    return `${hours}h ${mins}m`;
}

/**
 * Format time for display (local timezone)
 */
export function formatTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Format date for display (local timezone)
 */
export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Calculate net hours between check-in and check-out minus breaks
 */
export function calculateNetHours(
    checkIn: Date,
    checkOut: Date | null,
    totalBreakMinutes: number
): number {
    if (!checkOut) return 0;

    const totalMinutes = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60);
    const netMinutes = totalMinutes - totalBreakMinutes;

    return Math.max(0, netMinutes / 60);
}

/**
 * Format hours to decimal format (e.g., 8.5 hours)
 */
export function formatHours(hours: number): string {
    return hours.toFixed(2);
}
