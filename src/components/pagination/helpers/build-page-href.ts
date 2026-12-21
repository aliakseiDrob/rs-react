export function buildPageHref(search: string, targetPage: number) {
  const params = new URLSearchParams(search);
  params.set('page', String(targetPage));
  return `/characters?${params.toString()}`;
}
