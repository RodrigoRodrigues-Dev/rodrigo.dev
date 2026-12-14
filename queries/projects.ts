// The only CMS projection. Keep the original DTO plus identity/order fields.
export const PROJECTS_QUERY = `*[_type == "project"] | order(sortOrder asc, title asc){
  id, title, routeName, sortOrder, year, category, description,
  "highlights": coalesce(highlights[]{title, description}, []),
  imageUrl, imagePageUrl, imagePageWidth, imagePageHeight, logoUrl, vercelUrl, githubUrl,
  "technologies": coalesce(technologies[]{name, icon}, []),
  "link": coalesce(link, vercelUrl)
}`;
