// ============================================
// QUANTUM GADGETS - AUTHENTICATION MODULE
// User management with Local Storage
// ============================================

// ===== CONSTANTS =====
const USERS_STORAGE_KEY = 'quantumUsers';
const SESSION_KEY = 'quantumUser';

// Admin account (pre-seeded)
const DEFAULT_ADMIN = {
  id: 'admin001',
  name: 'Admin',
  email: 'admin@quantumgadgets.com',
  password: 'admin123',
  role: 'admin',
  createdAt: new Date().toISOString()
};

// ===== USER MANAGEMENT =====

/**
 * Get all registered users
 * @returns {Array} Array of user objects
 */
function getUsers() {
  const stored = localStorage.getItem(USERS_STORAGE_KEY);
  if (stored) {
    try {
      const users = JSON.parse(stored);
      if (users && users.length > 0) {
        return users;
      }
    } catch (e) {
      console.warn('Error parsing users, reinitializing');
    }
  }
  // Initialize with default admin
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([DEFAULT_ADMIN]));
  return [DEFAULT_ADMIN];
}

/**
 * Get a user by email
 * @param {string} email - User email
 * @returns {object|null} User object or null
 */
function getUserByEmail(email) {
  const users = getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

/**
 * Register a new user
 * @param {string} name - Full name
 * @param {string} email - Email address
 * @param {string} password - Password (min 6 chars)
 * @returns {object} { success: boolean, message: string, user: object|null }
 */
function registerUser(name, email, password) {
  // Validate inputs
  if (!name || name.trim() === '') {
    return { success: false, message: 'Full name is required.' };
  }
  if (!email || email.trim() === '') {
    return { success: false, message: 'Email is required.' };
  }
  if (!password || password.length < 6) {
    return { success: false, message: 'Password must be at least 6 characters.' };
  }

  // Check if email already exists
  const existing = getUserByEmail(email);
  if (existing) {
    return { success: false, message: 'Email already registered. Please login.' };
  }

  // Create new user
  const newUser = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: password, // Note: In production, this should be hashed!
    role: 'user',
    createdAt: new Date().toISOString()
  };

  // Save to localStorage
  const users = getUsers();
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  return {
    success: true,
    message: 'Registration successful! Please login.',
    user: newUser
  };
}

/**
 * Login user
 * @param {string} email - Email address
 * @param {string} password - Password
 * @returns {object|null} User object (without password) or null
 */
function loginUser(email, password) {
  if (!email || !password) return null;
  
  const user = getUserByEmail(email);
  if (!user) return null;
  
  // Check password (plaintext for demo)
  if (user.password !== password) return null;
  
  // Create session (store user without password)
  const sessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || 'user'
  };
  
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  return sessionUser;
}

/**
 * Get currently logged in user
 * @returns {object|null} User object or null
 */
function getLoggedInUser() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch (e) {
    return null;
  }
}

/**
 * Check if user is logged in
 * @returns {boolean} True if logged in
 */
function isLoggedIn() {
  return getLoggedInUser() !== null;
}

/**
 * Check if logged in user is admin
 * @returns {boolean} True if admin
 */
function isAdmin() {
  const user = getLoggedInUser();
  return user && user.role === 'admin';
}

/**
 * Logout user
 */
function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Update user profile (name only for simplicity)
 * @param {string} userId - User ID
 * @param {object} updates - Fields to update
 * @returns {boolean} Success status
 */
function updateUser(userId, updates) {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) return false;
  
  users[index] = { ...users[index], ...updates };
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  
  // Update session if it's the current user
  const session = getLoggedInUser();
  if (session && session.id === userId) {
    const updatedSession = { ...session, ...updates };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
  }
  
  return true;
}

/**
 * Change password
 * @param {string} userId - User ID
 * @param {string} oldPassword - Current password
 * @param {string} newPassword - New password
 * @returns {object} { success: boolean, message: string }
 */
function changePassword(userId, oldPassword, newPassword) {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: 'New password must be at least 6 characters.' };
  }
  
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    return { success: false, message: 'User not found.' };
  }
  
  if (users[index].password !== oldPassword) {
    return { success: false, message: 'Current password is incorrect.' };
  }
  
  users[index].password = newPassword;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  
  return { success: true, message: 'Password changed successfully.' };
}

/**
 * Delete user account
 * @param {string} userId - User ID
 * @returns {boolean} Success status
 */
function deleteUser(userId) {
  // Prevent deleting admin
  const user = getUserById(userId);
  if (user && user.role === 'admin') {
    return false;
  }
  
  let users = getUsers();
  users = users.filter(u => u.id !== userId);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  
  // If deleting current user, logout
  const session = getLoggedInUser();
  if (session && session.id === userId) {
    logoutUser();
  }
  
  return true;
}

/**
 * Get user by ID
 * @param {string} id - User ID
 * @returns {object|null} User object or null
 */
function getUserById(id) {
  const users = getUsers();
  return users.find(u => u.id === id) || null;
}

/**
 * Reset users to default (admin only)
 * @returns {Array} Default users array
 */
function resetUsers() {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([DEFAULT_ADMIN]));
  return [DEFAULT_ADMIN];
}

// ===== SESSION HELPERS FOR UI =====

/**
 * Get auth status for UI updates
 * @returns {object} { loggedIn: boolean, user: object|null, isAdmin: boolean }
 */
function getAuthStatus() {
  const user = getLoggedInUser();
  return {
    loggedIn: !!user,
    user: user,
    isAdmin: user && user.role === 'admin'
  };
}

/**
 * Sync auth link in navbar (called from pages)
 */
function syncAuthLink() {
  const authLink = document.getElementById('authLink');
  if (!authLink) return;
  
  const user = getLoggedInUser();
  if (user) {
    authLink.innerHTML = `<i class="fas fa-user-check"></i>`;
    authLink.title = `Logged in as ${user.name}`;
    authLink.href = '#';
    // Add logout functionality on click
    authLink.onclick = function(e) {
      e.preventDefault();
      if (confirm('Logout?')) {
        logoutUser();
        window.location.reload();
      }
    };
  } else {
    authLink.innerHTML = `<i class="fas fa-user"></i>`;
    authLink.title = 'Login / Register';
    authLink.href = 'login.html';
    authLink.onclick = null;
  }
}

// ===== EXPOSE FOR GLOBAL USE =====
// (Functions are already globally available via script tags)
// This ensures all functions are accessible in the browser console for debugging.
console.log('🔐 Auth module loaded. Users:', getUsers().length);