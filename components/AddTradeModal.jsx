import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/Modal';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/Select';
import { Checkbox } from "@/components/ui/checkbox"; // Assuming you have a Checkbox component
import useTradeStore from '@/store/useTradeStore';
import { getIdentity } from '@/utils/identity';
import { useEffect, useState } from 'react';

export function AddTradeModal() {
    const { isAddModalOpen, setAddModalOpen, addTrade, updateTrade, selectedTrade, error } = useTradeStore();
    const [formData, setFormData] = useState({
        stock_name: '',
        qty: '',
        trade_type: 'normal',
        buy_price: '',
        sell_price: '',
        status: 'CLOSED',
        date: '',
    });

    useEffect(() => {
        if (selectedTrade && isAddModalOpen) {
            setFormData({
                stock_name: selectedTrade.stock_name,
                qty: selectedTrade.qty,
                trade_type: selectedTrade.trade_type,
                buy_price: selectedTrade.buy_price,
                buy_price: selectedTrade.buy_price,
                sell_price: selectedTrade.sell_price || '',
                status: selectedTrade.status || 'CLOSED',
                date: selectedTrade.date ? new Date(selectedTrade.date).toISOString().split('T')[0] : '',
            });
        } else {
            setFormData({
                stock_name: '',
                qty: '',
                trade_type: 'normal',
                buy_price: '',
                sell_price: '',
                status: 'CLOSED',
                date: new Date().toISOString().split('T')[0],
            });
        }
    }, [selectedTrade, isAddModalOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (value) => {
        setFormData((prev) => ({ ...prev, trade_type: value }));
    };

    const handleStatusChange = (checked) => {
        setFormData((prev) => ({
            ...prev,
            status: checked ? 'OPEN' : 'CLOSED',
            sell_price: checked ? '' : prev.sell_price // Clear sell price if opening
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userId = getIdentity();

        const payload = {
            ...formData,
            qty: Number(formData.qty),
            buy_price: Number(formData.buy_price),
            sell_price: formData.status === 'CLOSED' ? Number(formData.sell_price) : 0,
            user_id: userId,
        };

        if (selectedTrade) {
            await updateTrade(selectedTrade._id, payload);
        } else {
            await addTrade(payload);
        }
    };

    return (
        <Modal
            isOpen={isAddModalOpen}
            onClose={() => setAddModalOpen(false)}
            title={selectedTrade ? 'Edit Trade' : 'Add New Trade'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Error Display */}
                {error && (
                    <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                        {error}
                    </div>
                )}

                {/* Status Toggle */}
                <div className="flex items-center space-x-2 pb-2">
                    <Checkbox
                        id="open_position"
                        checked={formData.status === 'OPEN'}
                        onCheckedChange={handleStatusChange}
                        className="border-white/20 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
                    />
                    <Label htmlFor="open_position" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Open Position (Buy Only)
                    </Label>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="stock_name">Stock Name</Label>
                    <Input
                        id="stock_name"
                        name="stock_name"
                        value={formData.stock_name}
                        onChange={handleChange}
                        placeholder="e.g. RELIANCE"
                        required
                        className="border-white/10 bg-gray-800/40 text-white placeholder:text-gray-400 focus-visible:ring-indigo-500/50"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="qty">Quantity</Label>
                        <Input
                            id="qty"
                            name="qty"
                            type="number"
                            value={formData.qty}
                            onChange={handleChange}
                            placeholder="0"
                            min="1"
                            required
                            className="border-white/10 bg-gray-800/40 text-white placeholder:text-gray-400 focus-visible:ring-indigo-500/50"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                        id="date"
                        name="date"
                        type="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className="border-white/10 bg-gray-800/40 text-white calendar-picker-indicator:invert placeholder:text-gray-400 focus-visible:ring-indigo-500/50"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Trade Type</Label>
                        <Select
                            value={formData.trade_type}
                            onValueChange={handleSelectChange}
                        >
                            <SelectTrigger className="border-white/10 bg-gray-800/40 text-white hover:bg-gray-800/60 hover:border-white/20 backdrop-blur-sm focus:ring-indigo-500/50">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="normal">Delivery (Normal)</SelectItem>
                                <SelectItem value="intraday">Intraday</SelectItem>
                                <SelectItem value="fno">F&O Options</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="buy_price">Buy Price</Label>
                        <Input
                            id="buy_price"
                            name="buy_price"
                            type="number"
                            step="0.05"
                            value={formData.buy_price}
                            onChange={handleChange}
                            placeholder="0.00"
                            required
                            className="border-white/10 bg-gray-800/40 text-white placeholder:text-gray-400 focus-visible:ring-indigo-500/50"
                        />
                    </div>
                    {formData.status === 'CLOSED' && (
                        <div className="space-y-2">
                            <Label htmlFor="sell_price">Sell Price</Label>
                            <Input
                                id="sell_price"
                                name="sell_price"
                                type="number"
                                step="0.05"
                                value={formData.sell_price}
                                onChange={handleChange}
                                placeholder="0.00"
                                required
                                className="border-white/10 bg-gray-800/40 text-white placeholder:text-gray-400 focus-visible:ring-indigo-500/50"
                            />
                        </div>
                    )}
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <Button type="button" variant="glass" onClick={() => setAddModalOpen(false)}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="glass" className="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/30">
                        {selectedTrade ? 'Update Trade' : 'Save Trade'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
