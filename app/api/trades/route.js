import dbConnect from '@/lib/db';
import Trade from '@/models/Trade';
import { calculateCharges } from '@/utils/charges';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        await dbConnect();
        // For MVP, we fetch ALL trades to ensure visibility of existing data
        // In a real multi-user app, we would strictly filter by user_id
        const trades = await Trade.find({}).sort({ created_at: -1 });
        return NextResponse.json({ success: true, data: trades });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();

        // Validation Logic
        if (!body.stock_name || !body.qty || !body.trade_type || !body.buy_price) {
            return NextResponse.json({ success: false, error: 'Required fields missing' }, { status: 400 });
        }

        // Determine status
        const status = body.status || 'CLOSED';

        if (status === 'CLOSED' && !body.sell_price) {
            return NextResponse.json({ success: false, error: 'Sell price is required for closed trades' }, { status: 400 });
        }

        if (body.qty < 1) {
            return NextResponse.json({ success: false, error: 'Quantity must be at least 1' }, { status: 400 });
        }
        if (body.buy_price <= 0 || (status === 'CLOSED' && body.sell_price <= 0)) {
            return NextResponse.json({ success: false, error: 'Prices must be greater than 0' }, { status: 400 });
        }
        if (!['normal', 'intraday', 'fno'].includes(body.trade_type)) {
            return NextResponse.json({ success: false, error: 'Invalid trade type' }, { status: 400 });
        }

        // Calculate charges server-side
        const calculations = calculateCharges(body);

        const tradeData = {
            ...body,
            date: body.date ? new Date(body.date) : new Date(),
            ...calculations
        };

        const trade = await Trade.create(tradeData);
        return NextResponse.json({ success: true, data: trade }, { status: 201 });
    } catch (error) {
        console.error("Error creating trade:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
