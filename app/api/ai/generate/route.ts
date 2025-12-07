import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { withAuth } from '@/lib/utils/middleware';
import { generateItinerary } from '@/lib/utils/openai';
import { validateTripFormData, generateTripName, getCurrencySymbol } from '@/lib/utils/helpers';
import { ApiResponse, TripFormData, Trip } from '@/lib/types';
import { randomUUID } from 'crypto';

// POST /api/ai/generate - Generate and save trip itinerary
async function postHandler(request: NextRequest, userId: string) {
  try {
    const formData: TripFormData = await request.json();

    // Validate form data
    const validation = validateTripFormData(formData);
    if (!validation.valid) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: validation.errors.join(', ') },
        { status: 400 }
      );
    }

    // Check OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Generate itinerary using OpenAI
    console.log('Generating itinerary for user:', userId);
    const itineraryData = await generateItinerary(formData);

    // Generate trip name
    const tripName = generateTripName(formData.destination, formData.start_date);
    
    // Get currency symbol from ORIGIN (where user is traveling from)
    const currencySymbol = getCurrencySymbol(formData.origin);

    // Save trip to database
    const tripId = randomUUID();
    query(
      `INSERT INTO trips (
        id, user_id, trip_name, destination, origin, start_date, duration,
        budget_level, travelers, traveler_details, travel_style, interests, transport_types,
        accessibility, passport_country, currency_symbol, itinerary_data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        tripId,
        userId,
        tripName,
        formData.destination,
        formData.origin,
        formData.start_date,
        formData.duration,
        formData.budget_level,
        formData.travelers,
        formData.traveler_details ? JSON.stringify(formData.traveler_details) : null,
        formData.travel_style,
        JSON.stringify(formData.interests),
        JSON.stringify(formData.transport_types),
        formData.accessibility || null,
        formData.passport_country,
        currencySymbol,
        JSON.stringify(itineraryData),
      ]
    );

    // Get the created trip
    const result = query('SELECT * FROM trips WHERE id = ?', [tripId]);
    const tripRow: any = result.rows[0];
    
    // Parse JSON fields
    const trip: Trip = {
      ...tripRow,
      interests: JSON.parse(tripRow.interests),
      transport_types: JSON.parse(tripRow.transport_types),
      traveler_details: tripRow.traveler_details ? JSON.parse(tripRow.traveler_details) : undefined,
      itinerary_data: JSON.parse(tripRow.itinerary_data),
      is_public: tripRow.is_public === 1
    };

    return NextResponse.json<ApiResponse<{ trip: Trip }>>(
      {
        success: true,
        data: { trip },
        message: 'Trip generated and saved successfully',
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Generate trip error:', error);
    
    let errorMessage = 'Failed to generate trip';
    
    if (error.message.includes('OpenAI')) {
      errorMessage = 'AI service temporarily unavailable. Please try again.';
    } else if (error.message.includes('JSON')) {
      errorMessage = 'Failed to parse AI response. Please try again.';
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

export const POST = withAuth(postHandler);
