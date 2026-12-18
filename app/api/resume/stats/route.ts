import { NextResponse, type NextRequest } from 'next/server';
import { counterIsPersistent, getResumeClicks } from '@/lib/resume-counter';

export const dynamic = 'force-dynamic';

// GET /api/resume/stats — returns { clicks }.
// If RESUME_STATS_KEY is set, the request must include ?key=<that value>.
export async function GET(request: NextRequest) {
  const required = process.env.RESUME_STATS_KEY;
  if (required && request.nextUrl.searchParams.get('key') !== required) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    const clicks = await getResumeClicks();
    return NextResponse.json(
      { clicks, persistent: counterIsPersistent },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[resume] failed to read clicks', err);
    return NextResponse.json({ error: 'counter unavailable' }, { status: 503 });
  }
}
