'use client';

import React, { useState } from 'react';
import { TimeTracker } from '@/components/features/TimeTracker';
import { DashboardStats } from '@/components/features/DashboardStats';

export default function DashboardPage() {
    const [refreshKey, setRefreshKey] = useState(0);

    const handleUpdate = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            {/* Left column - Time Tracker */}
            <div className="lg:col-span-1">
                <TimeTracker onUpdate={handleUpdate} />
            </div>

            {/* Right column - Stats and Recent Entries */}
            <div className="lg:col-span-2">
                <DashboardStats onRefreshKey={refreshKey} />
            </div>
        </div>
    );
}
