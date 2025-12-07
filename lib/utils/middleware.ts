import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './auth';
import { ApiResponse } from '@/lib/types';

// Middleware to verify authentication
export function withAuth(
  handler: (request: NextRequest, userId: string) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      // Get token from cookie
      const token = request.cookies.get('auth_token')?.value;

      if (!token) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        );
      }

      // Verify token
      const decoded = verifyToken(token);

      if (!decoded) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: 'Invalid or expired token' },
          { status: 401 }
        );
      }

      // Call the handler with userId
      return handler(request, decoded.userId);

    } catch (error: any) {
      console.error('Auth middleware error:', error);
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Authentication failed' },
        { status: 401 }
      );
    }
  };
}
