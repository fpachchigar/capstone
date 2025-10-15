import { NextResponse } from 'next/server';
import BabyController from '../../../lib/controllers/BabyController.js';

const babyController = new BabyController();

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.dateOfBirth || !body.gender || !body.userId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, dateOfBirth, gender, userId' },
        { status: 400 }
      );
    }

    // Validate date of birth
    const birthDate = new Date(body.dateOfBirth);
    const today = new Date();
    if (birthDate > today) {
      return NextResponse.json(
        { error: 'Date of birth cannot be in the future' },
        { status: 400 }
      );
    }

    // Create baby profile
    const babyData = {
      name: body.name.trim(),
      birthDate: body.dateOfBirth, // Note: Controller expects birthDate, not dateOfBirth
      gender: body.gender,
      userId: body.userId,
      birthWeight: body.birthWeight || null,
      birthLength: body.birthHeight || null, // Note: Controller uses birthLength, not birthHeight
      bloodType: body.bloodType || null,
      allergies: body.allergies ? body.allergies.trim() : null,
      medicalConditions: body.medicalConditions ? body.medicalConditions.trim() : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newBaby = await babyController.createBaby(babyData);
    
    return NextResponse.json(
      { 
        message: 'Baby profile created successfully',
        baby: newBaby
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error in POST /api/babies:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (userId) {
      const babies = await babyController.getBabiesByUserId(parseInt(userId));
      return NextResponse.json({ babies });
    } else {
      const babies = await babyController.getAllBabies();
      return NextResponse.json({ babies });
    }
    
  } catch (error) {
    console.error('Error in GET /api/babies:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}