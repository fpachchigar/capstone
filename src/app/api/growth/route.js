import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth.js';
import GrowthController from '../../../lib/controllers/GrowthController.js';

export async function POST(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const growthData = await request.json();
        
        // Validate required fields
        if (!growthData.babyId) {
            return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 });
        }

        const growthController = new GrowthController();
        const newRecord = await growthController.createGrowthRecord(growthData);

        return NextResponse.json(newRecord, { status: 201 });
    } catch (error) {
        console.error('Error creating growth record:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create growth record' },
            { status: 500 }
        );
    }
}

export async function GET(request) {
    try {
        // Check authentication
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const babyId = searchParams.get('babyId');

        if (!babyId) {
            return NextResponse.json({ error: 'Baby ID is required' }, { status: 400 });
        }

        const growthController = new GrowthController();
        const records = await growthController.getGrowthRecordsByBabyId(babyId);

        return NextResponse.json(records, { status: 200 });
    } catch (error) {
        console.error('Error fetching growth records:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch growth records' },
            { status: 500 }
        );
    }
}
