import Link from 'next/link'

export default function SeoSiteFooter({ className = '' }: { className?: string }) {
  return (
    <footer className={`py-10 px-6 border-t border-optimist-800 text-center ${className}`}>
      <p className="text-sm text-gray-400">© {new Date().getFullYear()} CreatorFlow365</p>
      <nav
        className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2"
        aria-label="Footer"
      >
        <img
          src="/logo-c.png"
          alt="CreatorFlow365"
          width={20}
          height={20}
          loading="lazy"
          className="w-5 h-5 opacity-80"
        />
        <Link
          href="/record-and-upload-content"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Record and upload
        </Link>
        <span className="text-gray-600" aria-hidden="true">
          ·
        </span>
        <Link
          href="/setup-guide"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Setup guide
        </Link>
        <span className="text-gray-600" aria-hidden="true">
          ·
        </span>
        <Link
          href="/support"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Contact support
        </Link>
        <span className="text-gray-600" aria-hidden="true">
          ·
        </span>
        <Link
          href="/pricing"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Pricing
        </Link>
        <span className="text-gray-600" aria-hidden="true">
          ·
        </span>
        <a
          href="https://www.instagram.com/creatorflow365/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Instagram
        </a>
        <span className="text-gray-600" aria-hidden="true">
          ·
        </span>
        <a
          href="https://join.slack.com/t/creatorflow365/shared_invite/zt-4m8glbjfq-S0lJliBqvuu4iIxpp76LKA"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-optimist-300 hover:text-optimist-200 transition-colors"
        >
          Join Slack
        </a>
      </nav>
    </footer>
  )
}
