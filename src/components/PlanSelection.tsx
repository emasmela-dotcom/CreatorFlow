'use client'

import { useState } from 'react'
import { Star, Check } from 'lucide-react'

export type PlanType = 'free' | 'starter' | 'growth' | 'pro' | 'business' | 'agency'

// Creator-themed images (Unsplash) to fill space when columns are equal height
const PLAN_IMAGES: Record<PlanType, string> = {
  free: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=400&h=240&fit=crop',
  starter: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=400&h=240&fit=crop',
  growth: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&h=240&fit=crop',
  pro: 'https://images.unsplash.com/photo-1545235617-7a424c1a60cc?w=400&h=240&fit=crop',
  business: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=240&fit=crop',
  agency: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=240&fit=crop',
}

export interface Plan {
  id: PlanType
  name: string
  price: number
  features: string[]
  popular?: boolean
  description: string
}

const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 9,
    description: 'One person.',
    features: [
      'One person',
      'Record/upload',
      'Save',
      'Come back and change the original',
      'Change the format to any of the platforms CreatorFlow supports',
    ]
  },
  {
    id: 'growth',
    name: 'Essential',
    price: 19,
    description: 'One person. Everything in Starter, plus more.',
    features: [
      'Everything in Starter',
      'Hashtags for each post',
      'The best time to post each one',
      'Each finished post stays saved, so you can open it later',
    ]
  },
  {
    id: 'pro',
    name: 'Creator',
    price: 49,
    description: 'Everything in Essential. One payment covers 2 creators.',
    popular: true,
    features: [
      'Everything in Essential',
      'A calendar, so each post can be placed on its best time',
      'Copy, so the finished post can be taken to that platform',
      'What to make next',
      'One payment covers 2 creators',
      'Each person signs up and gets their own account',
      'That account is what goes on the plan’s list',
      'They do not share a password',
      'They do not pay for their own plan',
      'A third person cannot be added',
    ]
  },
  {
    id: 'business',
    name: 'Professional',
    price: 79,
    description: 'Everything in Creator. One payment covers 5 creators.',
    features: [
      'Everything in Creator',
      'One payment covers 5 creators',
      'The person who pays adds the other four',
      'Each person signs up and gets their own account',
      'That account is what goes on the plan’s list',
      'They do not share a password',
      'They do not pay for their own plan',
      'A sixth person cannot be added',
    ]
  },
  {
    id: 'agency',
    name: 'Business',
    price: 149,
    description: 'Everything in Professional. One payment covers more than 5 creators.',
    features: [
      'Everything in Professional',
      'One payment covers more than 5 creators',
      'The person who pays adds the others',
      'Each person signs up and gets their own account',
      'That account is what goes on the plan’s list',
      'They do not share a password',
      'They do not pay for their own plan',
    ]
  }
]

interface PlanSelectionProps {
  selectedPlan?: PlanType
  onSelectPlan: (plan: PlanType) => void
  disabled?: boolean
}

export default function PlanSelection({ selectedPlan, onSelectPlan, disabled }: PlanSelectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
      {plans.map((plan) => {
        const isSelected = selectedPlan === plan.id
        const isPopular = plan.popular

        return (
          <div key={plan.id} className="relative">
            {/* Badge outside card border, just above */}
            {isPopular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 w-max max-w-[calc(100%-1rem)] bg-white text-black px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center shadow-md">
                Most Popular
              </div>
            )}
            <div
              role="button"
              tabIndex={disabled ? -1 : 0}
              onClick={() => !disabled && onSelectPlan(plan.id)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onSelectPlan(plan.id)
                }
              }}
              aria-pressed={isSelected}
              aria-label={`Select ${plan.name} plan`}
              className={`
                relative p-4 sm:p-6 rounded-xl border-2 transition-all cursor-pointer min-w-0 overflow-hidden flex flex-col
                ${isSelected 
                  ? 'border-white bg-white/10' 
                  : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                ${isPopular && !isSelected ? 'ring-2 ring-gray-500/20' : ''}
              `}
            >
            <div className="flex items-start justify-between gap-2 mb-4 min-w-0">
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold mb-1 break-words">{plan.name}</h3>
                <p className="text-sm text-gray-300 break-words">{plan.description}</p>
              </div>
              {isSelected && (
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-black" />
                </div>
              )}
            </div>

            <div className="mb-6 min-w-0">
              <p className="text-3xl font-bold text-white">${plan.price}<span className="text-base font-medium text-gray-300">/month</span></p>
              <p className="text-sm text-gray-300 mt-1 break-words">Free while we build. You will not be charged until paid plans go live.</p>
            </div>

            <ul className="space-y-3 min-w-0">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3 min-w-0">
                  <Star className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-300 break-words">{feature}</span>
                </li>
              ))}
            </ul>

            {/* Creator imagery fills empty space when columns are equal height */}
            <div className="flex-1 min-h-[140px] mt-4 rounded-lg overflow-hidden bg-gray-700/50 flex items-center justify-center">
              <img
                src={PLAN_IMAGES[plan.id]}
                alt={`${plan.name} plan — decorative workspace photo for comparison`}
                className="w-full h-full object-cover min-h-[140px]"
              />
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (!disabled) onSelectPlan(plan.id)
              }}
              disabled={disabled}
              aria-label={isSelected ? `${plan.name} plan selected` : `Select ${plan.name} plan`}
              className={`
                w-full mt-6 py-3 rounded-lg font-semibold transition-all text-white
                ${isSelected
                  ? 'bg-white text-black hover:bg-gray-200'
                  : 'bg-gray-700 hover:bg-gray-600'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {isSelected ? 'Selected' : 'Select Plan'}
            </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export { plans }

