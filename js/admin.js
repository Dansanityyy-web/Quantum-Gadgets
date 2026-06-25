// ============================================
// QUANTUM GADGETS - ADMIN PANEL
// Admin dashboard functionality
// ============================================

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', function() {
  console.log('🔧 Admin panel initialized');
  
  // Check admin access
  checkAdminAccess();
  
  // Initialize admin features
  initAdminProducts();
  initAdminForm();
  initAdminStats();
});

// ============================================
// ADMIN ACCESS CONTROL
// ============================================

function checkAdminAccess() {
  const user = getLoggedInUser();
  const adminContent = document.getElementById('adminContent');
  const loginRequired = document.getElementById('adminLoginRequired');
  
  if (!adminContent || !loginRequired) return;
  
  if (user && user.role === 'admin') {
    adminContent.style.display = 'block';
    loginRequired.style.display = 'none';
    // Update admin header with user info
    const adminHeader = document.querySelector('.admin-header p');
    if (adminHeader) {
      adminHeader.textContent = `Welcome back, ${user.name}! Manage your products and inventory.`;
    }
  } else {
    adminContent.style.display = 'none';
    loginRequired.style.display = 'block';
  }
}

// ============================================
// ADMIN STATISTICS
// ============================================

function initAdminStats() {
  // This function can be expanded to show stats
  // For now, we'll just update the page title
  const products = getProducts();
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  
  // Add stats to admin header if a stats container exists
  let statsContainer = document.querySelector('.admin-stats');
  if (!statsContainer) {
    // Create stats container if it doesn't exist
    const header = document.querySelector('.admin-header');
    if (header) {
      statsContainer = document.createElement('div');
      statsContainer.className = 'admin-stats';
      statsContainer.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin: 1rem 0;
      `;
      header.appendChild(statsContainer);
    }
  }
  
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="stat-card" style="background: var(--surface); padding: 1rem; border-radius: var(--radius); border: 1px solid var(--border); text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--primary);">${totalProducts}</div>
        <div style="color: var(--text-light); font-size: 0.9rem;">Total Products</div>
      </div>
      <div class="stat-card" style="background: var(--surface); padding: 1rem; border-radius: var(--radius); border: 1px solid var(--border); text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--success);">${totalStock}</div>
        <div style="color: var(--text-light); font-size: 0.9rem;">Total Stock</div>
      </div>
      <div class="stat-card" style="background: var(--surface); padding: 1rem; border-radius: var(--radius); border: 1px solid var(--border); text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--accent);">₹${totalValue.toLocaleString()}</div>
        <div style="color: var(--text-light); font-size: 0.9rem;">Inventory Value</div>
      </div>
    `;
  }
}

// ============================================
// ADMIN PRODUCT MANAGEMENT
// ============================================

function initAdminProducts() {
  renderAdminProducts();
}

function renderAdminProducts() {
  const container = document.getElementById('adminProductList');
  if (!container) return;
  
  const products = getProducts();
  
  if (!products || products.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-box-open"></i>
        <p>No products available. Add your first product!</p>
      </div>
    `;
    return;
  }
  
  let html = '';
  products.forEach(product => {
    // Check if product is in any orders (for deletion safety)
    const orders = getOrders();
    const isInOrders = orders.some(order => 
      order.items.some(item => item.id === product.id)
    );
    
    html += `
      <div class="admin-product-item" data-id="${product.id}">
        <div class="admin-product-info">
          <img src="${product.image || 'assets/images/placeholder.jpg'}" 
               alt="${product.name}"
               onerror="this.src='assets/images/placeholder.jpg'">
          <div>
            <h4>${product.name}</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.25rem;">
              <span class="category-tag">${product.category}</span>
              <span class="price-tag">₹${product.price.toLocaleString()}</span>
              <span class="stock-tag" style="color: ${product.stock > 10 ? 'var(--success)' : 'var(--danger)'};">
                <i class="fas fa-box"></i> ${product.stock} in stock
              </span>
              <span style="font-size: 0.8rem; color: var(--text-light);">
                ⭐ ${product.rating}
              </span>
            </div>
          </div>
        </div>
        <div class="admin-product-actions">
          <button class="btn btn-sm btn-secondary edit-stock-btn" data-id="${product.id}">
            <i class="fas fa-edit"></i> Stock
          </button>
          <button class="btn btn-sm btn-secondary edit-price-btn" data-id="${product.id}">
            <i class="fas fa-tag"></i> Price
          </button>
          <button class="btn btn-sm btn-danger delete-product-btn" data-id="${product.id}"
                  ${isInOrders ? 'disabled title="Cannot delete product with existing orders"' : ''}>
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
  
  // Attach event listeners
  container.querySelectorAll('.edit-stock-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = parseInt(this.dataset.id);
      const product = getProductById(id);
      if (!product) return;
      
      const newStock = prompt(
        `Update stock for "${product.name}"\nCurrent stock: ${product.stock}`,
        product.stock
      );
      
      if (newStock !== null) {
        const stockNum = parseInt(newStock);
        if (!isNaN(stockNum) && stockNum >= 0) {
          const success = updateProductStock(id, stockNum);
          if (success) {
            showToast(`Stock updated to ${stockNum}`, 'success');
            renderAdminProducts();
            initAdminStats();
            // Also update main product grid if on home page
            if (typeof renderProducts === 'function') {
              const filtered = getFilteredAndSortedProducts();
              renderProducts(filtered);
            }
          } else {
            showToast('Failed to update stock', 'error');
          }
        } else {
          showToast('Please enter a valid number (0 or greater)', 'error');
        }
      }
    });
  });
  
  container.querySelectorAll('.edit-price-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = parseInt(this.dataset.id);
      const product = getProductById(id);
      if (!product) return;
      
      const newPrice = prompt(
        `Update price for "${product.name}"\nCurrent price: ₹${product.price}`,
        product.price
      );
      
      if (newPrice !== null) {
        const priceNum = parseFloat(newPrice);
        if (!isNaN(priceNum) && priceNum > 0) {
          const success = updateProduct(id, { price: priceNum });
          if (success) {
            showToast(`Price updated to ₹${priceNum.toLocaleString()}`, 'success');
            renderAdminProducts();
            initAdminStats();
            if (typeof renderProducts === 'function') {
              const filtered = getFilteredAndSortedProducts();
              renderProducts(filtered);
            }
          } else {
            showToast('Failed to update price', 'error');
          }
        } else {
          showToast('Please enter a valid price (greater than 0)', 'error');
        }
      }
    });
  });
  
  container.querySelectorAll('.delete-product-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      if (this.disabled) {
        showToast('Cannot delete product with existing orders', 'error');
        return;
      }
      
      const id = parseInt(this.dataset.id);
      const product = getProductById(id);
      if (!product) return;
      
      if (confirm(`Delete "${product.name}" permanently? This action cannot be undone.`)) {
        const success = deleteProduct(id);
        if (success) {
          showToast(`"${product.name}" deleted successfully`, 'success');
          renderAdminProducts();
          initAdminStats();
          if (typeof renderProducts === 'function') {
            const filtered = getFilteredAndSortedProducts();
            renderProducts(filtered);
          }
        } else {
          showToast('Failed to delete product', 'error');
        }
      }
    });
  });
}

// ============================================
// ADMIN ADD PRODUCT FORM
// ============================================

function initAdminForm() {
  const form = document.getElementById('addProductForm');
  if (!form) return;
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('adminProductName').value.trim();
    const category = document.getElementById('adminProductCategory').value;
    const price = parseFloat(document.getElementById('adminProductPrice').value);
    const stock = parseInt(document.getElementById('adminProductStock').value);
    const description = document.getElementById('adminProductDesc').value.trim();
    const image = document.getElementById('adminProductImage').value.trim();
    
    // Validate
    if (!name) {
      showToast('Product name is required', 'error');
      return;
    }
    
    if (isNaN(price) || price <= 0) {
      showToast('Please enter a valid price', 'error');
      return;
    }
    
    if (isNaN(stock) || stock < 0) {
      showToast('Please enter a valid stock quantity', 'error');
      return;
    }
    
    // Check for duplicate name
    const existing = getProducts().some(p => 
      p.name.toLowerCase() === name.toLowerCase() && p.category === category
    );
    if (existing) {
      showToast('A product with this name already exists in this category', 'error');
      return;
    }
    
    // Create product
    const newProduct = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name: name,
      category: category,
      price: price,
      stock: stock,
      description: description || 'No description provided.',
      image: image || 'assets/images/placeholder.jpg',
      rating: (4 + Math.random() * 0.9).toFixed(1) // Random rating 4.0-4.9
    };
    
    const result = addProduct(newProduct);
    if (result) {
      showToast(`"${name}" added successfully!`, 'success');
      form.reset();
      renderAdminProducts();
      initAdminStats();
      if (typeof renderProducts === 'function') {
        const filtered = getFilteredAndSortedProducts();
        renderProducts(filtered);
      }
    } else {
      showToast('Failed to add product', 'error');
    }
  });
}

// ============================================
// BULK ACTIONS (Optional)
// ============================================

/**
 * Export products as JSON
 */
function exportProducts() {
  const products = getProducts();
  const dataStr = JSON.stringify(products, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `quantum_products_${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('Products exported successfully', 'success');
}

/**
 * Import products from JSON file
 */
function importProducts(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const products = JSON.parse(e.target.result);
      if (!Array.isArray(products)) {
        showToast('Invalid file format. Expected array of products.', 'error');
        return;
      }
      
      let added = 0;
      products.forEach(p => {
        // Validate required fields
        if (p.name && p.category && p.price !== undefined) {
          const result = addProduct({
            name: p.name,
            category: p.category,
            price: p.price,
            stock: p.stock || 0,
            description: p.description || '',
            image: p.image || 'assets/images/placeholder.jpg',
            rating: p.rating || 4.0
          });
          if (result) added++;
        }
      });
      
      showToast(`Imported ${added} products successfully`, 'success');
      renderAdminProducts();
      initAdminStats();
      if (typeof renderProducts === 'function') {
        const filtered = getFilteredAndSortedProducts();
        renderProducts(filtered);
      }
    } catch (error) {
      showToast('Error parsing file: ' + error.message, 'error');
    }
  };
  reader.readAsText(file);
}

// ============================================
// RESET TO DEFAULT PRODUCTS (Admin only)
// ============================================

function resetToDefaultProducts() {
  if (confirm('⚠️ This will reset all products to default. Current products will be lost. Continue?')) {
    if (confirm('Are you sure? This action cannot be undone.')) {
      const products = resetProducts();
      showToast(`Reset to ${products.length} default products`, 'success');
      renderAdminProducts();
      initAdminStats();
      if (typeof renderProducts === 'function') {
        const filtered = getFilteredAndSortedProducts();
        renderProducts(filtered);
      }
    }
  }
}

// ============================================
// CLEAR ALL PRODUCTS (Admin only)
// ============================================

function clearAllProducts() {
  if (confirm('⚠️ This will delete ALL products. Continue?')) {
    if (confirm('Are you absolutely sure? This action cannot be undone.')) {
      const products = getProducts();
      products.forEach(p => deleteProduct(p.id));
      showToast('All products deleted', 'success');
      renderAdminProducts();
      initAdminStats();
      if (typeof renderProducts === 'function') {
        const filtered = getFilteredAndSortedProducts();
        renderProducts(filtered);
      }
    }
  }
}

// ============================================
// VIEW ORDER HISTORY (Admin)
// ============================================

function viewAllOrders() {
  const orders = getOrders();
  if (orders.length === 0) {
    showToast('No orders found', 'info');
    return;
  }
  
  // Create a modal to display orders
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.display = 'block';
  modal.style.zIndex = '300';
  
  let orderHtml = orders.map(order => `
    <div style="background: var(--surface); padding: 1rem; border-radius: var(--radius); border: 1px solid var(--border); margin-bottom: 0.75rem;">
      <div style="display: flex; justify-content: space-between; flex-wrap: wrap;">
        <strong>Order #${order.orderId}</strong>
        <span>${order.date}</span>
        <strong>₹${order.total.toLocaleString()}</strong>
      </div>
      <div style="font-size: 0.9rem; color: var(--text-light); margin-top: 0.25rem;">
        ${order.customer.name} · ${order.customer.email}
      </div>
      <div style="font-size: 0.85rem; margin-top: 0.25rem; color: var(--text-light);">
        ${order.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}
      </div>
    </div>
  `).join('');
  
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
      <span class="close-modal" style="float: right; font-size: 1.8rem; cursor: pointer;">×</span>
      <h2><i class="fas fa-receipt"></i> All Orders (${orders.length})</h2>
      ${orderHtml}
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.querySelector('.close-modal').addEventListener('click', function() {
    modal.remove();
  });
  
  modal.addEventListener('click', function(e) {
    if (e.target === modal) modal.remove();
  });
}

// ============================================
// EXPOSE FUNCTIONS GLOBALLY
// ============================================

// Make admin functions available globally
window.exportProducts = exportProducts;
window.importProducts = importProducts;
window.resetToDefaultProducts = resetToDefaultProducts;
window.clearAllProducts = clearAllProducts;
window.viewAllOrders = viewAllOrders;
window.renderAdminProducts = renderAdminProducts;
window.initAdminStats = initAdminStats;

console.log('✅ Admin.js loaded successfully');