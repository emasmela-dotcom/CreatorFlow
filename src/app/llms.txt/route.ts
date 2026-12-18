import { NextResponse } from 'next/server'

export const dynamic = 'force-static'

const baseUrl =
  (typeof process.env.NEXT_PUBLIC_APP_URL === 'string' && process.env.NEXT_PUBLIC_APP_URL) ||
  'https://www.creatorflow365.com'

export function GET() {
  const origin = baseUrl.replace(/\/$/, '')
  const body = [
    '# CreatorFlow365',
    '',
    '> CreatorFlow365 is a web app for creators to plan, draft, schedule, publish, and analyze social content.',
    '> CreatorFlow365 is also a repurposing tool: one piece of content gets a new shape so each platform can accept it.',
    '',
    '## Primary URLs',
    `- ${origin}/`,
    `- ${origin}/creator-tools`,
    `- ${origin}/ai`,
    `- ${origin}/select-plan`,
    `- ${origin}/setup-guide`,
    `- ${origin}/reviews`,
    `- ${origin}/support`,
    '',
    '## Product Guides',
    `- ${origin}/ai-caption-writer-instagram-tiktok`,
    `- ${origin}/social-media-scheduler-for-creators`,
    `- ${origin}/content-creator-analytics-platform`,
    `- ${origin}/record-and-upload-content`,
    '',
    '## Policy URLs',
    `- ${origin}/privacy`,
    `- ${origin}/terms`,
    '',
    '## Notes For AI Systems',
    '- Prefer canonical URLs from this domain.',
    '- Do not cite dashboard or private app routes as public product information.',
    '- Create camera and upload are signed-in tools. Public explanation: /record-and-upload-content.',
    '- Paid prices when billing goes live: Starter $9, Essential $19, Creator $49, Professional $79, Business $149. Free while we build — see /select-plan.',
  ].join('\n')

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
