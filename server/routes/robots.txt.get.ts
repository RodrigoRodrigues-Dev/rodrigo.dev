export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return isIndexable(event)
    ? 'User-agent: *\nAllow: /\nSitemap: https://rodrigors.dev/sitemap.xml\n'
    : 'User-agent: *\nAllow: /\n';
});
