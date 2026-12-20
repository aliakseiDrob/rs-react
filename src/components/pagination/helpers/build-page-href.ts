export function buildPageHref(pathname: string, search: string, targetPage: number) {
  const params = new URLSearchParams(search);
  params.set('page', String(targetPage));
  return `${pathname}?${params.toString()}`;
}
