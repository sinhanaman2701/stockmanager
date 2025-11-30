import { Modal } from '@/components/ui/Modal';
import useTradeStore from '@/store/useTradeStore';
import { Separator } from '@/components/ui/Separator';
import { cn } from '@/lib/utils';

export function ChargesModal() {
    const { isChargesModalOpen, setChargesModalOpen, selectedTrade } = useTradeStore();

    if (!selectedTrade) return null;

    const charges = [
        { label: 'Brokerage', value: selectedTrade.brokerage },
        { label: 'STT (Securities Transaction Tax)', value: selectedTrade.stt },
        { label: 'Exchange Transaction Charges', value: selectedTrade.exchange_charge },
        { label: 'SEBI Turnover Fees', value: selectedTrade.sebi_charge },
        { label: 'Stamp Duty', value: selectedTrade.stamp_duty },
        { label: 'DP Charges', value: selectedTrade.dp_charge },
        { label: 'GST (18%)', value: selectedTrade.gst },
    ];

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
        }).format(val || 0);
    };

    return (
        <Modal
            isOpen={isChargesModalOpen}
            onClose={() => setChargesModalOpen(false)}
            title={`Charges Breakdown - ${selectedTrade.stock_name}`}
        >
            <div className="space-y-4">
                <div className="bg-white/5 p-3 rounded-md mb-4 border border-white/10">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <span className="text-gray-400">Trade Type:</span>
                        <span className="font-medium capitalize text-white">{selectedTrade.trade_type}</span>
                        <span className="text-gray-400">Quantity:</span>
                        <span className="font-medium text-white">{selectedTrade.qty}</span>
                        <span className="text-gray-400">Buy Value:</span>
                        <span className="font-medium text-white">{formatCurrency(selectedTrade.buy_value)}</span>
                        <span className="text-gray-400">Sell Value:</span>
                        <span className="font-medium text-white">{formatCurrency(selectedTrade.sell_value)}</span>
                        <span className="text-gray-400">Gross P&L:</span>
                        <span className={cn(
                            "font-medium",
                            selectedTrade.gross_pnl > 0 ? "text-green-500" : selectedTrade.gross_pnl < 0 ? "text-red-500" : "text-gray-200"
                        )}>{formatCurrency(selectedTrade.gross_pnl)}</span>
                    </div>
                </div>

                <div className="space-y-2">
                    {charges.map((charge, index) => (
                        <div key={index} className="flex justify-between items-center py-1">
                            <span className="text-gray-400 text-sm">{charge.label}</span>
                            <span className="font-medium text-gray-200">{formatCurrency(charge.value)}</span>
                        </div>
                    ))}
                </div>

                <Separator className="my-2 bg-white/10" />

                <div className="flex justify-between items-center bg-red-500/10 p-3 rounded-md border border-red-500/20">
                    <span className="font-bold text-red-400">Total Charges</span>
                    <span className="font-bold text-red-400">{formatCurrency(selectedTrade.total_charges)}</span>
                </div>
            </div>
        </Modal>
    );
}
