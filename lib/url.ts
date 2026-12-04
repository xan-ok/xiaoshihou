export type QueryRecord = Record<string, string | undefined>;

export function buildHref(
  basePath: string,
  query: QueryRecord,
  changes: QueryRecord = {},
) {
  const params = new URLSearchParams();
  const merged = { ...query, ...changes };

  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}
