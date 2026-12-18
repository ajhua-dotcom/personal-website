import { NextResponse, type NextRequest } from 'next/server';
import { profile } from '@/lib/content';
import { incrementResumeClicks } from '@/lib/resume-counter';

export const dynamic = 'force-dynamic';

// Crawlers and link-preview bots follow links too; don't let them inflate the count.
const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|discord|slack|telegram|headless|lighthouse/i;

// GET /api/resume — count the click, then send the visitor on to the PDF.
export async function GET(request: NextRequest) {
  const ua = request.headers.get('user-agent') ?? '';
  if (!BOT_UA.test(ua)) {
    try {
      await incrementResumeClicks();
    } catch (err) {
      // A counter outage should never block someone from reading the resume.
      console.error('[resume] failed to record click', err);
    }
  }

  const res = NextResponse.redirect(new URL(profile.resumeFile, request.url), 307);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
