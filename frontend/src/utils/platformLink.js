export const DEMO_PLATFORM_LINKS = [
  {
    key: 'kick',
    label: 'Kick VOD',
    sampleUrl: 'https://kick.com/vicecityracer/videos/gta-vi-midnight-heist',
  },
  {
    key: 'shorts',
    label: 'YouTube Stream',
    sampleUrl: 'https://www.youtube.com/watch?v=leonida-pursuit-4k',
  },
  {
    key: 'tiktok',
    label: 'TikTok Clip',
    sampleUrl: 'https://www.tiktok.com/@vicevault/video/748192041234',
  },
  {
    key: 'reels',
    label: 'Instagram Reel',
    sampleUrl: 'https://www.instagram.com/reel/Cx9ViceBeachReveal/',
  },
]

const PLATFORM_RULES = [
  {
    key: 'kick',
    label: 'Kick',
    defaultTarget: 'kick',
    hosts: ['kick.com', 'www.kick.com'],
  },
  {
    key: 'shorts',
    label: 'YouTube',
    defaultTarget: 'shorts',
    hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    defaultTarget: 'tiktok',
    hosts: ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com'],
  },
  {
    key: 'reels',
    label: 'Instagram',
    defaultTarget: 'reels',
    hosts: ['instagram.com', 'www.instagram.com'],
  },
]

export function detectPlatformFromUrl(rawInput = '') {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { valid: false, platformKey: null, platformLabel: null, error: '' }
  }

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(normalized)
    const hostname = parsed.hostname.toLowerCase()
    const match = PLATFORM_RULES.find((rule) =>
      rule.hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`)),
    )

    if (!match) {
      return {
        valid: false,
        platformKey: null,
        platformLabel: null,
        error: 'Enter a valid Kick, YouTube, TikTok, or Instagram URL.',
      }
    }

    return {
      valid: true,
      platformKey: match.key,
      platformLabel: match.label,
      defaultTarget: match.defaultTarget,
      normalizedUrl: parsed.toString(),
      error: '',
    }
  } catch {
    return {
      valid: false,
      platformKey: null,
      platformLabel: null,
      error: 'Enter a valid Kick, YouTube, TikTok, or Instagram URL.',
    }
  }
}
