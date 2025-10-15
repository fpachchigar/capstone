import { NextResponse } from 'next/server';
import ActivityController from '../../../lib/controllers/ActivityController.js';

const activityController = new ActivityController();

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.babyId || !body.type) {
      return NextResponse.json(
        { error: 'Missing required fields: babyId, type' },
        { status: 400 }
      );
    }

    // Validate activity type
    const validTypes = ['feeding', 'sleep', 'diaper', 'milestone'];
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: `Invalid activity type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Create activity
    const activityData = {
      babyId: body.babyId,
      type: body.type,
      dateTime: body.dateTime || new Date().toISOString(),
      
      // Feeding fields
      feedingType: body.feedingType,
      amount: body.amount,
      duration: body.duration,
      side: body.side,
      
      // Sleep fields
      startTime: body.startTime,
      endTime: body.endTime,
      sleepDuration: body.sleepDuration,
      sleepQuality: body.sleepQuality,
      
      // Diaper fields
      diaperType: body.diaperType,
      
      // Milestone fields
      milestone: body.milestone,
      description: body.description,
      
      // Common fields
      notes: body.notes || '',
      createdBy: body.createdBy
    };

    const newActivity = await activityController.createActivity(activityData);
    
    return NextResponse.json(
      { 
        message: 'Activity created successfully',
        activity: newActivity
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error in POST /api/activities:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const babyId = searchParams.get('babyId');
    const type = searchParams.get('type');
    const recent = searchParams.get('recent');
    
    if (!babyId) {
      return NextResponse.json(
        { error: 'babyId parameter is required' },
        { status: 400 }
      );
    }

    let activities;
    
    if (recent === 'true') {
      const limit = parseInt(searchParams.get('limit')) || 10;
      activities = await activityController.getRecentActivities(parseInt(babyId), limit);
    } else if (type) {
      activities = await activityController.getActivitiesByType(parseInt(babyId), type);
    } else {
      activities = await activityController.getActivitiesByBabyId(parseInt(babyId));
    }
    
    return NextResponse.json({ activities });
    
  } catch (error) {
    console.error('Error in GET /api/activities:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}