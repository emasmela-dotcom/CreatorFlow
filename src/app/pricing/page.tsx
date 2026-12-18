export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#f6f7fb] text-[#1c1b2e] px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-[#1c1b2e]">Pricing facts</h1>
        <p className="mt-3 text-[#3f3f50] leading-relaxed">
          Prices below were checked on December 15, 2026, on each company’s own price page.
        </p>

        <section className="mt-10 rounded-2xl border border-[#c7d2fe] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#312e81]">CreatorFlow365</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">
            Record/upload one piece. Change the format to any of the platforms CreatorFlow supports. That is repurposing.
          </p>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">
            Free while we build. You will not be charged until paid plans go live.
          </p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li>
              <strong>Starter, $9 a month.</strong> One person. Record/upload, save, and come back to change it. Change the format to any of the platforms CreatorFlow supports.
            </li>
            <li>
              <strong>Essential, $19 a month.</strong> Everything in Starter. Hashtags for each post. The best time to post each one. Each finished post stays saved.
            </li>
            <li>
              <strong>Creator, $49 a month.</strong> Everything in Essential. A calendar. Copy the finished post. What to make next. One payment covers 2 creators. Each person has their own account on the plan’s list. A third person cannot be added.
            </li>
            <li>
              <strong>Professional, $79 a month.</strong> Everything in Creator. One payment covers 5 creators. Each person has their own account on the plan’s list. They do not share a password, and they do not pay separately. A sixth person cannot be added.
            </li>
            <li>
              <strong>Business, $149 a month.</strong> Everything in Professional. One payment covers more than 5 creators. Each person has their own account on the plan’s list. They do not share a password, and they do not pay separately.
            </li>
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Buffer</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">Schedules posts. A channel is one social page.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Free, $0.</strong> Up to 3 channels. 10 scheduled posts per channel at a time.</li>
            <li><strong>Essentials, $6 a month per channel.</strong> Unlimited scheduled posts. One person. Three channels cost $18 a month.</li>
            <li><strong>Team, $12 a month per channel.</strong> Everything in Essentials, plus more than one person.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for a year lowers the per-channel price. After 10 channels, each added channel costs less.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Later</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">Schedules posts. A social set is one profile on each platform Later supports.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Starter, $25 a month.</strong> 1 person. 1 social set. Up to 30 posts per profile. 5 AI credits a month.</li>
            <li><strong>Growth, $50 a month.</strong> 2 people. 2 social sets. Up to 180 posts per profile. 50 AI credits a month.</li>
            <li><strong>Scale, $110 a month.</strong> 4 people. 6 social sets. Unlimited posts. 100 AI credits a month.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for the year is 25% less: $18.75, $37.50, and $82.50 a month.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Hootsuite</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">Schedules posts and runs social pages. Prices are per person.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Essentials, $99 a month.</strong> 1 person. Up to 5 social pages. Schedule posts. AI captions, images, and hashtags.</li>
            <li><strong>Standard, $149 a month per person.</strong> Up to 10 social pages, a shared inbox, and a content library.</li>
            <li><strong>Professional, $299 a month per person.</strong> Unlimited social pages.</li>
            <li><strong>Advanced, $499 a month per person.</strong> Team approvals and message routing.</li>
            <li><strong>Enterprise.</strong> You ask them for the price.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for the year lowers those to $69, $99, $199, and $399 a month per person.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Jasper</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">Writes with AI. It does not charge per word, and the price page does not list a word limit.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Pro, $69 a month for 1 person.</strong> On-brand writing, 2 brand voices, 5 knowledge files, and 3 audiences.</li>
            <li><strong>Business.</strong> You ask them for the price. More people, and extra AI tools that use credits.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for the year makes Pro $59 a month.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Copy.ai</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">Writes in a chat. It does not charge per word.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Chat, $29 a month.</strong> 5 people. Unlimited words in the chat.</li>
            <li><strong>Growth, $1,000 a month, billed yearly.</strong> 75 people. Unlimited chat words. 20,000 workflow credits a month.</li>
            <li><strong>Expansion, $2,000 a month, billed yearly.</strong> 150 people. 45,000 workflow credits a month.</li>
            <li><strong>Scale, $3,000 a month, billed yearly.</strong> 200 people. 75,000 workflow credits a month.</li>
            <li><strong>Enterprise.</strong> You ask them for the price.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for the year makes Chat $24 a month.</p>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e4e4ef] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#1c1b2e]">Rytr</h2>
          <p className="mt-3 text-[#1c1b2e] leading-relaxed">The price page does not mention words or a per-word charge.</p>
          <ul className="mt-4 space-y-3 text-[#1c1b2e]">
            <li><strong>Free, $0.</strong> 1 connected source, 25 relationships, 25 Engage actions a month, 3 person research runs, and a daily briefing.</li>
            <li><strong>Personal, $19 a month.</strong> 2 connected sources, 250 relationships, 250 Engage actions a month, and 10 person research runs.</li>
            <li><strong>Pro, $49 a month.</strong> All connected sources, 1,000 relationships, 2,000 Engage actions a month, and 50 person research runs.</li>
          </ul>
          <p className="mt-3 text-sm text-[#3f3f50]">Paying for the year saves 20%.</p>
        </section>
      </div>
    </main>
  )
}
