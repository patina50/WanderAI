import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, generateToken, isValidEmail, isValidPassword } from '@/lib/utils/auth';
import { UserRegistration, ApiResponse, User } from '@/lib/types';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body: UserRegistration = await request.json();
    const { email, password, name, home_country, passport_country } = body;

    // Validation
    if (!email || !password || !name) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      );
    }

    const passwordValidation = isValidPassword(password);
    if (!passwordValidation.valid) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: passwordValidation.message },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = query(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create user with UUID
    const userId = randomUUID();
    query(
      `INSERT INTO users (id, email, password_hash, name, home_country, passport_country)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, email.toLowerCase(), password_hash, name, home_country || null, passport_country || null]
    );

    // Get the created user
    const result = query('SELECT * FROM users WHERE id = ?', [userId]);
    const user: any = result.rows[0];

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    });

    // Set HTTP-only cookie
    const response = NextResponse.json<ApiResponse<{ user: Partial<User>; token: string }>>(
      {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            home_country: user.home_country,
            passport_country: user.passport_country,
          },
          token,
        },
        message: 'User registered successfully',
      },
      { status: 201 }
    );

    // Set cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;

  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
