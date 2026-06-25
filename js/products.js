// ============================================
// QUANTUM GADGETS - PRODUCTS DATA
// All products stored in JSON array
// ============================================

// Default product data (used if localStorage is empty)
const DEFAULT_PRODUCTS = [
  {
  id: 1,
  name: "Asus TUF Gaming A16",
  category: "Laptop",
  price: 89999,
  image: "assets/images/laptop1.jpg",
  description: "16-inch 4K display, AMD Ryzen 9, 32GB RAM, 1TB SSD, RTX 4080",
  rating: 4.9,
  stock: 12
},
  {
    id: 2,
    name: "NovaBook Ultra Slim",
    category: "Laptop",
    price: 64999,
    image: "assets/images/laptop2.jpg",
    description: "14-inch OLED, Intel Core i7, 16GB RAM, 512GB SSD, 12hr battery",
    rating: 4.7,
    stock: 20
  },
  {
    id: 3,
    name: "Quantum Phone Z3",
    category: "Smartphone",
    price: 49999,
    image: "assets/images/phone1.jpg",
    description: "6.8-inch AMOLED 120Hz, Snapdragon 8 Gen 3, 256GB, 108MP camera",
    rating: 4.8,
    stock: 25
  },
  {
    id: 4,
    name: "NovaCell Aero",
    category: "Smartphone",
    price: 29999,
    image: "assets/images/phone2.jpg",
    description: "6.5-inch AMOLED, 128GB, 50MP dual camera, 5G, 4500mAh battery",
    rating: 4.5,
    stock: 30
  },
  {
    id: 5,
    name: "QuantumAir Buds Pro",
    category: "Accessories",
    price: 7999,
    image: "assets/images/accessory1.jpg",
    description: "Wireless earbuds with ANC, 48hr battery, IPX5 waterproof",
    rating: 4.6,
    stock: 40
  },
  {
    id: 6,
    name: "QuantumCharge Station",
    category: "Accessories",
    price: 3999,
    image: "assets/images/accessory2.jpg",
    description: "3-in-1 wireless charging pad for phone, watch & earbuds",
    rating: 4.3,
    stock: 35
  },
  {
    id: 7,
    name: "NovaShield Gaming Laptop",
    category: "Laptop",
    price: 112999,
    image: "assets/images/gaming1.jpg",
    description: "17.3-inch 240Hz, Intel Core i9, 32GB, 2TB SSD, RTX 4090",
    rating: 4.9,
    stock: 8
  },
  {
    id: 8,
    name: "QuantumStrike Pro Mouse",
    category: "Gaming",
    price: 5999,
    image: "assets/images/gaming2.jpg",
    description: "Wireless gaming mouse, 25K DPI, 8 programmable buttons, 100hr battery",
    rating: 4.7,
    stock: 22
  },
  {
    id: 9,
    name: "NovaVision AR Glasses",
    category: "Accessories",
    price: 24999,
    image: "assets/images/accessory3.jpg",
    description: "Augmented reality smart glasses with 120° FOV and gesture control",
    rating: 4.4,
    stock: 10
  },
  {
    id: 10,
    name: "QuantumBook Flex 2-in-1",
    category: "Laptop",
    price: 76999,
    image: "assets/images/laptop3.jpg",
    description: "15.6-inch touchscreen, Intel Core i7, 16GB, 1TB SSD, stylus included",
    rating: 4.6,
    stock: 15
  },
  {
    id: 11,
    name: "NovaPlay Station 5 Pro",
    category: "Gaming",
    price: 54999,
    image: "assets/images/gaming3.jpg",
    description: "Next-gen gaming console with 8K support, 2TB storage, ray tracing",
    rating: 4.8,
    stock: 18
  },
  {
    id: 12,
    name: "QuantumPhone Fold S",
    category: "Smartphone",
    price: 79999,
    image: "assets/images/phone3.jpg",
    description: "Foldable 7.8-inch AMOLED, Snapdragon 8, 512GB, 5G, 5000mAh",
    rating: 4.7,
    stock: 10
  },
  {
    id: 13,
    name: "NovaBuds Elite",
    category: "Accessories",
    price: 12999,
    image: "assets/images/accessory4.jpg",
    description: "Premium wireless earbuds with studio-grade sound, ANC, and spatial audio",
    rating: 4.8,
    stock: 20
  },
  {
    id: 14,
    name: "QuantumDesk Pro Monitor",
    category: "Accessories",
    price: 34999,
    image: "assets/images/accessory5.jpg",
    description: "32-inch 4K OLED monitor, 144Hz, USB-C, HDR 1000",
    rating: 4.5,
    stock: 12
  },
  {
    id: 15,
    name: "NovaKeyboard MK-II",
    category: "Gaming",
    price: 8999,
    image: "assets/images/gaming4.jpg",
    description: "Mechanical gaming keyboard, RGB lighting, hot-swappable switches",
    rating: 4.6,
    stock: 25
  },
  {
    id: 16,
    name: "QuantumLight Smart Lamp",
    category: "Accessories",
    price: 2999,
    image: "assets/images/accessory6.jpg",
    description: "Smart LED lamp with voice control, 16M colors, ambient lighting",
    rating: 4.2,
    stock: 30
  },
  {
    id: 17,
    name: "NovaWatch Series 5",
    category: "Accessories",
    price: 18999,
    image: "assets/images/accessory7.jpg",
    description: "Smartwatch with AMOLED display, ECG, GPS, 7-day battery life",
    rating: 4.7,
    stock: 15
  },
  {
    id: 18,
    name: "QuantumBook Mini",
    category: "Laptop",
    price: 45999,
    image: "assets/images/laptop4.jpg",
    description: "13.3-inch compact laptop, Intel Core i5, 8GB, 256GB SSD",
    rating: 4.4,
    stock: 18
  },
  {
    id: 19,
    name: "NovaGrip Controller Pro",
    category: "Gaming",
    price: 6999,
    image: "assets/images/gaming5.jpg",
    description: "Wireless gaming controller with haptic feedback, 20hr battery",
    rating: 4.5,
    stock: 28
  },
  {
    id: 20,
    name: "QuantumGlow RGB Strip",
    category: "Accessories",
    price: 1999,
    image: "assets/images/accessory8.jpg",
    description: "RGB LED light strip with app control, 2m length, music sync",
    rating: 4.1,
    stock: 45
  }
];

// ===== PRODUCT CRUD FUNCTIONS =====

/**
 * Get all products from localStorage or initialize defaults
 * @returns {Array} Array of product objects
 */
function getProducts() {
  const stored = localStorage.getItem('quantumProducts');
  if (stored) {
    try {
      const products = JSON.parse(stored);
      // Ensure we have at least one product, fallback to defaults if empty
      if (products && products.length > 0) {
        return products;
      }
    } catch (e) {
      console.warn('Error parsing products, using defaults');
    }
  }
  // Initialize with defaults
  localStorage.setItem('quantumProducts', JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}

/**
 * Get a single product by ID
 * @param {number} id - Product ID
 * @returns {object|null} Product object or null if not found
 */
function getProductById(id) {
  const products = getProducts();
  return products.find(p => p.id === id) || null;
}

/**
 * Add a new product
 * @param {object} product - Product object (without id if new)
 * @returns {object} The added product with assigned id
 */
function addProduct(product) {
  const products = getProducts();
  // Assign ID if not present
  if (!product.id) {
    product.id = Date.now() + Math.floor(Math.random() * 1000);
  }
  // Ensure all required fields
  const newProduct = {
    id: product.id,
    name: product.name || 'Unnamed Product',
    category: product.category || 'Accessories',
    price: product.price || 0,
    image: product.image || 'assets/images/placeholder.jpg',
    description: product.description || 'No description available',
    rating: product.rating || 4.0,
    stock: product.stock || 0
  };
  products.push(newProduct);
  localStorage.setItem('quantumProducts', JSON.stringify(products));
  return newProduct;
}

/**
 * Update product stock
 * @param {number} id - Product ID
 * @param {number} newStock - New stock quantity
 * @returns {boolean} Success status
 */
function updateProductStock(id, newStock) {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return false;
  products[index].stock = newStock;
  localStorage.setItem('quantumProducts', JSON.stringify(products));
  return true;
}

/**
 * Delete a product
 * @param {number} id - Product ID
 * @returns {boolean} Success status
 */
function deleteProduct(id) {
  let products = getProducts();
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length) return false;
  localStorage.setItem('quantumProducts', JSON.stringify(filtered));
  return true;
}

/**
 * Update product details
 * @param {number} id - Product ID
 * @param {object} updates - Object with fields to update
 * @returns {boolean} Success status
 */
function updateProduct(id, updates) {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return false;
  products[index] = { ...products[index], ...updates };
  localStorage.setItem('quantumProducts', JSON.stringify(products));
  return true;
}

/**
 * Get products by category
 * @param {string} category - Category name
 * @returns {Array} Filtered products
 */
function getProductsByCategory(category) {
  const products = getProducts();
  if (category === 'all' || !category) return products;
  return products.filter(p => p.category.toLowerCase() === category.toLowerCase());
}

/**
 * Search products by name
 * @param {string} query - Search query
 * @returns {Array} Matching products
 */
function searchProducts(query) {
  const products = getProducts();
  if (!query || query.trim() === '') return products;
  const q = query.toLowerCase().trim();
  return products.filter(p => p.name.toLowerCase().includes(q) || 
                              p.description.toLowerCase().includes(q));
}

/**
 * Sort products
 * @param {Array} products - Products array
 * @param {string} sortBy - Sort criteria
 * @returns {Array} Sorted products
 */
function sortProducts(products, sortBy) {
  const sorted = [...products];
  switch(sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    default:
      return sorted;
  }
}

/**
 * Reset products to default (for admin)
 */
function resetProducts() {
  localStorage.setItem('quantumProducts', JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}