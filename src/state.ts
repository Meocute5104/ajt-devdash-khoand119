// Centralized Application State Manager

import type { AppState, FilterQuery, Product, CategoryCounts } from './types';
import { ExpiringCache } from './utils';

class StateManager {
  private _state: AppState = { status: 'idle' };

  // Track active filters and sort orders
  private _filters: Required<FilterQuery> = {
    search: '',
    category: 'all',
    minPrice: 0,
    maxPrice: 2000, // Maximum price expected in dummyjson products
    sortBy: 'title',
    sortOrder: 'asc',
  };

  // Reusable generic ExpiringCache class with a constraint
  // Caches detailed product views for 2 minutes (120000ms) to prevent redundant fetches
  private _detailCache = new ExpiringCache<number, Product>(120000);

  private _listeners: (() => void)[] = [];

  get state(): AppState {
    return this._state;
  }

  get filters(): Required<FilterQuery> {
    return this._filters;
  }

  get cache(): ExpiringCache<number, Product> {
    return this._detailCache;
  }

  /**
   * Sets app state and triggers redraw subscriptions
   */
  setState(newState: AppState): void {
    this._state = newState;
    this.notify();
  }

  /**
   * Merges incoming filters and notifies listeners
   */
  setFilters(newFilters: FilterQuery): void {
    this._filters = { ...this._filters, ...newFilters };
    this.notify();
  }

  /**
   * Resets filtering parameters to defaults
   */
  resetFilters(): void {
    this._filters = {
      search: '',
      category: 'all',
      minPrice: 0,
      maxPrice: 2000,
      sortBy: 'title',
      sortOrder: 'asc',
    };
    this.notify();
  }

  /**
   * Subscribe helper to trigger UI updates when state shifts
   */
  subscribe(listener: () => void): () => void {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    for (const listener of this._listeners) {
      listener();
    }
  }

  /**
   * Retrieves products array after applying search key, selected category,
   * price ranges, and sorting preferences using Higher-Order Functions (HOFs).
   */
  getTransformedProducts(): Product[] {
    if (this._state.status !== 'success') return [];

    let list = [...this._state.data.products];

    // 1. Search Query HOF
    if (this._filters.search.trim()) {
      const query = this._filters.search.toLowerCase().trim();
      list = list.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // 2. Category Filter HOF
    if (this._filters.category !== 'all') {
      list = list.filter((product) => product.category === this._filters.category);
    }

    // 3. Price Filter HOF
    list = list.filter(
      (product) =>
        product.price >= this._filters.minPrice && product.price <= this._filters.maxPrice
    );

    // 4. Sort Transformation
    const { sortBy, sortOrder } = this._filters;
    list.sort((a, b) => {
      const valA = a[sortBy];
      const valB = b[sortBy];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
      return 0;
    });

    return list;
  }

  /**
   * Computes category counts using HOF mapping.
   * Leverages Record<string, number> utility type.
   */
  getCategoryCounts(): CategoryCounts {
    if (this._state.status !== 'success') return {};

    return this._state.data.products.reduce<CategoryCounts>((acc, product) => {
      const cat = product.category;
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
  }
}

export const appState = new StateManager();
