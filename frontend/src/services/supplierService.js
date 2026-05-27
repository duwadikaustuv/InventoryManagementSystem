/**
 * @file supplierService.js
 * @description API service methods for Supplier CRUD operations.
 * @date 27 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Decouples HTTP request execution from Redux Thunks. Slices call these clean functions,
 *   making the backend mock or actual API swap seamless in the future.
 */

import api from './api';

const supplierService = {
  /**
   * Fetches all supplier records.
   * @returns {Promise<Object>} Response object containing success indicator and suppliers list.
   */
  getAllSuppliers: async () => {
    return await api.get('/suppliers');
  },

  /**
   * Creates a new supplier.
   * @param {Object} supplierData - The supplier data details.
   * @returns {Promise<Object>} Response object with created supplier.
   */
  createSupplier: async (supplierData) => {
    return await api.post('/suppliers', supplierData);
  },

  /**
   * Updates an existing supplier.
   * @param {string} id - The supplier ID.
   * @param {Object} supplierData - The updated supplier details.
   * @returns {Promise<Object>} Response object with updated supplier.
   */
  updateSupplier: async (id, supplierData) => {
    return await api.put(`/suppliers/${id}`, supplierData);
  },

  /**
   * Deletes a supplier.
   * @param {string} id - The supplier ID.
   * @returns {Promise<Object>} Response object.
   */
  deleteSupplier: async (id) => {
    return await api.delete(`/suppliers/${id}`);
  }
};

export default supplierService;
