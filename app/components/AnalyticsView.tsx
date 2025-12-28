'use client';

import React from 'react';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface AnalyticsProps {
    currentData?: any;
    history?: any[];
}

export function AnalyticsView({ currentData, history = [] }: AnalyticsProps) {
    // El nuevo AnalyticsDashboard carga sus propios datos del localStorage
    return <AnalyticsDashboard />;
}
