/**
 * @file categoryService.js
 * @description API service methods for Category CRUD operations.
 * @date 20 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Decouples HTTP request execution from Redux Thunks. Slices call these clean functions,
 *   making the backend mock or actual API swap seamless in the future.
 */

import api from './api';

const categoryService = {
  /**
   * Fetches all category records from the backend.
   * @returns {Promise<Object>} Response object containing success indicator and category list.
   */
  getAllCategories: async () => {
    return await api.get('/categories');
  },

  /**
   * Creates a new category record.
   * @param {Object} categoryData - The details of the category to create.
   * @returns {Promise<Object>} Response object containing success indicator and created category.
   */
  createCategory: async (categoryData) => {
    return await api.post('/categories', categoryData);
  },

  /**
   * Updates an existing category record.
   * @param {string} id - The ID of the category to update.
   * @param {Object} categoryData - The updated details.
   * @returns {Promise<Object>} Response object containing success indicator and updated category.
   */
  updateCategory: async (id, categoryData) => {
    return await api.put(`/categories/${id}`, categoryData);
  },

  /**
   * Deletes a category record.
   * @param {string} id - The ID of the category to delete.
   * @returns {Promise<Object>} Response object containing success indicator.
   */
  deleteCategory: async (id) => {
    return await api.delete(`/categories/${id}`);
  }
};

export default categoryService;
