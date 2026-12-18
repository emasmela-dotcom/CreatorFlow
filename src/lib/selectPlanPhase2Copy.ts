import type { PlanId } from '@/lib/toolsByPlan'

export type Phase2PlanCopy = {
  headline: string
  blocks: [string, string, string]
  includedBullets: string[]
  whoBullets: string[]
  faq: { q: string; a: string }[]
}

const noCharge = {
  q: 'Do I pay today?',
  a: 'No. Free while we build. These prices start when paid plans go live.',
}

export const PHASE2_BY_PLAN: Record<PlanId, Phase2PlanCopy> = {
  starter: {
    headline: 'Starter — $9/month',
    blocks: [
      'One person.',
      'Record/upload, save, and come back to change the original. Change the format to any of the platforms CreatorFlow supports.',
      'Free while we build. You will not be charged until paid plans go live.',
    ],
    includedBullets: [
      'One person',
      'Record/upload',
      'Save',
      'Come back and change the original',
      'Change the format to any of the platforms CreatorFlow supports',
    ],
    whoBullets: ['One person'],
    faq: [
      {
        q: 'Do I need a card today?',
        a: 'No. Free while we build. These prices start when paid plans go live.',
      },
      {
        q: 'Can I move up later?',
        a: 'Yes. Each higher tier keeps everything in this one and adds more.',
      },
    ],
  },
  growth: {
    headline: 'Essential — $19/month',
    blocks: [
      'One person. Everything in Starter.',
      'Hashtags for each post. The best time to post each one. Each finished post stays saved.',
      'Free while we build. You will not be charged until paid plans go live.',
    ],
    includedBullets: [
      'Everything in Starter',
      'Hashtags for each post',
      'The best time to post each one',
      'Each finished post stays saved, so you can open it later',
    ],
    whoBullets: ['One person'],
    faq: [
      {
        q: 'How is Essential different from Starter?',
        a: 'Essential keeps Starter and adds hashtags, the best time to post, and saved finished posts.',
      },
      noCharge,
    ],
  },
  pro: {
    headline: 'Creator — $49/month',
    blocks: [
      'Everything in Essential.',
      'A calendar, copy for the finished post, and what to make next. One payment covers 2 creators.',
      'Free while we build. You will not be charged until paid plans go live.',
    ],
    includedBullets: [
      'Everything in Essential',
      'A calendar, so each post can be placed on its best time',
      'Copy, so the finished post can be taken to that platform',
      'What to make next',
      'One payment covers 2 creators',
      'Each person has their own account on the plan’s list',
      'A third person cannot be added',
    ],
    whoBullets: ['2 creators on one payment'],
    faq: [
      {
        q: 'How do the 2 people get on the plan?',
        a: 'The person who pays owns the plan and adds the other person. Each one signs up and gets their own account. They do not share a password, and they do not pay separately.',
      },
      noCharge,
    ],
  },
  business: {
    headline: 'Professional — $79/month',
    blocks: [
      'Everything in Creator.',
      'One payment covers 5 creators. A sixth person cannot be added.',
      'Free while we build. You will not be charged until paid plans go live.',
    ],
    includedBullets: [
      'Everything in Creator',
      'One payment covers 5 creators',
      'Each person has their own account on the plan’s list',
      'They do not share a password, and they do not pay separately',
      'A sixth person cannot be added',
    ],
    whoBullets: ['5 creators on one payment'],
    faq: [
      {
        q: 'How do the 5 people get on the plan?',
        a: 'The person who pays owns the plan and adds the other four. Each one signs up and gets their own account. They do not share a password, and they do not pay separately.',
      },
      noCharge,
    ],
  },
  agency: {
    headline: 'Business — $149/month',
    blocks: [
      'Everything in Professional.',
      'One payment covers more than 5 creators.',
      'Free while we build. You will not be charged until paid plans go live.',
    ],
    includedBullets: [
      'Everything in Professional',
      'One payment covers more than 5 creators',
      'Each person has their own account on the plan’s list',
      'They do not share a password, and they do not pay separately',
    ],
    whoBullets: ['More than 5 creators on one payment'],
    faq: [
      {
        q: 'Is there a person limit?',
        a: 'Business covers more than 5 creators on one payment. Each person has their own account.',
      },
      noCharge,
    ],
  },
}
