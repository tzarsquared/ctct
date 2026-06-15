export function socialUrl(site, handle) {
  switch (site) {
    case 'Instagram': return `https://instagram.com/${handle}`
    case 'Facebook':  return `https://facebook.com/${handle}`
    case 'TikTok':    return `https://tiktok.com/@${handle}`
    default: return '#'
  }
}