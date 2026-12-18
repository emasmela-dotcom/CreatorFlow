export type PlanPeopleRole = 'owner' | 'member'

export function peopleLimit(tier: string | null | undefined): number | null {
  switch ((tier || '').toLowerCase()) {
    case 'pro':
      return 2
    case 'business':
      return 5
    case 'agency':
      return null
    default:
      return 1
  }
}

export function planPeopleNote(tier: string | null | undefined): string {
  switch ((tier || '').toLowerCase()) {
    case 'pro':
      return 'Creator holds 2 people. A third person cannot be added.'
    case 'business':
      return 'Professional holds 5 people. A sixth person cannot be added.'
    case 'agency':
      return 'Business holds more than 5 people.'
    case 'growth':
      return 'Essential is one person. You cannot add another account.'
    default:
      return 'Starter is one person. You cannot add another account.'
  }
}
