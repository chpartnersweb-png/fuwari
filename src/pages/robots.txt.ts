import type { APIRoute } from 'astro'
export const GET: APIRoute = ({site}) => {
  const url = import.meta.env.PUBLIC_SITE_URL || site?.href
  return new Response('User-agent: *\nAllow: /\n' + (url ? 'Sitemap: '+new URL('/sitemap.xml',url)+'\n' : ''))
}
