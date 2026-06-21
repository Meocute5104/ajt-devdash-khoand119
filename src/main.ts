// Entry Point Bootstrap

import './style.css';
import { fetchDashboardData } from './api';
import { appState } from './state';
import { renderApp, showProductDetails, closeProductDetails } from './ui';
import { debounce } from './utils';

/**
 * Loads products and categories in parallel and boots the dashboard state
 */
async function loadDashboard(): Promise<void> {
  appState.setState({ status: 'loading' });
  try {
    const data = await fetchDashboardData();
    appState.setState({
      status: 'success',
      data: {
        products: data.products,
        categories: data.categories,
      },
    });
  } catch (error) {
    appState.setState({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown database syncing error.',
    });
  }
}

/**
 * Bind input elements and listeners
 */
function initializeListeners(): void {
  const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
  const sortSelect = document.getElementById('sort-select') as HTMLSelectElement | null;
  const sortOrderBtn = document.getElementById('sort-order-btn') as HTMLButtonElement | null;
  const sortOrderIcon = document.getElementById('sort-order-icon') as HTMLElement | null;
  const priceSlider = document.getElementById('price-slider') as HTMLInputElement | null;
  const priceLimitVal = document.getElementById('price-limit-val') as HTMLElement | null;
  const categoryList = document.getElementById('category-list') as HTMLElement | null;
  const mainContent = document.getElementById('main-content') as HTMLElement | null;
  const overlay = document.getElementById('detail-overlay') as HTMLElement | null;

  // 1. Debounced Search box listener (300ms delay)
  if (searchInput) {
    searchInput.addEventListener(
      'input',
      debounce((e: Event) => {
        const target = e.target as HTMLInputElement;
        appState.setFilters({ search: target.value });
      }, 300)
    );
  }

  // 2. Sort Selection change listener
  if (sortSelect) {
    sortSelect.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLSelectElement;
      appState.setFilters({
        sortBy: target.value as 'title' | 'price' | 'rating',
      });
    });
  }

  // 3. Sort Order Toggle listener
  if (sortOrderBtn) {
    sortOrderBtn.addEventListener('click', () => {
      const currentOrder = appState.filters.sortOrder;
      const newOrder = currentOrder === 'asc' ? 'desc' : 'asc';
      if (sortOrderIcon) {
        sortOrderIcon.textContent = newOrder === 'asc' ? '▲' : '▼';
      }
      appState.setFilters({ sortOrder: newOrder });
    });
  }

  // 4. Price slider range listener
  if (priceSlider) {
    priceSlider.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLInputElement;
      const value = parseFloat(target.value);
      if (priceLimitVal) {
        priceLimitVal.textContent = `$${value}`;
      }
      appState.setFilters({ maxPrice: value });
    });
  }

  // 5. Category Selection via Event Delegation
  if (categoryList) {
    categoryList.addEventListener('click', (e: Event) => {
      const btn = (e.target as HTMLElement).closest('.category-item-btn') as HTMLButtonElement | null;
      if (btn) {
        const cat = btn.dataset.category || 'all';
        appState.setFilters({ category: cat });
      }
    });
  }

  // 6. Product Detail Trigger via Event Delegation on Product Grid
  if (mainContent) {
    mainContent.addEventListener('click', (e: Event) => {
      const card = (e.target as HTMLElement).closest('.product-card') as HTMLElement | null;
      if (card) {
        const id = parseInt(card.dataset.id || '0', 10);
        if (id) {
          showProductDetails(id);
        }
      }
    });

    // Accessibility support: open on enter key
    mainContent.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const card = (e.target as HTMLElement).closest('.product-card') as HTMLElement | null;
        if (card) {
          const id = parseInt(card.dataset.id || '0', 10);
          if (id) {
            showProductDetails(id);
          }
        }
      }
    });
  }

  // 7. Close detail overlay listener
  if (overlay) {
    overlay.addEventListener('click', closeProductDetails);
  }

  // 8. Global reset buttons & retry connections delegation
  document.addEventListener('click', (e: Event) => {
    const target = e.target as HTMLElement;

    if (target.id === 'reset-all-filters-btn' || target.id === 'clear-filters-btn') {
      appState.resetFilters();

      // Clear input values in view
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'title';
      if (sortOrderIcon) sortOrderIcon.textContent = '▲';
      if (priceSlider) {
        priceSlider.value = '2000';
        if (priceLimitVal) priceLimitVal.textContent = '$2000';
      }
    }

    if (target.id === 'retry-connection-btn') {
      loadDashboard();
    }
  });
}

// Subscribe UI renderer to State Manager transitions
appState.subscribe(renderApp);

// Initialize interaction listeners
initializeListeners();

// Boot application
loadDashboard();
