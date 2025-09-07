import { NextRequest, NextResponse } from 'next/server';
import { generateToken, validateApiSecret } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { apiSecret } = await request.json();

    if (!validateApiSecret(apiSecret)) {
      return NextResponse.json(
        { error: 'Invalid API secret' },
        { status: 401 }
      );
    }

    const payload = {
      userId: uuidv4(),
      sessionId: uuidv4(),
    };

    const token = generateToken(payload);

    return NextResponse.json({
      token,
      sessionId: payload.sessionId,
      expiresIn: '24h'
    });

  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}