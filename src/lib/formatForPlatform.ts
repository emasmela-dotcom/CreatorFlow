/**
 * Format base content for a specific social platform.
 * Live preview only — never saved to the database.
 */
function cutAt(text: string, max: number): string {
  if (text.length <= max) return text
  return text.slice(0, Math.max(0, max - 3)) + '…'
}

export function formatForPlatform(
  platformId: string,
  baseContent: string,
  baseHashtags: string
): string {
  const content = baseContent.trim()
  const hashtags = baseHashtags.trim()

  switch (platformId) {
    case 'twitter': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 280) {
        out = out.slice(0, 277) + '…'
      }
      return out
    }
    case 'threads': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 500) {
        out = out.slice(0, 497) + '…'
      }
      return out
    }
    case 'instagram': {
      let out = content.replace(/\n{3,}/g, '\n\n')
      if (hashtags) {
        const tags = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .filter(Boolean)
        const dotSpacer = '.'.repeat(Math.min(5, 3 + (tags.length % 3)))
        out = `${out}\n\n${dotSpacer}\n\n${tags.join(' ')}`
      }
      return cutAt(out, 2200)
    }
    case 'linkedin': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      return cutAt(out, 3000)
    }
    case 'tiktok': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      return cutAt(out, 2200)
    }
    case 'youtube': {
      const lines = content.split('\n').filter((l) => l.trim())
      const title = (lines[0] || 'Video Title').slice(0, 100)
      const description = lines.slice(1).join('\n').trim() || content.trim()
      let out = `TITLE:\n${title}\n\nDESCRIPTION:\n${description}`
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out += `\n\nHASHTAGS:\n${tagLine}`
      }
      return cutAt(out, 5000)
    }
    case 'facebook': {
      let out = content.replace(/\n{3,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      return cutAt(out, 63206)
    }
    case 'pinterest': {
      let out = content.replace(/\n{2,}/g, ' ')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 500) {
        out = out.slice(0, 497) + '…'
      }
      return out
    }
    case 'snapchat': {
      let out = content.replace(/\n{2,}/g, ' ')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out} ${tagLine}`
      }
      if (out.length > 250) {
        out = out.slice(0, 247) + '…'
      }
      return out
    }
    case 'bluesky': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 300) {
        out = out.slice(0, 297) + '…'
      }
      return out
    }
    case 'mastodon': {
      let out = content.replace(/\n{2,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 500) {
        out = out.slice(0, 497) + '…'
      }
      return out
    }
    case 'telegram': {
      let out = content.replace(/\n{3,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 4096) {
        out = out.slice(0, 4093) + '…'
      }
      return out
    }
    case 'discord': {
      let out = content.replace(/\n{3,}/g, '\n\n')
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\n${tagLine}`
      }
      if (out.length > 2000) {
        out = out.slice(0, 1997) + '…'
      }
      return out
    }
    case 'reddit': {
      const lines = content.split('\n').filter((l) => l.trim())
      const title = (lines[0] || content).slice(0, 300)
      const body = lines.slice(1).join('\n').trim() || content.trim()
      return cutAt(`TITLE:\n${title}\n\nPOST:\n${body}`, 40000)
    }
    case 'tumblr': {
      const lines = content.split('\n').filter((l) => l.trim())
      const title = lines[0] || 'Post'
      const body = lines.slice(1).join('\n').trim() || content.trim()
      let out = `TITLE:\n${title}\n\nPOST:\n${body}`
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .join(' ')
        out = `${out}\n\nTAGS:\n${tagLine}`
      }
      return cutAt(out, 10000)
    }
    case 'wordpress': {
      const lines = content.split('\n').filter((l) => l.trim())
      const title = lines[0] || 'Post'
      const body = lines.slice(1).join('\n').trim() || content.trim()
      return cutAt(`TITLE:\n${title}\n\nPOST:\n${body}`, 50000)
    }
    case 'twitch': {
      const lines = content.split('\n').filter((l) => l.trim())
      const title = (lines[0] || content).replace(/\s+/g, ' ').trim().slice(0, 140)
      const note = (lines.slice(1).join(' ').trim() || '').slice(0, 300)
      let out = `TITLE:\n${title}`
      if (note) out += `\n\nNOTE:\n${note}`
      if (hashtags) {
        const tagLine = hashtags
          .split(/[\s,]+/)
          .map((t) => (t.startsWith('#') ? t : `#${t}`))
          .filter(Boolean)
          .slice(0, 10)
          .join(' ')
        if (tagLine) out += `\n\nTAGS:\n${tagLine}`
      }
      return out
    }
    default:
      return content
  }
}
