// Advanced Utility Functions for DevDash

/**
 * Exhaustive type assertion helper for discriminated unions.
 * Ensures compile-time check covers all union variants.
 */
export function assertNever(x: never): never {
  throw new Error(`Unhandled case or unexpected object: ${JSON.stringify(x)}`);
}

/**
 * Standard debounce closure for search inputs.
 * Delays invocation of fn until delay ms have elapsed.
 */
export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

/**
 * Async memoization closure for caching Promise results (e.g. details fetch operations)
 */
export function memoizeAsync<A, R>(fn: (arg: A) => Promise<R>): (arg: A) => Promise<R> {
  const cache = new Map<A, R>();

  return async (arg: A): Promise<R> => {
    if (cache.has(arg)) {
      return cache.get(arg)!;
    }
    const result = await fn(arg);
    cache.set(arg, result);
    return result;
  };
}

/**
 * Generic Cache Class with constraints
 * Restricts cached items (V) to objects containing an id property.
 */
export class ExpiringCache<K, V extends { id: number | string }> {
  private cache = new Map<K, { value: V; timestamp: number }>();
  private ttlMs: number;

  constructor(ttlMs: number = 60000) {
    this.ttlMs = ttlMs;
  }

  set(key: K, value: V): void {
    this.cache.set(key, { value, timestamp: Date.now() });
  }

  get(key: K): V | null {
    const item = this.cache.get(key);
    if (!item) return null;

    const isExpired = Date.now() - item.timestamp > this.ttlMs;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  has(key: K): boolean {
    return this.get(key) !== null;
  }

  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }
}
