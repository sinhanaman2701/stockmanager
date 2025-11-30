'use client';

import React, { useEffect, useState } from 'react';
import { LineChart, Line, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, TrendingUp, Receipt, Activity } from 'lucide-react';
import useTradeStore from '@/store/useTradeStore';

// --- CUSTOM TOOLTIP ---
const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div
                className="rounded-lg border border-white/10
                   bg-gray-900/80 p-2 text-sm
                   shadow-md backdrop-blur-sm"
            >
                <p className="text-white">{`Value: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};

// --- STAT CARD COMPONENT ---
function StatCard({ title, value, change, changeType, icon: Icon, chartData }) {
    const chartColor = changeType === 'positive' ? '#4ade80' : '#f87171';
    // Fallback color for neutral/gray
    const finalColor = changeType === 'neutral' ? '#9ca3af' : chartColor;

    return (
        <div
            className="group rounded-2xl border border-white/10
                 bg-gray-800/40 p-5 shadow-lg
                 transition-all duration-300 ease-in-out
                 hover:border-white/20 hover:bg-gray-800/60
                 transform hover:-translate-y-1 cursor-pointer"
        >
            <div className="flex items-center justify-between">
                <h3 className="text-base font-medium text-gray-400">{title}</h3>
                <Icon className="h-5 w-5 text-gray-500" />
            </div>
            <div className="mt-4 flex items-end justify-between">
                <div className="flex flex-col">
                    <p className="text-3xl font-bold tracking-tighter text-white">{value}</p>
                    <p
                        className={`mt-1 text-xs ${changeType === 'positive' ? 'text-green-400' : changeType === 'negative' ? 'text-red-400' : 'text-gray-400'
                            }`}
                    >
                        {change}
                    </p>
                </div>
                <div className="h-12 w-28">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                            <defs>
                                <linearGradient id={`colorUv-${title}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={finalColor} stopOpacity={0.4} />
                                    <stop offset="95%" stopColor={finalColor} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Tooltip
                                content={<CustomTooltip />}
                                cursor={{
                                    stroke: 'rgba(255,255,255,0.1)',
                                    strokeWidth: 1,
                                    strokeDasharray: '3 3',
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="uv"
                                stroke={finalColor}
                                strokeWidth={2}
                                dot={false}
                                fillOpacity={1}
                                fill={`url(#colorUv-${title})`}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

// --- DASHBOARD COMPONENT ---
export default function AnalyticsDashboard() {
    const { summary, calculateSummary } = useTradeStore();
    const [openingBalance, setOpeningBalance] = useState(0);

    // Initialize random balance on mount
    useEffect(() => {
        // Random balance between 100,000 and 500,000
        const randomBalance = Math.floor(Math.random() * 400000) + 100000;
        setOpeningBalance(randomBalance);
        calculateSummary(); // Ensure summary is up to date
    }, [calculateSummary]);

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
        }).format(val || 0);
    };

    const currentBalance = openingBalance + summary.netPnl;

    // Mock chart data generator (just to keep the visual style)
    const generateChartData = (baseValue, volatility) => {
        return Array.from({ length: 7 }, (_, i) => ({
            name: `Day ${i + 1}`,
            uv: Math.abs(baseValue + (Math.random() - 0.5) * volatility)
        }));
    };

    const analyticsData = [
        {
            title: 'Current Balance',
            value: formatCurrency(currentBalance),
            change: 'Available Funds',
            changeType: 'neutral',
            icon: Wallet,
            chartData: generateChartData(currentBalance, 5000),
        },
        {
            title: 'Realized P&L',
            value: formatCurrency(summary.grossPnl),
            change: summary.grossPnl >= 0 ? 'Profit' : 'Loss',
            changeType: summary.grossPnl >= 0 ? 'positive' : 'negative',
            icon: TrendingUp,
            chartData: generateChartData(Math.abs(summary.grossPnl), 1000),
        },
        {
            title: 'Total Charges',
            value: formatCurrency(summary.totalCharges),
            change: 'Deductions',
            changeType: 'negative',
            icon: Receipt,
            chartData: generateChartData(summary.totalCharges, 100),
        },
        {
            title: 'Net P&L',
            value: formatCurrency(summary.netPnl),
            change: summary.netPnl >= 0 ? 'Net Profit' : 'Net Loss',
            changeType: summary.netPnl >= 0 ? 'positive' : 'negative',
            icon: Activity,
            chartData: generateChartData(Math.abs(summary.netPnl), 1000),
        },
    ];

    return (
        <div className="w-full max-w-7xl mx-auto">
            <header className="flex items-center justify-between pb-6 border-b border-white/10">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-gray-400">
                        Welcome back! Here's your performance summary.
                    </p>
                </div>
                <button
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white
                     shadow-sm transition-colors hover:bg-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500
                     focus:ring-offset-2 focus:ring-offset-gray-900"
                >
                    Generate Report
                </button>
            </header>

            <main className="mt-8">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {analyticsData.map((data) => (
                        <StatCard
                            key={data.title}
                            title={data.title}
                            value={data.value}
                            change={data.change}
                            changeType={data.changeType}
                            icon={data.icon}
                            chartData={data.chartData}
                        />
                    ))}
                </div>
            </main>
        </div>
    );
}
