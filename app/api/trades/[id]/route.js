import dbConnect from '@/lib/db';
import Trade from '@/models/Trade';
import { calculateCharges } from '@/utils/charges';
import { NextResponse } from 'next/server';

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();

        // 1. Fetch existing trade
        const existingTrade = await Trade.findById(id);
        if (!existingTrade) {
            return NextResponse.json({ success: false, error: 'Trade not found' }, { status: 404 });
        }

        // 2. Merge existing data with updates
        // We convert Mongoose document to object to merge
        const mergedData = { ...existingTrade.toObject(), ...body };

        // 3. Validation on Merged Data
        const status = mergedData.status || 'CLOSED';

        if (mergedData.qty < 1) {
            return NextResponse.json({ success: false, error: 'Quantity must be at least 1' }, { status: 400 });
        }
        if (mergedData.buy_price <= 0 || (status === 'CLOSED' && mergedData.sell_price <= 0)) {
            return NextResponse.json({ success: false, error: 'Prices must be greater than 0' }, { status: 400 });
        }
        if (!['normal', 'intraday', 'fno'].includes(mergedData.trade_type)) {
            return NextResponse.json({ success: false, error: 'Invalid trade type' }, { status: 400 });
        }

        // 4. Recalculate charges based on merged data
        const calculations = calculateCharges(mergedData);

        // 5. Prepare final update object
        const finalUpdate = {
            ...body, // Update fields passed in request
            ...calculations, // Update calculated fields
        };

        const trade = await Trade.findByIdAndUpdate(id, finalUpdate, {
            new: true,
            runValidators: true,
        });

        return NextResponse.json({ success: true, data: trade });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}

export async function DELETE(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const deletedTrade = await Trade.findByIdAndDelete(id);

        if (!deletedTrade) {
            return NextResponse.json({ success: false, error: 'Trade not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: {} });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}
