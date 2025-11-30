export const calculateCharges = (trade) => {
    const { qty, buy_price, sell_price, trade_type, status = 'CLOSED' } = trade;
    const buy_value = qty * buy_price;

    // If OPEN, sell_value is 0 for calculation purposes
    const sell_value = status === 'CLOSED' ? qty * sell_price : 0;
    const turnover = buy_value + sell_value;

    // Gross P&L is 0 for OPEN trades
    const gross_pnl = status === 'CLOSED' ? sell_value - buy_value : 0;

    let brokerage = 0;
    let stt = 0;
    let exchange_charge = 0;
    let sebi_charge = 0;
    let stamp_duty = 0;
    let dp_charge = 0;
    let gst = 0;

    // Helper for rounding to 2 decimals
    const round = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

    // 4.1 Brokerage
    // Using 0.001 (0.1%) as per user's existing sheet preference mentioned in prompt
    // Official Groww is 0.05% (0.0005)
    const BROKERAGE_RATE = 0.001;

    if (trade_type === 'fno') {
        // F&O: Flat 20 per order. If OPEN, only 1 order (buy). If CLOSED, 2 orders (buy+sell).
        brokerage = status === 'CLOSED' ? 40 : 20;
    } else {
        // Normal Delivery & Intraday: min(20, rate%) per side
        const buy_brokerage = Math.min(20, buy_value * BROKERAGE_RATE);
        const sell_brokerage = status === 'CLOSED' ? Math.min(20, sell_value * BROKERAGE_RATE) : 0;
        brokerage = buy_brokerage + sell_brokerage;
    }

    // 4.2 STT (Only on Sell)
    if (status === 'CLOSED') {
        if (trade_type === 'normal') {
            stt = sell_value * 0.001; // 0.1% on sell
        } else if (trade_type === 'intraday') {
            stt = sell_value * 0.00025; // 0.025% on sell
        } else if (trade_type === 'fno') {
            stt = sell_value * 0.0005; // 0.05% on sell (premium)
        }
    }

    // 4.3 Exchange Transaction Charges
    if (trade_type === 'fno') {
        exchange_charge = turnover * 0.0003503; // 0.03503% on turnover
    } else if (trade_type === 'intraday') {
        // Intraday: Only on sell value (as per user spec)
        exchange_charge = status === 'CLOSED' ? sell_value * 0.0000297 : 0; // 0.00297% on sell value (as per spec choice)
    } else {
        // Normal: On turnover (buy + sell)
        exchange_charge = turnover * 0.0000297; // 0.00297% on turnover
    }

    // 4.4 SEBI Charges (On Turnover)
    sebi_charge = turnover * 0.000001; // 0.0001% of turnover

    // 4.5 Stamp Duty (Only on Buy)
    if (trade_type === 'normal') {
        stamp_duty = buy_value * 0.00015; // 0.015% on buy
    } else if (trade_type === 'intraday' || trade_type === 'fno') {
        stamp_duty = buy_value * 0.00003; // 0.003% on buy
    }

    // 4.6 DP Charges (Only on Sell for Normal)
    if (trade_type === 'normal' && status === 'CLOSED') {
        if (sell_value >= 100) {
            dp_charge = 20;
        } else {
            dp_charge = 3.5;
        }
    } else {
        dp_charge = 0;
    }

    // 4.7 GST (18% on Brokerage + Exchange + SEBI + DP)
    gst = (brokerage + exchange_charge + sebi_charge + dp_charge) * 0.18;

    // 5.1 Total Charges
    const total_charges = brokerage + stt + exchange_charge + sebi_charge + stamp_duty + dp_charge + gst;

    // 5.2 Net P&L
    // For OPEN trades, Net P&L is just negative of charges (cost incurred)
    const net_pnl = gross_pnl - total_charges;

    // Return Percentage
    const return_percent = buy_value > 0 ? (net_pnl / buy_value) * 100 : 0;

    return {
        buy_value: round(buy_value),
        sell_value: round(sell_value),
        gross_pnl: round(gross_pnl),
        brokerage: round(brokerage),
        stt: round(stt),
        exchange_charge: round(exchange_charge),
        sebi_charge: round(sebi_charge),
        stamp_duty: round(stamp_duty),
        dp_charge: round(dp_charge),
        gst: round(gst),
        total_charges: round(total_charges),
        net_pnl: round(net_pnl),
        return_percent: round(return_percent),
        status // Pass status back if needed
    };
};
