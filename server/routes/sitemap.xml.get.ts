export default defineEventHandler(async (event) => {
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  const catalog = await getProjectCatalog();
  const paths = [
    '/',
    '/AboutMe',
    ...catalog.projects.map(
      (p) => '/Projects/' + encodeURIComponent(p.routeName)
    )
  ];
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (path) =>
          '<url><loc>https://rodrigors.dev' +
          path.replaceAll('&', '&amp;') +
          '</loc></url>'
      )
      .join('') +
    '</urlset>'
  );
});
