export const SITE_URL = 'https://rodrigors.dev';

export function isIndexable(
  event: Parameters<typeof getRequestURL>[0]
): boolean {
  const config = useRuntimeConfig(event);
  return (
    String(config.allowIndexing) === 'true' &&
    process.env.VERCEL_ENV !== 'preview' &&
    getRequestURL(event).hostname === 'rodrigors.dev'
  );
}
