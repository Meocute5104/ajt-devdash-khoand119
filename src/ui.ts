// UI Rendering Logic & Event Binding

import { appState } from './state';
import { fetchProductDetail } from './api';
import { assertNever } from './utils';
import type { Product, Category } from './types';

/**
 * Main application renderer.
 * Exhaustively narrows the appState status (idle, loading, success, error) to drive the layout.
 */
export function renderApp(): void {
  const state = appState.state;
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  switch (state.status) {
    case 'idle':
      if (statusDot) statusDot.className = 'status-dot';
      if (statusText) statusText.textContent = 'Idle';
      renderIdle();
      break;

    case 'loading':
      if (statusDot) statusDot.className = 'status-dot loading';
      if (statusText) statusText.textContent = 'Syncing...';
      renderLoading();
      break;

    case 'success':
      if (statusDot) statusDot.className = 'status-dot';
      if (statusText) statusText.textContent = 'Online';
      renderSuccess(state.data.products, state.data.categories);
      break;

    case 'error':
      if (statusDot) statusDot.className = 'status-dot error';
      if (statusText) statusText.textContent = 'Offline';
      renderError(state.message);
      break;

    default:
      // Exhaustive compile-time check using assertNever
      return assertNever(state);
  }
}

/**
 * Render empty idle screen.
 */
function renderIdle(): void {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  mainContent.innerHTML = `
    <div class="no-results-panel glass-panel">
      <div class="no-results-icon">🚀</div>
      <h2 class="no-results-title">Welcome to DevDash</h2>
      <p class="no-results-text">Initializing the dashboard and loading the database...</p>
    </div>
  `;
}

/**
 * Render skeletons while loading.
 */
function renderLoading(): void {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  let skeletons = '<div class="products-grid">';
  for (let i = 0; i < 8; i++) {
    skeletons += `
      <div class="skeleton-card glass-panel">
        <div class="skeleton-shimmer"></div>
        <div class="skeleton-box skeleton-image"></div>
        <div class="skeleton-box skeleton-text-title"></div>
        <div class="skeleton-box skeleton-text-desc"></div>
        <div class="skeleton-box skeleton-text-desc-short"></div>
      </div>
    `;
  }
  skeletons += '</div>';

  mainContent.innerHTML = skeletons;
}

/**
 * Render success state: categories list sidebar and grid products layout.
 */
function renderSuccess(allProducts: Product[], categories: Category[]): void {
  // 1. Render Categories Filter
  const categoryList = document.getElementById('category-list');
  if (categoryList) {
    const counts = appState.getCategoryCounts();
    const activeCat = appState.filters.category;
    const totalCount = allProducts.length;

    let catHtml = `
      <button class="category-item-btn ${activeCat === 'all' ? 'active' : ''}" data-category="all">
        <span>All Categories</span>
        <span class="category-count-badge">${totalCount}</span>
      </button>
    `;

    categories.forEach((cat) => {
      const count = counts[cat.slug] || 0;
      catHtml += `
        <button class="category-item-btn ${activeCat === cat.slug ? 'active' : ''}" data-category="${cat.slug}">
          <span>${cat.name}</span>
          <span class="category-count-badge">${count}</span>
        </button>
      `;
    });

    categoryList.innerHTML = catHtml;
  }

  // 2. Render Products Grid
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  const products = appState.getTransformedProducts();

  if (products.length === 0) {
    mainContent.innerHTML = `
      <div class="no-results-panel glass-panel">
        <div class="no-results-icon">🔍</div>
        <h2 class="no-results-title">No products found</h2>
        <p class="no-results-text">No items match your active filters or price limit.</p>
        <button class="btn-action" id="reset-all-filters-btn">Reset All Filters</button>
      </div>
    `;
    return;
  }

  let grid = '<div class="products-grid">';
  products.forEach((p) => {
    const discount = Math.round(p.discountPercentage);
    grid += `
      <article class="product-card glass-panel" data-id="${p.id}" tabindex="0" aria-label="${p.title}, price $${p.price}">
        <div class="card-image-wrapper">
          <img src="${p.thumbnail}" alt="${p.title}" class="card-image" loading="lazy" />
          <span class="card-badge">${p.category}</span>
          ${discount > 0 ? `<span class="card-discount">-${discount}%</span>` : ''}
        </div>
        <div class="card-content">
          <h3 class="card-title" title="${p.title}">${p.title}</h3>
          <p class="card-description" title="${p.description}">${p.description}</p>
          <div class="card-footer">
            <div class="card-price-container">
              <span class="card-price">$${p.price.toFixed(2)}</span>
            </div>
            <div class="card-rating-container">
              <span class="rating-star">★</span>
              <span>${p.rating.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  });
  grid += '</div>';

  mainContent.innerHTML = grid;
}

/**
 * Render error state panel with retry option.
 */
function renderError(message: string): void {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  mainContent.innerHTML = `
    <div class="no-results-panel glass-panel error-panel">
      <div class="no-results-icon">⚠️</div>
      <h2 class="error-title">Database Sync Failed</h2>
      <p class="error-msg">${message}</p>
      <button class="btn-action" id="retry-connection-btn">Retry Connection</button>
    </div>
  `;
}

/**
 * Slide out drawer details view.
 * Utilizes caching to render details instantly if loaded within 2 minutes.
 */
export async function showProductDetails(id: number): Promise<void> {
  const overlay = document.getElementById('detail-overlay');
  const drawer = document.getElementById('detail-drawer');

  if (!overlay || !drawer) return;

  // Open drawer and show a skeleton shimmer
  overlay.classList.add('active');
  drawer.classList.add('active');
  document.body.style.overflow = 'hidden'; // Prevent page scrolls

  drawer.innerHTML = `
    <div class="drawer-header">
      <h2 class="drawer-title">Syncing Specs...</h2>
      <button class="drawer-close-btn" id="drawer-close-btn" aria-label="Close details">×</button>
    </div>
    <div class="drawer-content">
      <div class="skeleton-card" style="height: 450px;">
        <div class="skeleton-shimmer"></div>
        <div class="skeleton-box skeleton-image" style="height: 180px;"></div>
        <div class="skeleton-box skeleton-text-title" style="margin-top: 20px;"></div>
        <div class="skeleton-box skeleton-text-desc"></div>
        <div class="skeleton-box skeleton-text-desc"></div>
        <div class="skeleton-box skeleton-text-desc-short"></div>
      </div>
    </div>
  `;

  // Bind close buttons immediately on header skeleton
  drawer.querySelector('#drawer-close-btn')?.addEventListener('click', closeProductDetails);

  try {
    // 1. Check strict cache
    let product: Product | null = appState.cache.get(id);

    if (!product) {
      // 2. Fetch if expired or missing
      product = await fetchProductDetail(id);
      appState.cache.set(id, product);
    }

    renderDrawerDetails(drawer, product);
  } catch (error) {
    drawer.innerHTML = `
      <div class="drawer-header">
        <h2 class="drawer-title">Error</h2>
        <button class="drawer-close-btn" id="drawer-close-btn" aria-label="Close details">×</button>
      </div>
      <div class="drawer-content">
        <div class="no-results-panel error-panel" style="padding: 30px 10px;">
          <div class="no-results-icon">⚠️</div>
          <h2 class="error-title">Failed to load detail specs</h2>
          <p class="error-msg">${error instanceof Error ? error.message : 'Unknown detail sync error.'}</p>
        </div>
      </div>
    `;
    drawer.querySelector('#drawer-close-btn')?.addEventListener('click', closeProductDetails);
  }
}

/**
 * Populate detailed fields inside drawer modal
 */
function renderDrawerDetails(drawer: HTMLElement, product: Product): void {
  const discount = Math.round(product.discountPercentage);

  drawer.innerHTML = `
    <div class="drawer-header">
      <h2 class="drawer-title">${product.title}</h2>
      <button class="drawer-close-btn" id="drawer-close-btn" aria-label="Close details">×</button>
    </div>
    <div class="drawer-content">
      <div class="detail-hero-section">
        <img class="detail-image" src="${product.images[0] || product.thumbnail}" alt="${product.title}" />
        <div class="detail-badge-row">
          <span class="detail-badge category">${product.category}</span>
          <span class="detail-badge stock ${product.stock < 10 ? 'low' : ''}">
            ${product.stock < 10 ? `Only ${product.stock} items left!` : `In stock (${product.stock})`}
          </span>
        </div>
      </div>

      <div class="detail-info-block">
        <span class="detail-section-label">Price & Valuation</span>
        <div style="display: flex; align-items: baseline; gap: 10px; margin-top: 4px;">
          <span class="card-price" style="font-size: 28px;">$${product.price.toFixed(2)}</span>
          ${discount > 0 ? `<span style="color: var(--error); font-size: 13px; font-weight: 700;">-${discount}% OFF</span>` : ''}
        </div>
      </div>

      <div class="detail-info-block">
        <span class="detail-section-label">Product description</span>
        <p class="detail-desc" style="margin-top: 4px;">${product.description}</p>
      </div>

      <div class="detail-info-block">
        <span class="detail-section-label">Specifications</span>
        <div class="detail-grid-specs" style="margin-top: 6px;">
          <div class="spec-item">
            <span class="detail-section-label">SKU Identifier</span>
            <div class="spec-val">${product.sku}</div>
          </div>
          <div class="spec-item">
            <span class="detail-section-label">Warranty period</span>
            <div class="spec-val">${product.warrantyInformation}</div>
          </div>
          <div class="spec-item">
            <span class="detail-section-label">Shipping Terms</span>
            <div class="spec-val">${product.shippingInformation}</div>
          </div>
          <div class="spec-item">
            <span class="detail-section-label">Product Dimensions</span>
            <div class="spec-val">
              ${product.dimensions.width}W x ${product.dimensions.height}H x ${product.dimensions.depth}D cm
            </div>
          </div>
        </div>
      </div>

      <div class="detail-info-block">
        <span class="detail-section-label">Customer Reviews (${product.reviews.length})</span>
        <div class="reviews-list" style="margin-top: 8px;">
          ${
            product.reviews.length > 0
              ? product.reviews
                  .map(
                    (rev) => `
                <div class="review-card">
                  <div class="review-meta">
                    <span class="reviewer-name">${rev.reviewerName}</span>
                    <span style="color: var(--warning); font-size: 13px;">
                      ${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}
                    </span>
                  </div>
                  <p class="review-comment">"${rev.comment}"</p>
                  <div class="review-date" style="text-align: right; font-size: 10px; color: var(--text-muted);">
                    ${new Date(rev.date).toLocaleDateString()}
                  </div>
                </div>
              `
                  )
                  .join('')
              : '<p class="detail-desc" style="font-style: italic;">No buyer reviews found.</p>'
          }
        </div>
      </div>
    </div>
  `;

  // Bind close event handler
  drawer.querySelector('#drawer-close-btn')?.addEventListener('click', closeProductDetails);
}

/**
 * Close sliding details panel
 */
export function closeProductDetails(): void {
  const overlay = document.getElementById('detail-overlay');
  const drawer = document.getElementById('detail-drawer');

  overlay?.classList.remove('active');
  drawer?.classList.remove('active');
  document.body.style.overflow = ''; // Restore scroll
}
