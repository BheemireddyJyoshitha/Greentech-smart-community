import crypto from 'crypto';
import { readData, writeData } from '../data/db.js';

const USERS_FILE = 'users.json';
const TOKEN_SECRET = process.env.JWT_SECRET || 'smart-community-modular-secret-key-2026';

/**
 * =============================================================================
 * MODULAR AUTHENTICATION SERVICE (Firebase-Ready Abstraction)
 * =============================================================================
 * 
 * This service encapsulates token generation, token verification, and user
 * lookup. When migrating to Firebase Authentication later, only `verifyAuthToken`
 * needs to be updated to call `admin.auth().verifyIdToken(token)` without
 * modifying any controllers, middleware, or route definitions.
 * =============================================================================
 */

/**
 * Generate a signed authentication token for a user
 * @param {Object} user 
 * @returns {string} Signed bearer token
 */
export const generateAuthToken = (user) => {
  const payload = {
    sub: String(user.id),
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    iat: Date.now()
  };

  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(base64Payload)
    .digest('base64url');

  return `${base64Payload}.${signature}`;
};

/**
 * Verify a Bearer token and resolve the authenticated user
 * Modular hook: Replace body with Firebase `admin.auth().verifyIdToken(token)` when connecting Firebase.
 * @param {string} token 
 * @returns {Promise<Object>} Authenticated user object { id, name, email, role }
 */
export const verifyAuthToken = async (token) => {
  if (!token || typeof token !== 'string') {
    const error = new Error('Authentication token is missing or malformed');
    error.statusCode = 401;
    throw error;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    const error = new Error('Invalid authentication token format');
    error.statusCode = 401;
    throw error;
  }

  const [base64Payload, providedSignature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(base64Payload)
    .digest('base64url');

  if (providedSignature !== expectedSignature) {
    const error = new Error('Invalid or expired authentication token signature');
    error.statusCode = 401;
    throw error;
  }

  let decoded;
  try {
    decoded = JSON.parse(Buffer.from(base64Payload, 'base64url').toString('utf-8'));
  } catch (err) {
    const error = new Error('Unable to decode authentication token payload');
    error.statusCode = 401;
    throw error;
  }

  // Verify user against user store to ensure authoritative role
  const usersObj = (await readData(USERS_FILE)) || { users: [] };
  const matchedUser = usersObj.users.find(
    (u) => String(u.id) === String(decoded.id) || u.email.toLowerCase() === String(decoded.email).toLowerCase()
  );

  if (!matchedUser) {
    const error = new Error('Authenticated user account no longer exists');
    error.statusCode = 401;
    throw error;
  }

  return {
    id: matchedUser.id,
    name: matchedUser.name,
    email: matchedUser.email,
    role: matchedUser.role
  };
};

/**
 * Register a new user account
 */
export const registerUser = async ({ name, email, password, role = 'resident' }) => {
  const usersObj = (await readData(USERS_FILE)) || { users: [] };
  const existingUser = usersObj.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (existingUser) {
    const error = new Error('User with this email already exists');
    error.statusCode = 400;
    throw error;
  }

  const normalizedRole = role === 'admin' ? 'admin' : 'resident';

  const newUser = {
    id: 'user-' + Date.now(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password,
    role: normalizedRole
  };

  usersObj.users.push(newUser);
  await writeData(USERS_FILE, usersObj);

  const { password: _, ...userWithoutPassword } = newUser;
  const token = generateAuthToken(userWithoutPassword);

  return {
    ...userWithoutPassword,
    token
  };
};

/**
 * Authenticate user with email & password
 */
export const loginUser = async ({ email, password }) => {
  const usersObj = (await readData(USERS_FILE)) || { users: [] };
  const user = usersObj.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!user || user.password !== password) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const { password: _, ...userWithoutPassword } = user;
  const token = generateAuthToken(userWithoutPassword);

  return {
    ...userWithoutPassword,
    token
  };
};

/**
 * Retrieve user profile by ID
 */
export const getUserById = async (id) => {
  const usersObj = (await readData(USERS_FILE)) || { users: [] };
  const user = usersObj.users.find((u) => String(u.id) === String(id));

  if (!user) {
    const error = new Error(`User with ID ${id} not found`);
    error.statusCode = 404;
    throw error;
  }

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
