// Async Data Loading Layer

import type { Product, ProductsResponse, Category } from './types';

/**
 * Reusable generic API fetcher.
 * Handles HTTP status checking, parse validation, and catches promise rejections.
 */
export async function fetchJson<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP request failed: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Network failure: ${error.message}`);
    }
    throw new Error('An unknown network error occurred.');
  }
}

/**
 * Parallel API Fetching using Promise.all.
 * Loads all products and product categories simultaneously.
 */
export async function fetchDashboardData(): Promise<{
  products: Product[];
  categories: Category[];
}> {
  // Parallel retrieval of items list and options categories
  const [productsResp, categories] = await Promise.all([
    fetchJson<ProductsResponse>('https://dummyjson.com/products?limit=100'),
    fetchJson<Category[]>('https://dummyjson.com/products/categories'),
  ]);

  return {
    products: productsResp.products,
    categories,
  };
}

/**
 * Fetches single item detail view by identifier.
 */
export async function fetchProductDetail(id: number): Promise<Product> {
  return fetchJson<Product>(`https://dummyjson.com/products/${id}`);
}
