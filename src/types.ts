// TypeScript Interfaces and Types for DevDash

export interface Dimensions {
  width: number;
  height: number;
  depth: number;
}

export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface Meta {
  createdAt: string;
  updatedAt: string;
  barcode: string;
  qrCode: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  sku: string;
  weight: number;
  dimensions: Dimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: Review[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: Meta;
  images: string[];
  thumbnail: string;
}

export interface Category {
  slug: string;
  name: string;
  url: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

// ----------------------------------------------------
// Utility Types (Partial / Pick / Omit / Record)
// ----------------------------------------------------

// 1. Pick: Used to extract only the necessary summary properties for rendering in the grid cards
export type ProductSummary = Pick<
  Product,
  'id' | 'title' | 'description' | 'price' | 'discountPercentage' | 'rating' | 'thumbnail' | 'category' | 'stock'
>;

// 2. Omit: Used for the details modal/drawer where we omit the basic preview/identity info to focus on specs
export type ProductDetailPayload = Omit<Product, 'id' | 'thumbnail'>;

// 3. Record: Mapping category slug to count of items matches in currently fetched data
export type CategoryCounts = Record<string, number>;

// 4. Partial: Filter query arguments
export type FilterQuery = Partial<{
  search: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'title' | 'price' | 'rating';
  sortOrder: 'asc' | 'desc';
}>;

// ----------------------------------------------------
// Discriminated Union for App State
// ----------------------------------------------------
export type AppState =
  | { status: 'idle' }
  | { status: 'loading' }
  | {
      status: 'success';
      data: {
        products: Product[];
        categories: Category[];
      };
    }
  | { status: 'error'; message: string };
