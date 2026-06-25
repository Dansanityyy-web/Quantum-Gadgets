// ============================================
// QUANTUM GADGETS - MAIN APPLICATION
// Home page functionality and global features
// ============================================

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Quantum Gadgets initialized');
  
  // Initialize all modules
  initDarkMode();
  initProductGrid();
  initSearchAndFilters();
  initWishlist();
  updateCartBadge();
  syncAuthLink();
});

// ============================================
// DARK MODE
// ============================================

function initDarkMode() {
  const toggle = document.getElementById('darkToggle');
  if (!toggle) return;
  
  // Check saved preference
  const savedTheme = localStorage.getItem('quantumTheme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    toggle.innerHTML = '<i class="fas fa-sun"></i>';
  }
  
  toggle.addEventListener('click', function() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('quantumTheme', 'light');
      this.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('quantumTheme', 'dark');
      this.innerHTML = '<i class="fas fa-sun"></i>';
    }
  });
}

// ============================================
// PRODUCT GRID
// ============================================

let currentProducts = [];
let currentCategory = 'all';
let currentSort = 'default';
let currentSearch = '';

function initProductGrid() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  
  // Load products
  currentProducts = getProducts();
  renderProducts(currentProducts);
}

function renderProducts(products) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  
  if (!products || products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fas fa-box-open"></i>
        <p>No products found.</p>
      </div>
    `;
    return;
  }
  
  let html = '';
  const wishlist = getWishlist();
  
  products.forEach(product => {
    const isInWishlist = wishlist.some(id => id === product.id);
    const inCart = isInCart(product.id);
    const cartQty = getCartQuantity(product.id);
    
    html += `
      <div class="product-card" data-id="${product.id}">
        <img src="${product.image || 'assets/images/placeholder.jpg'}" 
             alt="${product.name}" 
             class="product-image"
             onerror="this.src='assets/images/placeholder.jpg'">
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-price">₱${product.price.toLocaleString()}</div>
          <div class="product-rating">
            <i class="fas fa-star"></i> ${product.rating} 
            <span style="color: var(--text-light); font-size: 0.8rem; margin-left: 0.5rem;">
              (${product.stock} in stock)
            </span>
          </div>
          <div class="product-actions">
            <button class="btn-add-cart" data-id="${product.id}" 
                    ${product.stock <= 0 ? 'disabled' : ''}>
              <i class="fas fa-cart-plus"></i> 
              ${inCart ? `+${cartQty}` : 'Add'}
            </button>
            <button class="btn-wishlist ${isInWishlist ? 'active' : ''}" 
                    data-id="${product.id}">
              <i class="fas fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });
  
  grid.innerHTML = html;
  
  // Attach event listeners
  grid.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = parseInt(this.dataset.id);
      const product = getProductById(id);
      if (!product || product.stock <= 0) {
        showToast('Product out of stock!', 'error');
        return;
      }
      const result = addToCart(id, 1);
      if (result.success) {
        showToast(result.message, 'success');
        renderProducts(getFilteredAndSortedProducts());
        updateCartBadge();
      } else {
        showToast(result.message, 'error');
      }
    });
  });
  
  grid.querySelectorAll('.btn-wishlist').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = parseInt(this.dataset.id);
      toggleWishlist(id);
      renderProducts(getFilteredAndSortedProducts());
    });
  });
}

// ============================================
// FILTERS & SEARCH
// ============================================

function initSearchAndFilters() {
  // Category filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      currentCategory = this.dataset.category;
      applyFilters();
    });
  });
  
  // Sort
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', function() {
      currentSort = this.value;
      applyFilters();
    });
  }
  
  // Search
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      currentSearch = this.value.trim();
      applyFilters();
    });
    
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        currentSearch = this.value.trim();
        applyFilters();
      }
    });
  }
  
  if (searchBtn) {
    searchBtn.addEventListener('click', function() {
      const input = document.getElementById('searchInput');
      if (input) {
        currentSearch = input.value.trim();
        applyFilters();
      }
    });
  }
}

function getFilteredAndSortedProducts() {
  let products = getProducts();
  
  // Filter by category
  if (currentCategory !== 'all') {
    products = products.filter(p => p.category === currentCategory);
  }
  
  // Filter by search
  if (currentSearch) {
    const search = currentSearch.toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(search) || 
      p.description.toLowerCase().includes(search)
    );
  }
  
  // Sort
  products = sortProducts(products, currentSort);
  
  return products;
}

function applyFilters() {
  const filtered = getFilteredAndSortedProducts();
  renderProducts(filtered);
}

// ============================================
// WISHLIST
// ============================================

const WISHLIST_KEY = 'quantumWishlist';

function getWishlist() {
  const stored = localStorage.getItem(WISHLIST_KEY);
  if (stored) {
    try {
      const wishlist = JSON.parse(stored);
      if (Array.isArray(wishlist)) {
        return wishlist;
      }
    } catch (e) {
      console.warn('Error parsing wishlist');
    }
  }
  return [];
}

function saveWishlist(wishlist) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
}

function toggleWishlist(productId) {
  let wishlist = getWishlist();
  const index = wishlist.indexOf(productId);
  
  if (index !== -1) {
    wishlist.splice(index, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    wishlist.push(productId);
    showToast('Added to wishlist ❤️', 'success');
  }
  
  saveWishlist(wishlist);
  renderWishlist();
}

function renderWishlist() {
  const container = document.getElementById('wishlistContainer');
  if (!container) return;
  
  const wishlist = getWishlist();
  if (wishlist.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-light);">
        <i class="fas fa-heart" style="font-size: 2rem; opacity: 0.3;"></i>
        <p>Your wishlist is empty. Start adding your favorite gadgets!</p>
      </div>
    `;
    return;
  }
  
  let html = '';
  wishlist.forEach(id => {
    const product = getProductById(id);
    if (!product) return;
    
    html += `
      <div class="product-card" data-id="${product.id}">
        <img src="${product.image || 'assets/images/placeholder.jpg'}" 
             alt="${product.name}" 
             class="product-image"
             onerror="this.src='assets/images/placeholder.jpg'">
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-price">₱${product.price.toLocaleString()}</div>
          <div class="product-actions">
            <button class="btn-add-cart" data-id="${product.id}" 
                    ${product.stock <= 0 ? 'disabled' : ''}>
              <i class="fas fa-cart-plus"></i> Add
            </button>
            <button class="btn-wishlist active" data-id="${product.id}">
              <i class="fas fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
  
  // Attach event listeners for wishlist items
  container.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = parseInt(this.dataset.id);
      const product = getProductById(id);
      if (!product || product.stock <= 0) {
        showToast('Product out of stock!', 'error');
        return;
      }
      const result = addToCart(id, 1);
      if (result.success) {
        showToast(result.message, 'success');
        renderProducts(getFilteredAndSortedProducts());
        updateCartBadge();
      } else {
        showToast(result.message, 'error');
      }
    });
  });
  
  container.querySelectorAll('.btn-wishlist').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = parseInt(this.dataset.id);
      toggleWishlist(id);
      renderProducts(getFilteredAndSortedProducts());
    });
  });
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message, type = 'info') {
  // Remove existing toast
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  
  const colors = {
    success: 'var(--success)',
    error: 'var(--danger)',
    info: 'var(--primary)'
  };
  
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    info: 'fa-info-circle'
  };
  
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: var(--surface);
    color: var(--text);
    padding: 1rem 1.5rem;
    border-radius: var(--radius);
    border-left: 4px solid ${colors[type] || colors.info};
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    max-width: 400px;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    animation: slideUp 0.3s ease;
    font-weight: 500;
  `;
  
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.info}" style="color: ${colors[type] || colors.info}; font-size: 1.2rem;"></i>
    <span>${message}</span>
    <button style="background: none; border: none; color: var(--text-light); font-size: 1.2rem; cursor: pointer; padding: 0 0 0 0.5rem;">×</button>
  `;
  
  document.body.appendChild(toast);
  
  // Close button
  toast.querySelector('button').addEventListener('click', function() {
    toast.remove();
  });
  
  // Auto close after 3.5s
  setTimeout(() => {
    if (toast.parentNode) toast.remove();
  }, 3500);
}

// Add animation styles
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes slideUp {
    from {
      transform: translateY(30px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(styleSheet);

// ============================================
// FEATURED PRODUCTS (Hero section enhancement)
// ============================================

function getFeaturedProducts(limit = 4) {
  const products = getProducts();
  // Sort by rating and get top products
  return products
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

// ============================================
// EXPOSE FUNCTIONS GLOBALLY
// ============================================

// Make key functions available globally for other pages
window.getProducts = getProducts;
window.getProductById = getProductById;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartQuantity = updateCartQuantity;
window.getCart = getCart;
window.getCartItemCount = getCartItemCount;
window.updateCartBadge = updateCartBadge;
window.getWishlist = getWishlist;
window.toggleWishlist = toggleWishlist;
window.isInCart = isInCart;
window.getCartQuantity = getCartQuantity;
window.showToast = showToast;
window.getLoggedInUser = getLoggedInUser;
window.logoutUser = logoutUser;
window.syncAuthLink = syncAuthLink;
window.isLoggedIn = isLoggedIn;
window.isAdmin = isAdmin;

// Order functions
window.getOrders = getOrders;
window.createOrder = createOrder;
window.getCustomerOrders = getCustomerOrders;
window.getOrderById = getOrderById;
window.cancelOrder = cancelOrder;
window.formatCurrency = formatCurrency;

// Admin functions
window.addProduct = addProduct;
window.deleteProduct = deleteProduct;
window.updateProductStock = updateProductStock;
window.updateProduct = updateProduct;

console.log('✅ App.js loaded successfully');