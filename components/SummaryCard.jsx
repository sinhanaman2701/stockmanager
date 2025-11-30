import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import useTradeStore from '@/store/useTradeStore';

export function SummaryCard() {
    const { summary } = useTradeStore();
    const { grossPnl, totalCharges, netPnl } = summary;

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(val);
    };

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
            <Card className="p-4 border-l-4 border-l-blue-500">
                <p className="text-sm text-gray-500 font-medium">Gross P&L</p>
                <p className={cn("text-2xl font-bold mt-1", grossPnl >= 0 ? "text-green-600" : "text-red-600")}>
                    {formatCurrency(grossPnl)}
                </p>
            </Card>

            <Card className="p-4 border-l-4 border-l-orange-500">
                <p className="text-sm text-gray-500 font-medium">Total Charges</p>
                <p className="text-2xl font-bold mt-1 text-orange-600">
                    {formatCurrency(totalCharges)}
                </p>
            </Card>

            <Card className="p-4 border-l-4 border-l-purple-500">
                <p className="text-sm text-gray-500 font-medium">Net P&L</p>
                <p className={cn("text-2xl font-bold mt-1", netPnl >= 0 ? "text-green-600" : "text-red-600")}>
                    {formatCurrency(netPnl)}
                </p>
            </Card>
        </div>
    );
}
