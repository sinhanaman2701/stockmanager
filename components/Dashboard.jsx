import React, { useMemo } from 'react';
import useTradeStore from '@/store/useTradeStore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/Card';
import { ScrollArea } from '@/components/ui/ScrollArea';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';
import { DollarSign, Repeat2, TrendingUp, BarChart, Clock } from 'lucide-react';

// Helper for currency formatting
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
};

const MetricCard = ({ title, value, unit = '', icon, description, valueClassName }) => (
    <Card className="flex-1 min-w-[250px]">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className={`text-2xl font-bold ${valueClassName}`}>
                {unit}{typeof value === 'number' ? value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
            </div>
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </CardContent>
    </Card>
);

const RealtimeChart = React.memo(({ data, title, dataKey, lineColor, tooltipFormatter, legendName }) => {
    // Theme-aware colors using CSS variables
    // We can't easily access CSS variables in JS without getComputedStyle, 
    // but for recharts we often need hex. 
    // However, we can try to use 'currentColor' or specific tailwind classes if recharts supports it, 
    // or just stick to a neutral gray that works on both.
    // Better yet, let's use a hook or simple logic to detect theme if we want perfect match,
    // but for now let's use values that work on dark mode since that's the priority.

    const colors = {
        grid: 'var(--border)', // This might not work directly in recharts stroke
        axis: '#71717a', // muted-foreground
        tooltipBg: 'var(--card)',
        tooltipBorder: 'var(--border)',
        tooltipText: 'var(--foreground)',
        legend: '#71717a',
        cursor: lineColor
    };

    // Recharts doesn't always play nice with CSS vars for stroke.
    // Let's use a safe fallback or simple hexes that look okay in dark mode.
    const safeColors = {
        grid: '#27272a', // dark border
        axis: '#a1a1aa', // dark muted-foreground
        tooltipBg: '#09090b', // dark card
        tooltipBorder: '#27272a', // dark border
        tooltipText: '#fafafa', // dark foreground
        legend: '#a1a1aa',
        cursor: lineColor
    };

    return (
        <Card className="flex-1 min-w-[300px] max-w-full lg:max-w-[calc(50%-16px)]">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5 text-blue-600" />{title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div style={{ width: '100%', height: '350px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke={safeColors.grid} strokeOpacity={0.5} />
                            <XAxis
                                dataKey="date"
                                stroke={safeColors.axis}
                                fontSize={12}
                                interval="preserveStartEnd"
                                tick={{ fontSize: 10 }}
                            />
                            <YAxis
                                stroke={safeColors.axis}
                                fontSize={12}
                                tickFormatter={tooltipFormatter || ((value) => value.toString())}
                            />
                            <RechartsTooltip
                                cursor={{ stroke: safeColors.cursor, strokeWidth: 1 }}
                                contentStyle={{
                                    backgroundColor: safeColors.tooltipBg,
                                    borderColor: safeColors.tooltipBorder,
                                    borderRadius: '0.5rem',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                                itemStyle={{ color: safeColors.tooltipText }}
                                labelStyle={{ color: safeColors.legend }}
                                formatter={tooltipFormatter ? (value) => {
                                    const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
                                    return [tooltipFormatter(numValue), legendName];
                                } : undefined}
                            />
                            <Legend wrapperStyle={{ color: colors.legend, paddingTop: '10px' }} />
                            <Line
                                type="monotone"
                                dataKey={dataKey}
                                stroke={lineColor}
                                strokeWidth={2}
                                dot={false}
                                name={legendName}
                                connectNulls={false}
                                animationDuration={800}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
});

export const Dashboard = () => {
    const { trades, summary } = useTradeStore();
    const { grossPnl, netPnl } = summary;

    // Derive chart data from trades
    const chartData = useMemo(() => {
        // Sort trades by date ascending
        const sortedTrades = [...trades].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        // Calculate cumulative P&L
        let cumulativePnl = 0;
        return sortedTrades.map(trade => {
            cumulativePnl += trade.net_pnl;
            return {
                date: new Date(trade.created_at).toLocaleDateString(),
                pnl: trade.net_pnl,
                cumulative: cumulativePnl,
                stock: trade.stock_name
            };
        });
    }, [trades]);

    const avgPnl = trades.length > 0 ? netPnl / trades.length : 0;

    return (
        <div className="w-full bg-background text-foreground p-4 md:p-8 flex flex-col gap-4 md:gap-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-center tracking-tight lg:text-5xl text-primary drop-shadow-lg">
                Trade Performance
            </h1>
            <p className="text-center text-md md:text-lg text-muted-foreground mb-4">
                Insights into your trading journey.
            </p>

            {/* Metrics Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Net P&L"
                    value={netPnl || 0}
                    unit="₹"
                    icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
                    description="Total Net Profit/Loss"
                    valueClassName={netPnl >= 0 ? "text-emerald-500" : "text-red-500"}
                />
                <MetricCard
                    title="Total Trades"
                    value={trades.length || 0}
                    icon={<Repeat2 className="h-4 w-4 text-muted-foreground" />}
                    description="Number of trades executed"
                />
                <MetricCard
                    title="Average P&L"
                    value={avgPnl || 0}
                    unit="₹"
                    icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
                    description="Average Net P&L per trade"
                    valueClassName={avgPnl >= 0 ? "text-blue-400" : "text-red-400"}
                />
                <Card className="flex-1 min-w-[250px]">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Status</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground animate-pulse" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            Active
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Tracking trades</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="flex flex-wrap gap-4 justify-center">
                <RealtimeChart
                    data={chartData}
                    title="Cumulative P&L Trend"
                    dataKey="cumulative"
                    lineColor="#8b5cf6"
                    tooltipFormatter={formatCurrency}
                    legendName="Cumulative Net P&L"
                />
                <RealtimeChart
                    data={chartData}
                    title="Trade P&L"
                    dataKey="pnl"
                    lineColor="#3b82f6"
                    tooltipFormatter={formatCurrency}
                    legendName="Net P&L per Trade"
                />
            </div>

            {/* Recent Trades Section */}
            <Card className="col-span-1 md:col-span-2 lg:col-span-4 max-h-[400px] overflow-hidden">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-primary" /> Recent Trades
                    </CardTitle>
                    <CardDescription>Recently completed transactions.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <ScrollArea className="h-[250px] md:h-[300px] lg:h-[300px]">
                        <div className="divide-y divide-border">
                            {trades.length === 0 ? (
                                <p className="p-4 text-center text-muted-foreground">No trades yet...</p>
                            ) : (
                                trades.slice(0, 10).map((trade) => (
                                    <div key={trade._id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                                        <div className="flex flex-col">
                                            <span className={cn("font-medium text-lg", trade.net_pnl >= 0 ? "text-green-600" : "text-red-600")}>
                                                {formatCurrency(trade.net_pnl)}
                                            </span>
                                            <span className="text-sm text-muted-foreground">{trade.stock_name} ({trade.trade_type})</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs text-muted-foreground">{new Date(trade.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
                <CardFooter className="pt-4 text-sm text-muted-foreground">
                    <p>Displaying the 10 most recent trades.</p>
                </CardFooter>
            </Card>
        </div>
    );
};

// Helper for cn
import { cn } from '@/lib/utils';
