import React from 'react';
import AnalyticsDashboard from "@/components/ui/analytics-dashboard";
import TradesTable from "@/components/TradesTable";

export default function Home() {
    return (
        <div
            className="flex min-h-screen w-full flex-col items-center
                 bg-gray-900
                 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]
                 p-4 sm:p-6 lg:p-8"
        >
            <AnalyticsDashboard />
            <TradesTable />
        </div>
    );
}
