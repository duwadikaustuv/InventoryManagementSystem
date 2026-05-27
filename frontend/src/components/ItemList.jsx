/**
 * @file ItemList.jsx
 * @description Main inventory grid containing items, SKU trackers, category/supplier filters, stock alerts, and CRUD.
 * @date 25 July 2025
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchItems, 
  addItem, 
  editItem, 
  removeItem, 
  setItemFilter, 
  resetItemFilters 
} from '../store/slices/itemSlice';
import { fetchCategories } from '../store/slices/categorySlice';
import { fetchSuppliers } from '../store/slices/supplierSlice';
import useApiCall from '../hooks/useApiCall';
import useDebounce from '../hooks/useDebounce';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Search, 
  Filter, 
  AlertTriangle, 
  RefreshCcw, 
  Package, 
  Info 
} from 'lucide-react';

export const ItemList = () => {
  const dispatch = useDispatch();
  const { items, loading, error, filters } = useSelector((state) => state.items);
  const { categories } = useSelector((state) => state.categories);
  const { suppliers } = useSelector((state) => state.suppliers);
  const { execute, loading: formLoading } = useApiCall();

  // Local Search Input state for debouncing
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 300);

  // Modals/Forms State
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    supplierId: '',
    sku: '',
    price: '',
    quantity: '',
    minQuantity: '',
    description: ''
  });
  const [validationError, setValidationError] = useState('');

  // Load items and linked resources
  const loadData = () => {
    dispatch(fetchItems(filters));
    dispatch(fetchCategories());
    dispatch(fetchSuppliers());
  };

  useEffect(() => {
    loadData();
  }, [dispatch, filters.categoryId, filters.supplierId, filters.status]);

  // Handle Search Input Debounce
  useEffect(() => {
    dispatch(setItemFilter({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  // Keep search sync when filters reset
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  // Execute manual search refetches when the final search queries alter
  useEffect(() => {
    dispatch(fetchItems(filters));
  }, [filters.search]);

  const handleOpenModal = (item = null) => {
    setValidationError('');
    
    // Check if categories or suppliers exist first
    if (categories.length === 0 || suppliers.length === 0) {
      alert('You must create at least one Category and one Supplier before adding products.');
      return;
    }

    if (item) {
      setEditId(item.id);
      setFormData({
        name: item.name,
        categoryId: item.categoryId,
        supplierId: item.supplierId,
        sku: item.sku,
        price: item.price,
        quantity: item.quantity,
        minQuantity: item.minQuantity,
        description: item.description || ''
      });
    } else {
      setEditId(null);
      setFormData({
        name: '',
        categoryId: categories[0]?.id || '',
        supplierId: suppliers[0]?.id || '',
        sku: '',
        price: '',
        quantity: '0',
        minQuantity: '5',
        description: ''
      });
    }
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditId(null);
    setValidationError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    const { name, categoryId, supplierId, sku, price, quantity, minQuantity } = formData;

    if (!name || name.trim() === '') return setValidationError('Product name is required');
    if (!categoryId) return setValidationError('Category link is required');
    if (!supplierId) return setValidationError('Supplier link is required');
    if (!sku || sku.trim() === '') return setValidationError('SKU stock keep code is required');
    if (price === '' || Number(price) < 0) return setValidationError('Price must be a valid positive number');
    if (quantity === '' || Number(quantity) < 0) return setValidationError('Quantity must be a positive integer');
    if (minQuantity === '' || Number(minQuantity) < 0) return setValidationError('Minimum alert threshold is required');

    const formattedData = {
      ...formData,
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      minQuantity: parseInt(minQuantity, 10)
    };

    if (editId) {
      const res = await execute(
        editItem({ id: editId, itemData: formattedData }),
        'Inventory item updated successfully'
      );
      if (res.success) {
        handleCloseModal();
        dispatch(fetchItems(filters)); // Refetch list in case filter impacts
      }
    } else {
      const res = await execute(
        addItem(formattedData),
        'Inventory item added successfully'
      );
      if (res.success) {
        handleCloseModal();
        dispatch(fetchItems(filters));
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      const res = await execute(
        removeItem(id),
        'Item deleted from catalog'
      );
      if (res.success) {
        dispatch(fetchItems(filters));
      }
    }
  };

  const handleFilterChange = (field, value) => {
    dispatch(setItemFilter({ [field]: value }));
  };

  const handleResetFilters = () => {
    dispatch(resetItemFilters());
  };

  if (loading && items.length === 0) {
    return <LoadingState message="Fetching current warehouse stocks..." />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Package className="w-8 h-8 text-primary-500" />
            Inventory Catalog
          </h1>
          <p className="text-slate-400 mt-1 text-sm font-medium">Browse, filter, edit, and keep track of warehouse items and SKUs.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 active:bg-primary-700 text-white text-sm font-semibold rounded-xl transition duration-200 shadow-lg shadow-primary-500/10"
        >
          <Plus className="w-4 h-4" />
          Add Catalog Item
        </button>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-4 bg-red-500/15 border border-red-500/25 rounded-xl flex items-start gap-3 text-red-400 text-sm animate-pulse">
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Error:</span> {error}
          </div>
        </div>
      )}

      {/* Modern Search and Filters bar */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 border border-slate-800 shadow-xl">
        
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by SKU or name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
          />
        </div>

        {/* Categories Select */}
        <div>
          <select
            value={filters.categoryId}
            onChange={(e) => handleFilterChange('categoryId', e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Suppliers Select */}
        <div>
          <select
            value={filters.supplierId}
            onChange={(e) => handleFilterChange('supplierId', e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
          >
            <option value="all">All Suppliers</option>
            {suppliers.map(sup => (
              <option key={sup.id} value={sup.id}>{sup.name}</option>
            ))}
          </select>
        </div>

        {/* Stock Warnings filter */}
        <div className="flex gap-2">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="flex-1 px-3 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-300 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
          >
            <option value="">All Stock Healths</option>
            <option value="normal">Healthy Stock</option>
            <option value="low">Low Stock Warning</option>
            <option value="out">Out of Stock</option>
          </select>
          
          <button
            onClick={handleResetFilters}
            title="Reset Filters"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition duration-200"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Catalog Table */}
      {items.length > 0 ? (
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Product Details</th>
                  <th className="py-4 px-6">SKU / Code</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Quantity</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-center w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                {items.map((item) => {
                  const catName = categories.find(c => c.id === item.categoryId)?.name || 'Unknown';
                  const isLow = item.quantity <= item.minQuantity && item.quantity > 0;
                  const isOut = item.quantity === 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/20 transition duration-150">
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-semibold text-slate-200">{item.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{catName}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-primary-400 font-semibold uppercase">
                        {item.sku}
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-200">
                        ${item.price.toFixed(2)}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold">{item.quantity}</span>
                        <span className="text-slate-500 text-xs font-normal"> / alert at {item.minQuantity}</span>
                      </td>
                      <td className="py-4 px-6">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="w-3 h-3 animate-bounce" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Healthy
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleOpenModal(item)}
                            title="Edit details"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition duration-150"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            title="Delete item"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition duration-150"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-900/30 px-6 py-3 border-t border-slate-850 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {items.length} active inventory items</span>
            <span>Real-time warehouse sync</span>
          </div>
        </div>
      ) : (
        <EmptyState 
          title="No Products Matching Filters" 
          description="Try modifying search queries, selections, or create a brand new warehouse product."
          actionLabel="Create Catalog Item"
          onAction={() => handleOpenModal()}
        />
      )}

      {/* Dynamic Item Form Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl glass-panel border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-scaleUp">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/60">
              <h2 className="text-lg font-bold text-slate-200">
                {editId ? 'Update Stock Item' : 'New Stock Item'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {validationError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium">
                  {validationError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                
                {/* Product Name */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., ThinkPad Carbon X1"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  />
                </div>

                {/* SKU Code */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    SKU Code *
                  </label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleInputChange}
                    placeholder="SKU-XYZ-123"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150 uppercase"
                    required
                  />
                </div>

                {/* Category Links */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Category *
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Supplier Links */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Supplier *
                  </label>
                  <select
                    name="supplierId"
                    value={formData.supplierId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  >
                    {suppliers.map(sup => (
                      <option key={sup.id} value={sup.id}>{sup.name}</option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Unit Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="99.99"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Initial Stock Count *
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="25"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  />
                </div>

                {/* Min Quantity Warning alert threshold */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Low Stock Threshold *
                  </label>
                  <input
                    type="number"
                    name="minQuantity"
                    value={formData.minQuantity}
                    onChange={handleInputChange}
                    placeholder="5"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                    required
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Provide description details for SKU catalog indexing..."
                    rows="2"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150 resize-none"
                  />
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 active:bg-primary-700 text-white text-sm font-semibold shadow-lg shadow-primary-600/10 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {formLoading ? 'Saving...' : editId ? 'Save Changes' : 'Create Item'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default ItemList;
