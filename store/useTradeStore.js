import { create } from 'zustand';
import axios from 'axios';
import { calculateCharges } from '@/utils/charges';

const useTradeStore = create((set, get) => ({
    trades: [],
    isLoading: false,
    error: null,
    isAddModalOpen: false,
    isChargesModalOpen: false,
    selectedTrade: null,
    summary: {
        grossPnl: 0,
        totalCharges: 0,
        netPnl: 0,
    },

    setAddModalOpen: (isOpen) => set({ isAddModalOpen: isOpen, selectedTrade: isOpen ? get().selectedTrade : null }),
    setChargesModalOpen: (isOpen, trade = null) => set({ isChargesModalOpen: isOpen, selectedTrade: trade }),
    setSelectedTrade: (trade) => set({ selectedTrade: trade }),

    fetchTrades: async (userId) => {
        set({ isLoading: true, error: null });
        try {
            // If no userId is provided, we can't fetch user-specific trades
            // For now, we'll assume a default user or handle it in the component
            if (!userId) {
                set({ isLoading: false });
                return;
            }

            const response = await axios.get(`/api/trades?user_id=${userId}`);
            if (response.data.success) {
                set({ trades: response.data.data, isLoading: false });
                get().calculateSummary();
            }
        } catch (error) {
            set({
                error: error.response?.data?.error || error.message,
                isLoading: false
            });
        }
    },

    addTrade: async (tradeData) => {
        set({ isLoading: true, error: null });
        try {
            // Validation is also done on backend, but good to keep basic checks here
            const status = tradeData.status || 'CLOSED';
            if (!tradeData.stock_name || !tradeData.qty || !tradeData.trade_type || !tradeData.buy_price) {
                throw new Error('Required fields missing');
            }
            if (status === 'CLOSED' && !tradeData.sell_price) {
                throw new Error('Sell price is required for closed trades');
            }

            // We send raw data to backend, backend handles calculations
            const response = await axios.post('/api/trades', tradeData);

            if (response.data.success) {
                set((state) => ({
                    trades: [response.data.data, ...state.trades],
                    isLoading: false,
                    isAddModalOpen: false,
                }));
                get().calculateSummary();
            }
        } catch (error) {
            set({
                error: error.response?.data?.error || error.message,
                isLoading: false
            });
        }
    },

    updateTrade: async (id, tradeData) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axios.put(`/api/trades/${id}`, tradeData);

            if (response.data.success) {
                set((state) => ({
                    trades: state.trades.map((t) =>
                        t._id === id ? response.data.data : t
                    ),
                    isLoading: false,
                    isAddModalOpen: false,
                    selectedTrade: null,
                }));
                get().calculateSummary();
            }
        } catch (error) {
            set({
                error: error.response?.data?.error || error.message,
                isLoading: false
            });
        }
    },

    deleteTrade: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const response = await axios.delete(`/api/trades/${id}`);

            if (response.data.success) {
                set((state) => ({
                    trades: state.trades.filter((t) => t._id !== id),
                    isLoading: false,
                }));
                get().calculateSummary();
            }
        } catch (error) {
            set({
                error: error.response?.data?.error || error.message,
                isLoading: false
            });
        }
    },

    calculateSummary: () => {
        const { trades } = get();
        const summary = trades.reduce(
            (acc, trade) => ({
                grossPnl: acc.grossPnl + (trade.gross_pnl || 0),
                totalCharges: acc.totalCharges + (trade.total_charges || 0),
                netPnl: acc.netPnl + (trade.net_pnl || 0),
            }),
            { grossPnl: 0, totalCharges: 0, netPnl: 0 }
        );
        set({ summary });
    },
}));

export default useTradeStore;
