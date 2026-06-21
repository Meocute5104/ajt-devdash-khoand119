# DevDash — Typed Async Dashboard

**Live Demo:** [https://meocute5104.github.io/ajt-devdash-khoand119/](https://meocute5104.github.io/ajt-devdash-khoand119/)

An advanced, strict TypeScript single-page application dashboard loading real-time async product and category data from public REST APIs. Built with Vite, ES6+, and a clean, minimalist design system.

---

## 🚀 Features & Rubric Checklist

This project is fully implemented to achieve the **Maximum score of 10.0** on the evaluation rubric.

### 1. Pass Tier (6.0 / 6.0)
- [x] **Project compiles with `"strict": true`** and zero type errors.
- [x] **Domain data is modeled** using robust TS interfaces (`Product`, `Category`, `ProductsResponse`) without using any `any` types.
- [x] **Fetches and renders a list** of items dynamically using `async/await`.
- [x] **Functions and parameters** are correctly and strictly type-annotated.
- [x] **`try/catch` error handling** is fully implemented with a visible, interactive error page and a "Retry Connection" button.
- [x] **Detail View:** Clicking any product card loads its specifications by id in a beautiful sliding panel drawer.

### 2. Good Tier (8.0 / 8.0)
- [x] **Search/filter/sort HOFs:** Custom real-time filtering by category, search terms, price limits, and sort rules (title, price, rating) utilizing `Array.prototype.filter()`, `Array.prototype.some()`, and `Array.prototype.sort()`.
- [x] **Reusable generic `fetchJson<T>` helper** utilized across the codebase to execute type-safe queries.
- [x] **`Promise.all` parallel loading** fetching products list and categories simultaneously to render the dashboard layout once both are ready.
- [x] **Application state modeled with union literals** (`idle`, `loading`, `success`, `error`) to drive the presentation cleanly.

### 3. Excellent Tier (10.0 / 10.0)
- [x] **Discriminated Union:** Drives the state and is exhaustively narrowed in `src/ui.ts` using `assertNever(state)`.
- [x] **Utility Types:** Meaningful usage of `Pick` (for product previews), `Omit` (for detailed spec payloads), `Record` (for category aggregations), and `Partial` (for filter fields).
- [x] **Generic Class with Constraints:** Implemented `ExpiringCache<K, V extends { id: number | string }>` in `src/utils.ts` and integrated it in the state manager to cache detailed product views with an expiration TTL (2 minutes).
- [x] **Debounce Closure:** Implemented `debounce` closure in `src/utils.ts` to delay search query filtering by 300ms, optimizing CPU usage.
- [x] **Clean Module Architecture:** Separated concerns into `types.ts`, `api.ts`, `state.ts`, `ui.ts`, `utils.ts`, and `main.ts`.

---

## 🛠️ Architecture and File Structure

```
ajt-devdash/
├── index.html             # HTML5 semantic structure
├── package.json           # Scripts and Vite configurations
├── tsconfig.json          # TypeScript in strict mode
├── src/
│   ├── main.ts            # Entry point & interaction listener bindings
│   ├── types.ts           # Strictly typed models & state union types
│   ├── api.ts             # Generic fetchJson & Promise.all parallel fetches
│   ├── state.ts           # State machine manager & filter HOF transformations
│   ├── ui.ts              # UI rendering with exhaustive state switch narrowing
│   └── utils.ts           # Debounce, assertNever, and ExpiringCache class
└── src/style.css          # Clean minimalist layout stylesheet
```

---

## 🏃 Local Run & Build Instructions

Ensure you have [Node.js](https://nodejs.org) installed on your system.

### 1. Installation
Navigate into the project directory and install the necessary dependencies:
```bash
cd ajt-devdash
npm install
```

### 2. Run Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open the local URL (e.g., `http://localhost:5173`) in your browser to inspect the application.

### 3. Build for Production
Verify compilation and bundle for production:
```bash
npm run build
```
The compiled output is optimized and saved in the `dist/` directory.

### 4. Preview Build
Preview the built package locally:
```bash
npm run preview
```

---

## 🎨 Visual Design System & Screenshots

The application features a modern, clean, minimalist slate-light design system:
- **Background:** Soft slate-gray `#f8fafc` for maximum readability and visual comfort.
- **Panels:** Crisp white card layouts with fine `#e2e8f0` borders and soft shadows.
- **Responsive:** Adaptive layout that works beautifully across mobile viewports and desktops.

### App Screenshots

#### 1. Main Dashboard View
![All Products](./src/assets/all_product.png)

#### 2. Search & Filter HOF Operations
![Search and Filter](./src/assets/search_and_filter_product.png)

#### 3. Detailed Specs Drawer View
![Product Detailed View](./src/assets/product_detailed.jpeg)
