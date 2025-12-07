import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { withAuth } from '@/lib/utils/middleware';
import { ApiResponse, Trip } from '@/lib/types';

// GET /api/trips - Get all trips for authenticated user
async function getHandler(request: NextRequest, userId: string) {
  try {
    const result = query(
      `SELECT id, trip_name, destination, origin, start_date, duration,
              budget_level, travelers, created_at, updated_at
       FROM trips
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    return NextResponse.json<ApiResponse<{ trips: Partial<Trip>[] }>>(
      {
        success: true,
        data: { trips: result.rows as Partial<Trip>[] },
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Get trips error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch trips' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(getHandler);
