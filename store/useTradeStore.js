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
    dateFilter: { startDate: null, endDate: null },
    filteredTrades: [],
    summary: {
        // All time stats for Current Balance
        allTimeNetPnl: 0,
        // Filtered stats for cards
        filtered: {
            grossPnl: 0,
            totalCharges: 0,
            netPnl: 0,
        }
    },

    setDateFilter: (range) => {
        set({ dateFilter: range });
        get().applyFilters();
    },

    applyFilters: () => {
        const { trades, dateFilter } = get();

        let filtered = [...trades];

        if (dateFilter.startDate) {
            const startStr = dateFilter.startDate; // YYYY-MM-DD
            const endStr = dateFilter.endDate || dateFilter.startDate; // Single day or range

            filtered = filtered.filter(trade => {
                // Use trade.date if available, else created_at
                // We want to compare the DATE part. 
                // Since our date inputs are YYYY-MM-DD (UTC-ish), and trade.date is saved as UTC 00:00,
                // converting trade date to ISO string (UTC) matches the input format.
                const tradeParam = trade.date || trade.created_at;
                if (!tradeParam) return false;

                const tradeDateStr = new Date(tradeParam).toISOString().split('T')[0];

                // Simple string comparison works for ISO dates
                return tradeDateStr >= startStr && tradeDateStr <= endStr;
            });
        }

        set({ filteredTrades: filtered });
        get().calculateSummary();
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
                get().applyFilters(); // This will also trigger calculateSummary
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
                get().applyFilters();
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
                get().applyFilters();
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
                get().applyFilters();
            }
        } catch (error) {
            set({
                error: error.response?.data?.error || error.message,
                isLoading: false
            });
        }
    },

    calculateSummary: () => {
        const { trades, filteredTrades } = get();

        // 1. All Time Net P&L (for Current Balance) - uses ALL trades
        const allTimeNetPnl = trades.reduce(
            (sum, trade) => sum + (trade.net_pnl || 0),
            0
        );

        // 2. Filtered Stats (for other cards) - uses FILTERED trades
        const filteredSummary = filteredTrades.reduce(
            (acc, trade) => ({
                grossPnl: acc.grossPnl + (trade.gross_pnl || 0),
                totalCharges: acc.totalCharges + (trade.total_charges || 0),
                netPnl: acc.netPnl + (trade.net_pnl || 0),
            }),
            { grossPnl: 0, totalCharges: 0, netPnl: 0 }
        );

        set({
            summary: {
                allTimeNetPnl,
                filtered: filteredSummary
            }
        });
    },
}));

export default useTradeStore;
