import mongoose from 'mongoose';

const TradeSchema = new mongoose.Schema({
    user_id: {
        type: String,
        required: [true, 'User ID is required'],
        index: true,
    },
    stock_name: {
        type: String,
        required: [true, 'Stock name is required'],
        trim: true,
    },
    qty: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: 1,
    },
    trade_type: {
        type: String,
        enum: ['normal', 'intraday', 'fno'],
        required: true,
    },
    buy_price: {
        type: Number,
        required: true,
    },
    sell_price: {
        type: Number,
        required: function () { return this.status === 'CLOSED'; }, // Only required if closed
    },
    status: {
        type: String,
        enum: ['OPEN', 'CLOSED'],
        default: 'CLOSED',
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
        required: true,
    },
    buy_value: Number,
    sell_value: Number,
    gross_pnl: Number,
    brokerage: Number,
    stt: Number,
    exchange_charge: Number,
    sebi_charge: Number,
    stamp_duty: Number,
    dp_charge: Number,
    gst: Number,
    total_charges: Number,
    net_pnl: Number,
    return_percent: Number,
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
});

export default mongoose.models.Trade || mongoose.model('Trade', TradeSchema);
