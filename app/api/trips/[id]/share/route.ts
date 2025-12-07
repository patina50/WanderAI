import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { withAuth } from '@/lib/utils/middleware';
import { generateShareToken } from '@/lib/utils/auth';
import { ApiResponse } from '@/lib/types';

// POST /api/trips/[id]/share - Generate share link
async function postHandler(
  request: NextRequest,
  userId: string,
  params: { id: string }
) {
  try {
    const tripId = params.id;

    // Check if trip exists and belongs to user
    const checkResult = query(
      `SELECT id, share_token, is_public FROM trips WHERE id = ? AND user_id = ?`,
      [tripId, userId]
    );

    if (checkResult.rows.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Trip not found' },
        { status: 404 }
      );
    }

    const trip: any = checkResult.rows[0];

    // If already shared, return existing token
    if (trip.is_public === 1 && trip.share_token) {
      const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/shared/${trip.share_token}`;
      
      return NextResponse.json<ApiResponse<{ shareUrl: string; shareToken: string }>>(
        {
          success: true,
          data: {
            shareUrl,
            shareToken: trip.share_token,
          },
        },
        { status: 200 }
      );
    }

    // Generate new share token
    const shareToken = generateShareToken();

    // Update trip
    query(
      `UPDATE trips SET is_public = 1, share_token = ? WHERE id = ?`,
      [shareToken, tripId]
    );

    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/shared/${shareToken}`;

    return NextResponse.json<ApiResponse<{ shareUrl: string; shareToken: string }>>(
      {
        success: true,
        data: {
          shareUrl,
          shareToken,
        },
        message: 'Trip shared successfully',
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Share trip error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to share trip' },
      { status: 500 }
    );
  }
}

// DELETE /api/trips/[id]/share - Remove sharing
async function deleteHandler(
  request: NextRequest,
  userId: string,
  params: { id: string }
) {
  try {
    const tripId = params.id;

    const result = query(
      `UPDATE trips SET is_public = 0, share_token = NULL
       WHERE id = ? AND user_id = ?`,
      [tripId, userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Trip not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: 'Sharing disabled',
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Unshare trip error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to disable sharing' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth((req, userId) => postHandler(req, userId, params))(request);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth((req, userId) => deleteHandler(req, userId, params))(request);
}
