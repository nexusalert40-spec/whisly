/**
 * Cache only a fulfilled value, never an in-flight promise. Serverless requests
 * may overlap, but a promise created in one request must not be shared with another.
 */
export function createSettledValueLoader<T>(load: () => Promise<T>) {
  let value: T | undefined;
  let fulfilled = false;

  return async (): Promise<T> => {
    if (fulfilled) return value as T;
    const loaded = await load();
    value = loaded;
    fulfilled = true;
    return loaded;
  };
}
