'use client'

import { Play } from 'lucide-react'
import { useRouter } from 'next/navigation'
import AnalyticsProvider from '@/components/AnalyticsProvider'
import { useAnalytics } from '@/components/AnalyticsProvider'
import { HOMEPAGE_FAQ_PAIRS } from '@/lib/seo/homepageFaq'
import { FEATURED_PAID_TOOLS } from '@/lib/toolsByPlan'
import { faqPageJsonLd } from '@/lib/seo/faqJsonLd'
import { DRAFT_FORMATS, sampleHref } from '@/lib/homepageSample'

export default function HomePage() {
  useAnalytics()
  const router = useRouter()
  const handleCreateClick = () => {
    if (localStorage.getItem("token")) {
      router.push("/create")
    } else {
      router.push("/signup?next=/create")
    }
  }

  return (
    <>
      <AnalyticsProvider />
      <div className="min-h-screen bg-[#f6f7fb] text-[#1c1b2e]">
        {/* Header */}
        <header className="relative md:absolute top-0 left-0 right-0 z-20 bg-white border-b border-[#e4e4ef]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-y-2">
            <a href="/" className="inline-flex items-center gap-2 text-xl font-bold text-[#1c1b2e] hover:text-[#312e81] transition-colors shrink-0">
              <img src="/logo-c.png" alt="" width={36} height={36} className="h-9 w-9" />
              CreatorFlow365
            </a>
            <nav className="flex flex-wrap items-center gap-4" aria-label="Main">
              <a href="#tools" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Tools</a>
              <a href="/ai" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">AI</a>
              <a href="/creator-tools" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Creator tools</a>
              <a href="/documents" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Documents</a>
              <a href="/dashboard" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Browse app</a>
              <a href="/reviews" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Reviews</a>
              <a href="/pricing" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Pricing</a>
              <a href="/signin" className="px-4 py-2 text-[#3f3f50] hover:text-[#312e81] transition-colors">Sign In</a>
              <a href="/signup" className="px-6 py-2 bg-[#3730a3] text-white rounded-xl font-semibold shadow-sm hover:bg-[#312e81] transition-all">Create free account</a>
            </nav>
          </div>
        </header>

        <main id="main-content">
          {/* Hero */}
          <section className="relative flex items-start justify-center overflow-hidden pt-8 md:pt-24 pb-16">
            <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
              <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-[#4338ca] to-[#312e81] bg-clip-text text-transparent">
                CreatorFlow365
              </h1>
              <p className="text-xl md:text-2xl mb-6 text-[#3f3f50]">Stop juggling apps. Start growing.</p>
              <p className="text-lg md:text-xl text-[#1c1b2e] mb-6 max-w-2xl mx-auto leading-relaxed">
                Make the content once. CreatorFlow365 adjusts it so it’s ready for that platform’s specifications, then you post.
              </p>
              <p className="text-lg md:text-xl text-[#1c1b2e] mb-6 max-w-2xl mx-auto leading-relaxed">
                CreatorFlow365 is a repurposing tool. One piece of content gets a new shape so each platform can accept it.
              </p>
              <p className="text-lg md:text-xl text-[#1c1b2e] mb-6 max-w-2xl mx-auto leading-relaxed">
                A creator has one piece of content. Each platform wants its own length, shape, and style. CreatorFlow formats that same piece to fit the platform they pick, so they do not have to rebuild it.
              </p>
              <div className="mb-6 max-w-2xl mx-auto rounded-2xl border border-[#e4e4ef] bg-white px-6 py-5 shadow-sm text-left">
                <p className="text-lg font-semibold text-[#312e81]">Your content. Your way.</p>
                <p className="mt-2 text-base text-[#1c1b2e] leading-relaxed">
                  You do not have to make the content in CreatorFlow. Upload a photo, video, or words you already have. CreatorFlow can also create the content with you, if you want that help.
                </p>
                <p className="mt-2 text-base text-[#1c1b2e] leading-relaxed">
                  Save it once. Shape it for each platform. Edit it before it goes out.
                </p>
              </div>
              <p className="text-lg md:text-xl text-[#1c1b2e] mb-6 max-w-2xl mx-auto leading-relaxed">
                Open CreatorFlow on your phone. Make your video and other content here. Come back anytime and change what you saved.
              </p>
              <div className="mb-10 text-left">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {DRAFT_FORMATS.map((item) => (
                    <a
                      key={item.id}
                      href={sampleHref(item.id)}
                      className="block rounded-2xl border border-[#e4e4ef] bg-white p-4 shadow-sm hover:border-[#4338ca]"
                    >
                      <p className="text-sm font-semibold text-[#312e81]">{item.name}</p>
                      <p className="mt-2 text-sm text-[#1c1b2e] whitespace-pre-line line-clamp-6">{item.text}</p>
                    </a>
                  ))}
                </div>
                <p className="mt-3 text-center text-sm text-[#3f3f50]">
                  Tap a version to open it in Browse app. No signup.
                </p>
              </div>
              <div className="mb-10 max-w-2xl mx-auto rounded-2xl border border-[#c7d2fe] bg-[#eef2ff] px-6 py-5 shadow-sm">
                <p className="text-lg font-semibold text-[#312e81]">One draft, many platforms.</p>
                <p className="mt-1 text-sm text-[#1c1b2e] leading-relaxed">
                  Save your original. Format it for every platform we support. Copy and post.
                </p>
                <p className="mt-3 text-sm text-[#1c1b2e] leading-relaxed">
                  <strong className="text-[#1c1b2e]">Create a free account to use AI Coach</strong> — Groq AI runs under AI Coach. Captions and quick tips. No per-word fees. Advanced AI on paid plans shortly.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  type="button"
                  onClick={handleCreateClick}
                  className="px-8 py-4 bg-[#3730a3] text-white rounded-xl font-semibold shadow-sm hover:bg-[#312e81] transition-all"
                >
                  Create/Upload
                </button>
              </div>
              <p className="mt-4 text-sm text-[#3f3f50]">
                Free account first — then it writes the draft.
              </p>
              <p className="mt-2 max-w-sm mx-auto text-sm text-[#3f3f50]">
                Once your account is created and saved, you go straight into
                CreatorFlow to start creating your content.
              </p>
              <p className="mt-4 text-sm text-[#3f3f50]">
                Already have an account?{' '}
                <a href="/signin" className="font-medium text-[#3730a3] hover:text-[#312e81] underline">
                  Sign in
                </a>
              </p>
              <p className="text-sm text-[#3f3f50] mt-6">Free while we build: creatorflow365.com</p>
              <p className="text-sm text-[#3f3f50] mt-2">Create a free account — no credit card required.</p>
            </div>
          </section>

          {/* How it works */}
          <section className="py-16 px-6 bg-white border-y border-[#e4e4ef]">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-center mb-10 text-[#1c1b2e]">How it works</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#eef2ff] border border-[#c7d2fe] text-[#312e81] flex items-center justify-center text-sm font-bold mx-auto mb-4">1</div>
                  <h3 className="font-semibold mb-1 text-[#1c1b2e]">Create the visual</h3>
                  <p className="text-sm text-[#3f3f50]">
                    Record or upload a photo or video on Create/Upload, or write words.{' '}
                    <a href="/record-and-upload-content" className="text-[#3730a3] hover:text-[#312e81] underline">
                      How record and upload works
                    </a>
                  </p>
                </div>
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#eef2ff] border border-[#c7d2fe] text-[#312e81] flex items-center justify-center text-sm font-bold mx-auto mb-4">2</div>
                  <h3 className="font-semibold mb-1 text-[#1c1b2e]">Select platforms</h3>
                  <p className="text-sm text-[#3f3f50]">Choose where it goes—one post or many.</p>
                </div>
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#eef2ff] border border-[#c7d2fe] text-[#312e81] flex items-center justify-center text-sm font-bold mx-auto mb-4">3</div>
                  <h3 className="font-semibold mb-1 text-[#1c1b2e]">Copy formatted</h3>
                  <p className="text-sm text-[#3f3f50]">CreatorFlow adapts length and layout for each platform. Copy formatted text to publish—nothing extra gets saved.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Platforms / What you get */}
          <section id="tools" className="py-20 px-6 scroll-mt-24">
            <div className="max-w-5xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-4 text-[#1c1b2e]">One workspace. Every platform.</h2>
              <p className="text-[#3f3f50] mb-10 max-w-xl mx-auto">Save once on Create/Upload. Format for any major platform when you need it—without switching apps.</p>

              <div className="flex flex-wrap justify-center gap-2 mb-16">
                {['Instagram', 'TikTok', 'X / Twitter', 'LinkedIn', 'YouTube', 'Facebook', 'Threads', 'Pinterest', 'Bluesky', 'Reddit', 'Snapchat', 'Mastodon', 'Discord', 'Telegram', 'Tumblr', 'WordPress', 'Twitch'].map((p) => (
                  <span key={p} className="px-3 py-1.5 rounded-full bg-white border border-[#e4e4ef] text-[#312e81] text-sm shadow-sm">{p}</span>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="p-5 rounded-2xl bg-white border border-[#e4e4ef] shadow-sm">
                  <h3 className="font-semibold text-[#1c1b2e] mb-2">Create/Upload</h3>
                  <p className="text-sm text-[#3f3f50]">
                    Record or upload photos and video, or write words. Save Draft so you can come back.{' '}
                    <a href="/record-and-upload-content" className="text-[#3730a3] hover:text-[#312e81] underline">
                      Record and upload
                    </a>
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#e4e4ef] shadow-sm">
                  <h3 className="font-semibold text-[#1c1b2e] mb-2">Platform formatting</h3>
                  <p className="text-sm text-[#3f3f50]">Pick a platform, preview formatted copy, and copy it. Formatted output is not saved to your library.</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#e4e4ef] shadow-sm">
                  <h3 className="font-semibold text-[#1c1b2e] mb-2">AI Coach — account required</h3>
                  <p className="text-sm text-[#3f3f50]">Groq AI runs under AI Coach. Create a free account to use it — captions, drafts, and tips. Advanced AI on paid plans shortly.</p>
                </div>
              </div>

              <h3 className="text-2xl font-bold mt-16 mb-3 text-[#1c1b2e]">Tools in the app</h3>
              <p className="text-[#3f3f50] mb-8 max-w-xl mx-auto">
                You can see every paid tool. Use starts when you pay.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                {FEATURED_PAID_TOOLS.map((tool) => (
                  <a
                    key={tool.name}
                    href="/select-plan"
                    className="p-5 rounded-2xl bg-white border border-[#e4e4ef] shadow-sm hover:border-[#4338ca] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="font-semibold text-[#1c1b2e]">{tool.name}</h4>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#3730a3]">Paid</span>
                    </div>
                    <p className="text-sm text-[#3f3f50]">{tool.blurb}</p>
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* Pricing hidden until launch — see EarlyAccessBanner */}

          {/* Trust + FAQ */}
          <section className="py-16 px-6 bg-white">
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="text-center rounded-2xl border border-[#e4e4ef] bg-[#f6f7fb] p-5">
                  <h3 className="font-semibold text-[#1c1b2e] mb-1">Built for creators</h3>
                  <p className="text-sm text-[#3f3f50]">Independent creators, teams, and agencies managing content end-to-end.</p>
                </div>
                <div className="text-center rounded-2xl border border-[#e4e4ef] bg-[#f6f7fb] p-5">
                  <h3 className="font-semibold text-[#1c1b2e] mb-1">Free while we build</h3>
                  <p className="text-sm text-[#3f3f50]">Create an account to use Documents and AI Coach free (Groq under AI Coach). Advanced AI on paid plans shortly.</p>
                </div>
                <div className="text-center rounded-2xl border border-[#e4e4ef] bg-[#f6f7fb] p-5">
                  <h3 className="font-semibold text-[#1c1b2e] mb-1">Clear updates</h3>
                  <p className="text-sm text-[#3f3f50]">We document what is live, avoid hype, and keep plan details current.</p>
                </div>
              </div>

              <div className="border-t border-[#e4e4ef] pt-12">
                <h2 className="text-2xl font-bold text-center mb-8 text-[#1c1b2e]">Frequently asked questions</h2>
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(HOMEPAGE_FAQ_PAIRS)) }} />
                <dl className="space-y-5 text-[#3f3f50] text-sm max-w-2xl mx-auto">
                  {HOMEPAGE_FAQ_PAIRS.map((item) => (
                    <div key={item.question} className="rounded-2xl border border-[#e4e4ef] bg-[#f6f7fb] p-5">
                      <dt className="font-semibold text-[#1c1b2e]">{item.question}</dt>
                      <dd className="mt-1 text-[#3f3f50]">{item.answer}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="py-20 px-6">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-4 text-[#1c1b2e]">Ready to simplify your workflow?</h2>
              <p className="text-[#3f3f50] mb-8">Create a free account to use AI Coach (Groq under AI Coach). Format your content for every platform.</p>
              <a
                href="/signup"
                className="px-8 py-4 bg-[#3730a3] text-white rounded-xl font-semibold shadow-sm hover:bg-[#312e81] transition-all inline-flex items-center gap-2"
              >
                Create free account
                <Play className="w-5 h-5" />
              </a>
            </div>
          </section>
        </main>
      </div>
    </>
  )
}
