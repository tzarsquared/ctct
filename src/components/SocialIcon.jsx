const ICONS = {
  Instagram: (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
      <path d="M12 2.2c3.2 0 3.6 0 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.25.07 1.65.07 4.85s0 3.6-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.25.06-1.65.07-4.85.07s-3.6 0-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.25-.07-1.65-.07-4.85s0-3.6.07-4.85c.15-3.23 1.67-4.77 4.92-4.92 1.25-.06 1.65-.07 4.85-.07zm0 3.45a6.35 6.35 0 1 0 0 12.7 6.35 6.35 0 0 0 0-12.7zm0 10.48a4.13 4.13 0 1 1 0-8.26 4.13 4.13 0 0 1 0 8.26zm6.4-10.7a1.48 1.48 0 1 1-2.96 0 1.48 1.48 0 0 1 2.96 0z"/>
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/>
    </svg>
  ),
  TikTok: (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
      <path d="M16.6 5.82a4.28 4.28 0 0 1-3.16-1.41V14.7a4.8 4.8 0 1 1-4.8-4.8c.27 0 .53.02.79.06v2.43a2.4 2.4 0 1 0 1.62 2.27V2h2.4a4.28 4.28 0 0 0 3.15 4.13v2.4a6.65 6.65 0 0 1-3.16-.8v.09a6.74 6.74 0 0 1 0 .01v-2.01z"/>
    </svg>
  ),
}

export default function SocialIcon({ site, handle }) {
  const icon = ICONS[site]
  if (!icon) return null

  return (
    <a href={socialUrl(site, handle)} target="_blank" rel="noreferrer" style={styles.iconLink} aria-label={site}>
      {icon}
    </a>
  )
}

export function socialUrl(site, handle) {
  switch (site) {
    case 'Instagram': return `https://instagram.com/${handle}`
    case 'Facebook':  return `https://facebook.com/${handle}`
    case 'TikTok':    return `https://tiktok.com/@${handle}`
    default: return '#'
  }
}

const styles = {
  iconLink: {
    color: 'var(--plum)',
    display: 'inline-flex',
  },
}