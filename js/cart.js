// ============================================
// QUANTUM GADGETS - CART MODULE
// Shopping cart management with Local Storage
// ============================================

// ===== CONSTANTS =====
const CART_STORAGE_KEY = 'quantumCart';
const ORDERS_STORAGE_KEY = 'quantumOrders';

// ===== CART FUNCTIONS =====

/**
 * Get current cart contents
 * @returns {Array} Array of cart items { id, quantity }
 */
function getCart() {
  const stored = localStorage.getItem(CART_STORAGE_KEY);
  if (stored) {
    try {
      const cart = JSON.parse(stored);
      if (Array.isArray(cart) && cart.length > 0) {
        return cart;
      }
    } catch (e) {
      console.warn('Error parsing cart, returning empty');
    }
  }
  return [];
}

/**
 * Save cart to localStorage
 * @param {Array} cart - Cart array
 */
function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/**
 * Add item to cart
 * @param {number} productId - Product ID
 * @param {number} quantity - Quantity to add (default: 1)
 * @returns {object} { success: boolean, message: string, cart: Array }
 */
function addToCart(productId, quantity = 1) {
  // Validate product exists
  const product = getProductById(productId);
  if (!product) {
    return { success: false, message: 'Product not found.' };
  }

  // Validate stock
  if (product.stock < quantity) {
    return { success: false, message: `Only ${product.stock} items in stock.` };
  }

  let cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === productId);

  if (existingIndex !== -1) {
    // Update quantity
    const newQty = cart[existingIndex].quantity + quantity;
    if (newQty > product.stock) {
      return { success: false, message: `Cannot add more than ${product.stock} items.` };
    }
    cart[existingIndex].quantity = newQty;
  } else {
    // Add new item
    cart.push({ id: productId, quantity: quantity });
  }

  saveCart(cart);
  updateCartBadge();
  return { 
    success: true, 
    message: `${product.name} added to cart!`, 
    cart: cart 
  };
}

/**
 * Remove item from cart
 * @param {number} productId - Product ID
 * @returns {object} { success: boolean, cart: Array }
 */
function removeFromCart(productId) {
  let cart = getCart();
  const filtered = cart.filter(item => item.id !== productId);
  if (filtered.length === cart.length) {
    return { success: false, cart: cart };
  }
  saveCart(filtered);
  updateCartBadge();
  return { success: true, cart: filtered };
}

/**
 * Update item quantity in cart
 * @param {number} productId - Product ID
 * @param {number} delta - Change in quantity (+1 or -1)
 * @returns {object} { success: boolean, message: string, cart: Array }
 */
function updateCartQuantity(productId, delta) {
  let cart = getCart();
  const index = cart.findIndex(item => item.id === productId);
  
  if (index === -1) {
    return { success: false, message: 'Item not in cart.' };
  }

  const product = getProductById(productId);
  if (!product) {
    return { success: false, message: 'Product not found.' };
  }

  const newQty = cart[index].quantity + delta;

  // Validate quantity
  if (newQty < 1) {
    // Remove item if quantity goes below 1
    cart.splice(index, 1);
    saveCart(cart);
    updateCartBadge();
    return { success: true, message: 'Item removed from cart.', cart: cart };
  }

  if (newQty > product.stock) {
    return { success: false, message: `Only ${product.stock} items in stock.` };
  }

  cart[index].quantity = newQty;
  saveCart(cart);
  updateCartBadge();
  return { success: true, message: 'Quantity updated.', cart: cart };
}

/**
 * Get cart total items count
 * @returns {number} Total items in cart
 */
function getCartItemCount() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Get cart subtotal
 * @returns {number} Subtotal amount
 */
function getCartSubtotal() {
  const cart = getCart();
  let subtotal = 0;
  cart.forEach(item => {
    const product = getProductById(item.id);
    if (product) {
      subtotal += product.price * item.quantity;
    }
  });
  return subtotal;
}

/**
 * Get cart total (subtotal + shipping)
 * @returns {number} Total amount
 */
function getCartTotal() {
  const subtotal = getCartSubtotal();
  const shipping = subtotal > 0 ? 99 : 0;
  return subtotal + shipping;
}

/**
 * Get full cart details with product information
 * @returns {Array} Array of cart items with product details
 */
function getCartDetails() {
  const cart = getCart();
  return cart.map(item => {
    const product = getProductById(item.id);
    return {
      ...item,
      product: product,
      itemTotal: product ? product.price * item.quantity : 0
    };
  }).filter(item => item.product !== null);
}

/**
 * Clear cart
 */
function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
  updateCartBadge();
}

/**
 * Update cart badge in navbar
 */
function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    const count = getCartItemCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

// ===== ORDER FUNCTIONS =====

/**
 * Get order history
 * @returns {Array} Array of orders
 */
function getOrders() {
  const stored = localStorage.getItem(ORDERS_STORAGE_KEY);
  if (stored) {
    try {
      const orders = JSON.parse(stored);
      if (Array.isArray(orders) && orders.length > 0) {
        return orders;
      }
    } catch (e) {
      console.warn('Error parsing orders, returning empty');
    }
  }
  return [];
}

/**
 * Save orders to localStorage
 * @param {Array} orders - Orders array
 */
function saveOrders(orders) {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

/**
 * Create a new order from cart
 * @param {object} customerInfo - { name, email, address, phone }
 * @returns {object} { success: boolean, order: object, message: string }
 */
function createOrder(customerInfo) {
  const cart = getCart();
  if (!cart || cart.length === 0) {
    return { success: false, message: 'Cart is empty.' };
  }

  // Validate customer info
  const { name, email, address, phone } = customerInfo;
  if (!name || !email || !address || !phone) {
    return { success: false, message: 'All customer fields are required.' };
  }

  // Validate stock before creating order
  for (const item of cart) {
    const product = getProductById(item.id);
    if (!product) {
      return { success: false, message: `Product ID ${item.id} not found.` };
    }
    if (product.stock < item.quantity) {
      return { 
        success: false, 
        message: `Not enough stock for ${product.name}. Available: ${product.stock}` 
      };
    }
  }

  // Generate order ID
  const orderId = 'QG-' + String(Math.floor(100 + Math.random() * 900));

  // Calculate totals
  const items = cart.map(item => {
    const product = getProductById(item.id);
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      subtotal: product.price * item.quantity
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const shipping = subtotal > 0 ? 99 : 0;
  const total = subtotal + shipping;

  // Create order object
  const order = {
    orderId: orderId,
    date: new Date().toISOString().slice(0, 10),
    customer: {
      name: name.trim(),
      email: email.trim(),
      address: address.trim(),
      phone: phone.trim()
    },
    items: items,
    subtotal: subtotal,
    shipping: shipping,
    total: total,
    status: 'completed'
  };

  // Save order
  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);

  // Update product stock
  for (const item of cart) {
    const product = getProductById(item.id);
    if (product) {
      const newStock = product.stock - item.quantity;
      updateProductStock(item.id, newStock);
    }
  }

  // Clear cart
  clearCart();
  updateCartBadge();

  return { 
    success: true, 
    order: order, 
    message: `Order #${orderId} created successfully!` 
  };
}

/**
 * Get orders for a specific customer email
 * @param {string} email - Customer email
 * @returns {Array} Filtered orders
 */
function getCustomerOrders(email) {
  const orders = getOrders();
  if (!email) return orders;
  return orders.filter(o => o.customer.email.toLowerCase() === email.toLowerCase());
}

/**
 * Get order by ID
 * @param {string} orderId - Order ID
 * @returns {object|null} Order object or null
 */
function getOrderById(orderId) {
  const orders = getOrders();
  return orders.find(o => o.orderId === orderId) || null;
}

/**
 * Cancel an order (if within 24 hours)
 * @param {string} orderId - Order ID
 * @returns {object} { success: boolean, message: string }
 */
function cancelOrder(orderId) {
  const orders = getOrders();
  const index = orders.findIndex(o => o.orderId === orderId);
  if (index === -1) {
    return { success: false, message: 'Order not found.' };
  }

  const order = orders[index];
  // Check if order is from today
  const orderDate = new Date(order.date);
  const today = new Date();
  const diffHours = (today - orderDate) / (1000 * 60 * 60);
  
  if (diffHours > 24) {
    return { success: false, message: 'Orders can only be cancelled within 24 hours.' };
  }

  // Restore stock
  for (const item of order.items) {
    const product = getProductById(item.id);
    if (product) {
      const newStock = product.stock + item.quantity;
      updateProductStock(item.id, newStock);
    }
  }

  // Remove order
  orders.splice(index, 1);
  saveOrders(orders);

  return { success: true, message: `Order #${orderId} cancelled.` };
}

// ===== UTILITY FUNCTIONS =====

/**
 * Format currency (Indian Rupees)
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

/**
 * Check if product is in cart
 * @param {number} productId - Product ID
 * @returns {boolean} True if in cart
 */
function isInCart(productId) {
  const cart = getCart();
  return cart.some(item => item.id === productId);
}

/**
 * Get cart quantity for a product
 * @param {number} productId - Product ID
 * @returns {number} Quantity in cart
 */
function getCartQuantity(productId) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  return item ? item.quantity : 0;
}

// ===== EXPOSE FUNCTIONS GLOBALLY =====
// All functions are already globally available via script tags
// This ensures they can be called from HTML event handlers

console.log('🛒 Cart module loaded. Cart items:', getCartItemCount());