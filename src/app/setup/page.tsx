import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Setup | CreatorFlow365',
  robots: { index: false },
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-gray-700 bg-gray-800 p-5 space-y-3">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      {children}
    </section>
  )
}

const list = 'list-disc pl-5 space-y-2 text-gray-200'

export default function SetupPage() {
  return (
    <main className="min-h-screen bg-gray-900 px-4 py-8 text-white">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/dashboard" className="text-optimist-400 hover:underline">
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold">Setup</h1>

        <Card title="1. Connect your apps">
          <p className="text-gray-200">
            Go to Dashboard → Connections. Connect each app you want to post to.
          </p>
          <p className="text-gray-200">
            If you skip an app, posting will say the platform is not connected.
          </p>
        </Card>

        <Card title="2. Post your words directly">
          <p className="text-gray-200">Use Create/Upload, or Tools → Cross-Platform Sync.</p>
          <ul className={list}>
            <li>Facebook (you need a Facebook Page)</li>
            <li>Twitter/X</li>
            <li>LinkedIn</li>
            <li>Bluesky</li>
            <li>Mastodon</li>
            <li>Discord</li>
            <li>Telegram</li>
            <li>Tumblr</li>
            <li>WordPress</li>
          </ul>
          <p className="text-gray-200">These send text only. Add any photo or video in the app itself.</p>
        </Card>

        <Card title="3. Post with a photo or video">
          <p className="text-gray-200">
            Use Create/Upload and add your file. Cross-Platform Sync cannot send files.
          </p>
          <ul className={list}>
            <li>YouTube (add a video)</li>
            <li>Snapchat (add a photo or video)</li>
          </ul>
        </Card>

        <Card title="4. Extra steps for some apps">
          <ul className={list}>
            <li>
              <strong>Bluesky:</strong> in Bluesky, create an app password. Then connect with your handle
              and that app password.
            </li>
            <li>
              <strong>Telegram:</strong> add the CreatorFlow365 bot to your channel or group as an admin.
              Then save the chat ID under Connections. Ask Support if you need the bot’s name.
            </li>
            <li>
              <strong>Discord:</strong> posts currently go to one channel set by CreatorFlow365. You cannot
              choose your own channel yet.
            </li>
          </ul>
        </Card>

        <Card title="5. Copy and paste only">
          <p className="text-gray-200">Write in CreatorFlow365, copy your post, and paste it into the app.</p>
          <ul className={list}>
            <li>Threads and Reddit, because of their restrictions</li>
            <li>Instagram, TikTok and Pinterest (direct posting is not ready yet)</li>
            <li>Twitch (you can connect it, but it cannot post)</li>
          </ul>
        </Card>

        <p className="text-gray-300">
          Something not working?{' '}
          <Link href="/support" className="text-optimist-400 hover:underline">
            Contact Support
          </Link>
          .
        </p>
      </div>
    </main>
  )
}
