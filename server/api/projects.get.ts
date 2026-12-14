export default defineEventHandler(async (event) => {
  const catalog = await getProjectCatalog();
  setHeader(
    event,
    'Cache-Control',
    catalog.source === 'sanity'
      ? 'public, s-maxage=60, stale-while-revalidate=120'
      : 'no-store'
  );
  return catalog;
});
