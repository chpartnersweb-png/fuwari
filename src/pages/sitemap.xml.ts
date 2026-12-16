import type { APIRoute } from 'astro'
export const GET: APIRoute = ({site}) => {
  const url = import.meta.env.PUBLIC_SITE_URL || site?.href
  const entry = url ? '<url><loc>'+new URL('/',url).href+'</loc></url>' : ''
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entry+'</urlset>',{headers:{'Content-Type':'application/xml'}})
}
