/** Keep stored image paths portable between local development and Pages. */
export function assetUrl(src: string) {
  return src.startsWith("/images/")
    ? `${import.meta.env.BASE_URL}${src.slice(1)}`
    : src;
}
