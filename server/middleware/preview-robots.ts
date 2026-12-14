export default defineEventHandler((event) => {
  if (!isIndexable(event))
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow');
});
