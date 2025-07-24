import { NextRequest, NextResponse } from 'next/server';
import { asyncDbFindUserByEmail } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('daymark_token')?.value;
    const isOtpVerified = req.cookies.get('daymark_otp_verified')?.value === 'true';

    // A signed-out reader gets ordinary session state with both flags set to false.
    if (!token) {
      return NextResponse.json({ authenticated: false, isVerified: false }, { status: 200 });
    }

    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
      // Use the decoded email to refresh profile details. The response falls back to the
      // decoded fields if no record is found.
      const user = await asyncDbFindUserByEmail(decoded.email);

      return NextResponse.json({
        authenticated: true,
        isVerified: isOtpVerified || !!user?.isVerified,
        user: user || decoded,
      });
    } catch {
      return NextResponse.json({ authenticated: false, isVerified: false }, { status: 200 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to inspect session' }, { status: 500 });
  }
}
