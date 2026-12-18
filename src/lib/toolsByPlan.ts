/**
 * Tools included in each plan (for public "Tools offered" link).
 * Starter = base; each tier adds more. Plan IDs match PlanSelection / pricing.
 */
export type PlanId = 'starter' | 'growth' | 'pro' | 'business' | 'agency'

export const TOOLS_BY_PLAN: Record<PlanId, string[]> = {
  starter: [
    'One person',
    'Record/upload',
    'Save',
    'Come back and change the original',
    'Change the format to any of the platforms CreatorFlow supports',
  ],
  growth: [
    'Everything in Starter',
    'Hashtags for each post',
    'The best time to post each one',
    'Each finished post stays saved, so you can open it later',
  ],
  pro: [
    'Everything in Essential',
    'A calendar, so each post can be placed on its best time',
    'Copy, so the finished post can be taken to that platform',
    'What to make next',
    'One payment covers 2 creators',
    'Each person has their own account on the plan’s list',
    'A third person cannot be added',
  ],
  business: [
    'Everything in Creator',
    'One payment covers 5 creators',
    'Each person has their own account on the plan’s list',
    'A sixth person cannot be added',
  ],
  agency: [
    'Everything in Professional',
    'One payment covers more than 5 creators',
    'Each person has their own account on the plan’s list',
  ],
}

/** Paid tools shown on the site. People can see them. Use starts when they pay. */
export const FEATURED_PAID_TOOLS: { name: string; blurb: string }[] = [
  { name: 'Claude', blurb: 'Type what you want. Get a draft you can edit.' },
  { name: 'Performance Predictor', blurb: 'Check a post before you publish.' },
  { name: 'Brand Voice', blurb: 'Check if the post sounds like you.' },
  { name: 'Cross-Platform Sync', blurb: 'Format one post for each app.' },
  { name: 'Content Recycling', blurb: 'Bring back posts that already worked.' },
  { name: 'Revenue Tracker', blurb: 'See income in one place.' },
  { name: 'Trend Alerts', blurb: 'Catch rising topics early.' },
  { name: 'A/B Testing', blurb: 'Test two versions of a post.' },
  { name: 'Content Series', blurb: 'Plan a multi-part story.' },
  { name: 'Hashtag Optimizer', blurb: 'Get hashtags that fit the post.' },
  { name: 'Collaboration Marketplace', blurb: 'Find brand deals and collabs.' },
  { name: 'Calendar', blurb: 'See scheduled posts on a calendar.' },
  { name: 'Analytics', blurb: 'See how posts are doing.' },
  { name: 'Listening', blurb: 'Watch what people say about your work.' },
]
