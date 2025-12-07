import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { withAuth } from '@/lib/utils/middleware';
import { ApiResponse, Trip } from '@/lib/types';

// GET /api/trips/[id] - Get single trip
async function getHandler(
  request: NextRequest,
  userId: string,
  params: { id: string }
) {
  try {
    const tripId = params.id;

    const result = query(
      `SELECT * FROM trips WHERE id = ? AND user_id = ?`,
      [tripId, userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Trip not found' },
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
    console.error('Get trip error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch trip' },
      { status: 500 }
    );
  }
}

// DELETE /api/trips/[id] - Delete trip
async function deleteHandler(
  request: NextRequest,
  userId: string,
  params: { id: string }
) {
  try {
    const tripId = params.id;

    const result = query(
      `DELETE FROM trips WHERE id = ? AND user_id = ?`,
      [tripId, userId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Trip not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: 'Trip deleted successfully',
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Delete trip error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to delete trip' },
      { status: 500 }
    );
  }
}

// Wrapper to include params
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth((req, userId) => getHandler(req, userId, params))(request);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth((req, userId) => deleteHandler(req, userId, params))(request);
}
