/**
 * @file CategoryList.jsx
 * @description Category CRUD management page featuring a data grid table, details summary, and inline dynamic form modal overlay.
 * @date 25 July 2025
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchCategories, 
  addCategory, 
  editCategory, 
  removeCategory 
} from '../store/slices/categorySlice';
import useApiCall from '../hooks/useApiCall';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  FolderTree, 
  Info 
} from 'lucide-react';

export const CategoryList = () => {
  const dispatch = useDispatch();
  const { categories, loading, error } = useSelector((state) => state.categories);
  const { execute, loading: formLoading } = useApiCall();

  // Modals/Forms State
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [validationError, setValidationError] = useState('');

  const loadCategories = () => {
    dispatch(fetchCategories());
  };

  useEffect(() => {
    loadCategories();
  }, [dispatch]);

  const handleOpenModal = (category = null) => {
    setValidationError('');
    if (category) {
      setEditId(category.id);
      setFormData({ name: category.name, description: category.description || '' });
    } else {
      setEditId(null);
      setFormData({ name: '', description: '' });
    }
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditId(null);
    setFormData({ name: '', description: '' });
    setValidationError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.name || formData.name.trim() === '') {
      setValidationError('Category name is required');
      return;
    }

    if (editId) {
      const res = await execute(
        editCategory({ id: editId, categoryData: formData }),
        'Category updated successfully'
      );
      if (res.success) handleCloseModal();
    } else {
      const res = await execute(
        addCategory(formData),
        'Category created successfully'
      );
      if (res.success) handleCloseModal();
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category? This operation is irreversible.')) {
      await execute(
        removeCategory(id),
        'Category deleted successfully'
      );
    }
  };

  if (loading && categories.length === 0) {
    return <LoadingState message="Fetching system categories..." />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <FolderTree className="w-8 h-8 text-primary-500" />
            Categories
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Organize and group your inventory items by department or type.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 active:bg-primary-700 text-white text-sm font-semibold rounded-xl transition duration-200 shadow-lg shadow-primary-500/10"
        >
          <Plus className="w-4 h-4" />
          Add Category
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

      {/* Table Data View */}
      {categories.length > 0 ? (
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Category Name</th>
                  <th className="py-4 px-6">Description</th>
                  <th className="py-4 px-6 text-center w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-800/20 transition duration-150 group">
                    <td className="py-4 px-6 font-semibold text-slate-200">
                      {cat.name}
                    </td>
                    <td className="py-4 px-6 text-slate-400 max-w-sm truncate">
                      {cat.description || <span className="text-slate-600 italic">No description provided</span>}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleOpenModal(cat)}
                          title="Edit category details"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition duration-150"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
                          title="Delete category"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition duration-150"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-900/30 px-6 py-3 border-t border-slate-850 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {categories.length} categories</span>
            <span>Active database logs</span>
          </div>
        </div>
      ) : (
        <EmptyState 
          title="No Categories Configured" 
          description="Grouping products helps filter stocks. Create your first category above."
          actionLabel="Create Category"
          onAction={() => handleOpenModal()}
        />
      )}

      {/* Dynamic Form Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md glass-panel border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/60">
              <h2 className="text-lg font-bold text-slate-200">
                {editId ? 'Update Category' : 'Create New Category'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Form Validation Alert */}
              {validationError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium">
                  {validationError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Electronic Hardware"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Optional details about this grouping category..."
                  rows="3"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150 resize-none"
                />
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
                  {formLoading ? 'Saving...' : editId ? 'Save Changes' : 'Create Category'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryList;
