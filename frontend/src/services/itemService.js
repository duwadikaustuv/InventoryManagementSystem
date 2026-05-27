/**
 * @file itemService.js
 * @description API service methods for Inventory Items and Dashboard statistics.
 * @date 27 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Decouples HTTP request execution from Redux Thunks.
 * - Supports passing structured query parameter objects for searching and category filters.
 * - Houses dashboard analytics calls along with item CRUD operations since items are the core resources.
 */

import api from './api';

const itemService = {
  /**
   * Fetches items with optional search parameters and filters.
   * @param {Object} params - Search filter parameters.
   * @param {string} [params.search] - Search text query (name or SKU).
   * @param {string} [params.categoryId] - Filter by category ID.
   * @param {string} [params.supplierId] - Filter by supplier ID.
   * @param {string} [params.status] - Filter by stock status ('low', 'out', 'normal').
   * @returns {Promise<Object>} Response object containing success indicator and matching items.
   */
  getAllItems: async (params = {}) => {
    return await api.get('/items', { params });
  },

  /**
   * Creates a new inventory item.
   * @param {Object} itemData - Item attributes.
   * @returns {Promise<Object>} Response object containing success indicator and created item.
   */
  createItem: async (itemData) => {
    return await api.post('/items', itemData);
  },

  /**
   * Updates an existing inventory item.
   * @param {string} id - Item ID.
   * @param {Object} itemData - Updated attributes.
   * @returns {Promise<Object>} Response object containing success indicator and updated item.
   */
  updateItem: async (id, itemData) => {
    return await api.put(`/items/${id}`, itemData);
  },

  /**
   * Deletes an inventory item.
   * @param {string} id - Item ID.
   * @returns {Promise<Object>} Response object.
   */
  deleteItem: async (id) => {
    return await api.delete(`/items/${id}`);
  },

  /**
   * Fetches aggregated dashboard statistics.
   * @returns {Promise<Object>} Response object with aggregated statistics.
   */
  getDashboardStats: async () => {
    return await api.get('/dashboard');
  }
};

export default itemService;
