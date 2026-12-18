'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Lock, Eye, EyeOff, CreditCard } from 'lucide-react'
import PlanSelection, { PlanType, plans } from '@/components/PlanSelection'
import TrialTerms from '@/components/TrialTerms'

const VALID_PLANS: PlanType[] = ['starter', 'growth', 'pro', 'business', 'agency']
function normalizePlan(plan: string | null): PlanType | null {
  if (!plan) return null
  const p = plan.toLowerCase()
  if (p === 'essential') return 'growth'
  if (p === 'creator') return 'pro'
  if (p === 'professional') return 'business'
  return VALID_PLANS.includes(p as PlanType) ? (p as PlanType) : null
}

function SignupPageContent() {
  const router = useRouter()
  // Sign up = create account first; plan is optional (user chooses after: surf site, pick plan, etc.)
  const [step, setStep] = useState<'plan' | 'account' | 'payment'>('account')
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null)
  const [planFromUrlApplied, setPlanFromUrlApplied] = useState(false)
  const [hadPlanInUrl, setHadPlanInUrl] = useState(false)

  // If ?plan= in URL, pre-fill plan (e.g. from pricing page) but still show account first
  useEffect(() => {
    if (planFromUrlApplied || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const plan = normalizePlan(params.get('plan'))
    if (plan) {
      setSelectedPlan(plan)
      setHadPlanInUrl(true)
    }
    if (params.get('canceled') === 'true') {
      setCheckoutCanceled(true)
      const hasToken = !!localStorage.getItem('token')
      if (hasToken && (plan || selectedPlan)) {
        setStep('payment')
      }
    }
    if (params.has('canceled')) {
      params.delete('canceled')
      const qs = params.toString()
      window.history.replaceState({}, '', qs ? `/signup?${qs}` : '/signup')
    }
    setPlanFromUrlApplied(true)
  }, [planFromUrlApplied, selectedPlan])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkoutCanceled, setCheckoutCanceled] = useState(false)

  const handlePlanSelect = (plan: PlanType) => {
    setSelectedPlan(plan)
    // Auto-advance to account creation after selecting plan
    setTimeout(() => {
      setStep('account')
    }, 300)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)
    setError('')

    try {
      // Create account; plan optional (defaults to starter). User can pick plan later from dashboard/pricing.
      const signupResponse = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          action: 'signup',
          planType: selectedPlan || 'starter',
        }),
      })

      const signupData = await signupResponse.json()

      if (!signupResponse.ok) {
        throw new Error(signupData.error || 'Failed to create account')
      }

      const { user, token } = signupData

      if (!token) {
        throw new Error('Account created but no session token was returned. Please sign in with your email and password, then try checkout again.')
      }

      // Store token and user; trial starts now—no payment yet
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
      }

      const next = new URLSearchParams(window.location.search).get("next")
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : '/create')
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-optimist-950 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto gap-2">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors shrink-0"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back to Home</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-optimist-400 to-optimist-400 bg-clip-text text-transparent truncate">
            CreatorFlow365
          </h1>
          <div className="w-9 sm:w-24 shrink-0" aria-hidden />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Progress: Create Account → Payment (plan is optional, from dashboard/pricing) */}
        <div className="flex items-center justify-center mb-8 sm:mb-12 overflow-x-auto">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className={`flex items-center ${step === 'account' ? 'text-optimist-400' : step === 'payment' ? 'text-green-400' : 'text-gray-300'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                step === 'account' ? 'border-optimist-400 bg-optimist-400/10' : step === 'payment' ? 'border-green-400 bg-green-400/10' : 'border-gray-600 bg-gray-800'
              }`}>
                {step === 'payment' ? '✓' : '1'}
              </div>
              <span className="ml-2 font-medium hidden sm:inline">Create Account</span>
            </div>
            <div className="w-8 sm:w-16 h-0.5 bg-gray-700 shrink-0" />
            <div className={`flex items-center ${step === 'payment' ? 'text-optimist-400' : 'text-gray-300'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                step === 'payment' ? 'border-optimist-400 bg-optimist-400/10' : 'border-gray-600 bg-gray-800'
              }`}>
                2
              </div>
              <span className="ml-2 font-medium hidden sm:inline">Payment</span>
            </div>
          </div>
        </div>

        {checkoutCanceled && (
          <div
            className="mb-6 p-4 rounded-lg bg-amber-900/40 border border-amber-600/60 text-amber-100 text-sm sm:text-base"
            role="status"
          >
            Checkout was canceled. No charge was made—you can try secure checkout again when you&apos;re ready.
          </div>
        )}

        {step === 'plan' && (
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-4xl font-bold mb-4">Choose your plan</h2>
              <p className="text-base sm:text-xl text-gray-300">
                Starter $9, Essential $19, Creator $49, Professional $79, Business $149. Free while we build. You will not be charged until paid plans go live.
              </p>
              <p className="text-sm text-green-400 mt-2">
                No credit card required.
              </p>
              <p className="text-xs text-gray-300 mt-1 max-w-xl mx-auto">
                Your work stays in your account.
              </p>
              <p className="mt-3 text-sm text-white max-w-xl mx-auto leading-relaxed">
                Starter and Essential are one person. Creator is 2 people on one payment. Professional is 5. Business is more than 5. Each person signs up and gets their own account. They do not share a password, and they do not pay separately.
              </p>
            </div>

            <PlanSelection
              selectedPlan={selectedPlan || undefined}
              onSelectPlan={handlePlanSelect}
            />

            {selectedPlan && (
              <>
                {/* Show Trial Terms BEFORE account creation */}
                <div className="mt-8">
                  <TrialTerms 
                    planName={plans.find(p => p.id === selectedPlan)?.name || selectedPlan}
                    planPrice={plans.find(p => p.id === selectedPlan)?.price || 0}
                  />
                </div>
                
                <div className="mt-6 sm:mt-8 text-center px-1">
                  <button
                    type="button"
                    onClick={() => setStep('account')}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-optimist-500 to-optimist-500 rounded-lg font-semibold text-white hover:from-optimist-600 hover:to-optimist-600 transition-all"
                  >
                    Continue to account
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {step === 'account' && (
          <div className="max-w-md mx-auto w-full px-1 sm:px-0">
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-4xl font-bold mb-4">Create your account</h2>
              <p className="text-base sm:text-lg text-gray-300 max-w-lg mx-auto">
                Create a free account to use AI Coach — Groq AI runs under AI Coach. No credit card required. Captions, drafts, and coaching.
              </p>
              <p className="text-sm text-optimist-200 mt-2 max-w-lg mx-auto">
                Advanced AI on paid plans shortly. We save your original content in Documents — not a copy for every platform.
              </p>
              {selectedPlan && (
                <p className="text-base sm:text-lg text-gray-300">
                  Plan: <span className="text-optimist-400 font-semibold">{selectedPlan}</span>
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="bg-gray-800 rounded-xl border border-gray-700 p-6 sm:p-8 space-y-6" aria-label="Create account">
              {error && (
                <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" aria-hidden />
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-optimist-500 text-white placeholder:text-gray-400"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-5 h-5" aria-hidden />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full pl-12 pr-12 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-optimist-500 text-white placeholder:text-gray-400"
                    placeholder="Create a password"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-300 hover:text-white transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-gray-300 mt-2">Minimum 6 characters</p>
              </div>

              <div className="text-center space-y-2">
                <p className="text-sm text-gray-300">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams(window.location.search).get('next')
                      router.push(next === '/create' ? '/signin?next=/create' : '/signin')
                    }}
                    className="text-optimist-400 hover:text-optimist-300 font-semibold"
                  >
                    Sign in
                  </button>
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/forgot-password')}
                  className="text-sm text-optimist-400 hover:text-optimist-300"
                >
                  Forgot password?
                </button>
              </div>

              <div className="flex gap-4">
                {!hadPlanInUrl ? (
                  <button
                    type="button"
                    onClick={() => setStep('plan')}
                    className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                  >
                    Back
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push(`/select-plan?plan=${selectedPlan}`)}
                    className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-gradient-to-r from-optimist-500 to-optimist-500 rounded-lg font-semibold hover:from-optimist-600 hover:to-optimist-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Account...' : 'Create free account'}
                </button>
              </div>

              <p className="text-xs text-center text-gray-300">
                By creating an account, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          </div>
        )}

        {step === 'payment' && selectedPlan && (
          <div className="max-w-3xl mx-auto px-1 sm:px-0">
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-4xl font-bold mb-4">Your account is free while we build</h2>
              <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
                Paid plans are not live yet. What you create stays in your account. We will show prices before any charge.
              </p>
            </div>

            {/* Trial Terms Display */}
            <div className="mb-6 sm:mb-8">
              <TrialTerms 
                planName={plans.find(p => p.id === selectedPlan)?.name || selectedPlan}
                planPrice={plans.find(p => p.id === selectedPlan)?.price || 0}
              />
            </div>

            {/* Payment Button */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 sm:p-8 space-y-6">
              <div className="text-center">
                <h3 className="text-lg sm:text-xl font-semibold mb-2 text-white">Ready to add payment?</h3>
                <p className="text-gray-300 mb-4 text-sm sm:text-base">
                  Paid plans are not live yet. If checkout is offered later, you will see prices first. No charge today.
                </p>

                {selectedPlan && (
                  <button
                    type="button"
                    onClick={() => router.push(`/select-plan?plan=${selectedPlan}`)}
                    className="mb-4 text-sm text-optimist-400 hover:text-optimist-300 underline"
                  >
                    Review what&apos;s included in your plan
                  </button>
                )}
                
                <button
                  type="button"
                  aria-label="Proceed to secure Stripe checkout"
                  onClick={async () => {
                    setLoading(true)
                    setError('')
                    
                    try {
                      const token = localStorage.getItem('token')
                      if (!token) {
                        throw new Error('Session expired. Please sign in again.')
                      }

                      // Create Stripe checkout session with trial
                      const checkoutResponse = await fetch('/api/stripe/trial', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                          planType: selectedPlan,
                        }),
                      })

                      const checkoutData = await checkoutResponse.json()

                      if (checkoutResponse.status === 401) {
                        setError('Your session expired or your account isn’t in this environment yet. Sign in with the same email you used, then try “Proceed to Secure Checkout” again. If you just created the account, wait a moment and try again.')
                        setLoading(false)
                        return
                      }
                      if (!checkoutResponse.ok) {
                        throw new Error(checkoutData.error || 'Failed to create checkout session')
                      }

                      // Handle FREE plan - redirect to dashboard
                      if (checkoutData.success && checkoutData.redirect) {
                        router.push(checkoutData.redirect)
                        return
                      }

                      // Redirect to Stripe checkout for paid plans
                      if (checkoutData.url) {
                        window.location.href = checkoutData.url
                      } else {
                        throw new Error('No checkout URL received')
                      }
                    } catch (err: any) {
                      setError(err.message || 'Failed to start checkout process')
                      setLoading(false)
                    }
                  }}
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-optimist-500 to-optimist-500 rounded-lg font-semibold hover:from-optimist-600 hover:to-optimist-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <CreditCard className="w-5 h-5" />
                  {loading ? 'Processing...' : 'Proceed to Secure Checkout'}
                </button>

                {error && (
                  <div className="mt-4 bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-sm space-y-2">
                    <p>{error}</p>
                    {(error.includes('session expired') || error.includes('Unauthorized')) && (
                      <div className="flex gap-3 mt-2">
                        <button type="button" onClick={() => router.push('/signin')} className="text-sm underline hover:no-underline text-white">Sign in</button>
                        <button type="button" onClick={() => router.push('/signup')} className="text-sm underline hover:no-underline text-white">Start over (create account)</button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    selectedPlan
                      ? router.push(`/select-plan?plan=${selectedPlan}`)
                      : setStep('account')
                  }
                  className="mt-4 text-gray-300 hover:text-white transition-colors text-sm"
                >
                  {selectedPlan ? '← Back to plan details' : '← Back to account'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SignupPage() {
  return <SignupPageContent />
}

