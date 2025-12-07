import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ApiResponse, Trip } from '@/lib/types';

// GET /api/shared/[token] - Get public shared trip
export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const shareToken = params.token;

    const result = query(
      `SELECT * FROM trips WHERE share_token = ? AND is_public = 1`,
      [shareToken]
    );

    if (result.rows.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Trip not found or not public' },
        { status: 404 }
      );
    }

    const tripRow: any = result.rows[0];
    
    // Parse JSON fields
    const trip: Trip = {
      ...tripRow,
      interests: JSON.parse(tripRow.interests),
      transport_types: JSON.parse(tripRow.transport_types),
      itinerary_data: JSON.parse(tripRow.itinerary_data),
      is_public: tripRow.is_public === 1
    };

    return NextResponse.json<ApiResponse<{ trip: Trip }>>(
      {
        success: true,
        data: { trip },
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Get shared trip error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch trip' },
      { status: 500 }
    );
  }
}
