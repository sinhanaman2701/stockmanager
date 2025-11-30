import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import useTradeStore from '@/store/useTradeStore';
import { Edit2, Info, Trash2 } from 'lucide-react';

export function TradeTable() {
    const { trades, isLoading, deleteTrade, setChargesModalOpen } = useTradeStore();

    const handleEdit = (trade) => {
        useTradeStore.setState({ selectedTrade: trade, isAddModalOpen: true });
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this trade?')) {
            await deleteTrade(id);
        }
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
        }).format(val || 0);
    };

    if (isLoading && trades.length === 0) {
        return <div className="text-center py-10 text-muted-foreground">Loading trades...</div>;
    }

    if (trades.length === 0) {
        return (
            <Card className="p-8 text-center text-muted-foreground">
                No trades found. Start by adding a new trade!
            </Card>
        );
    }

    return (
        <div className="rounded-md border">
            <div className="relative w-full overflow-auto">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b">
                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Stock</th>
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Type</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Qty</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Buy</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Sell</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Gross P&L</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Charges</th>
                            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Net P&L</th>
                            <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                        {trades.map((trade) => (
                            <tr key={trade._id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <td className="p-4 align-middle">
                                    {new Date(trade.created_at).toLocaleDateString()}
                                </td>
                                <td className="p-4 align-middle font-medium">{trade.stock_name}</td>
                                <td className="p-4 align-middle">
                                    <Badge variant={
                                        trade.trade_type === 'normal' ? 'default' :
                                            trade.trade_type === 'intraday' ? 'secondary' : 'outline'
                                    }>
                                        {trade.trade_type}
                                    </Badge>
                                </td>
                                <td className="p-4 align-middle text-right">{trade.qty}</td>
                                <td className="p-4 align-middle text-right">{trade.buy_price}</td>
                                <td className="p-4 align-middle text-right">{trade.sell_price}</td>
                                <td className={cn("p-4 align-middle text-right font-medium", trade.gross_pnl >= 0 ? "text-green-600" : "text-red-600")}>
                                    {formatCurrency(trade.gross_pnl)}
                                </td>
                                <td className="p-4 align-middle text-right text-orange-600">
                                    {formatCurrency(trade.total_charges)}
                                </td>
                                <td className={cn("p-4 align-middle text-right font-bold", trade.net_pnl >= 0 ? "text-green-600" : "text-red-600")}>
                                    {formatCurrency(trade.net_pnl)}
                                </td>
                                <td className="p-4 align-middle text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setChargesModalOpen(true, trade)}
                                            title="View Charges"
                                            className="h-8 w-8"
                                        >
                                            <Info className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleEdit(trade)}
                                            title="Edit"
                                            className="h-8 w-8"
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(trade._id)}
                                            title="Delete"
                                            className="h-8 w-8 text-red-500 hover:text-red-600"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
