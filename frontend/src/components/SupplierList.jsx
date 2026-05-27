/**
 * @file SupplierList.jsx
 * @description Supplier CRUD administration panel containing distributor profile cards, contact points, and configuration modals.
 * @date 25 July 2025
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchSuppliers, 
  addSupplier, 
  editSupplier, 
  removeSupplier 
} from '../store/slices/supplierSlice';
import useApiCall from '../hooks/useApiCall';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  X, 
  Users, 
  Mail, 
  Phone, 
  MapPin, 
  Info 
} from 'lucide-react';

export const SupplierList = () => {
  const dispatch = useDispatch();
  const { suppliers, loading, error } = useSelector((state) => state.suppliers);
  const { execute, loading: formLoading } = useApiCall();

  // Modals/Forms State
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [validationError, setValidationError] = useState('');

  const loadSuppliers = () => {
    dispatch(fetchSuppliers());
  };

  useEffect(() => {
    loadSuppliers();
  }, [dispatch]);

  const handleOpenModal = (supplier = null) => {
    setValidationError('');
    if (supplier) {
      setEditId(supplier.id);
      setFormData({
        name: supplier.name,
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || ''
      });
    } else {
      setEditId(null);
      setFormData({ name: '', email: '', phone: '', address: '' });
    }
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditId(null);
    setFormData({ name: '', email: '', phone: '', address: '' });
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
      setValidationError('Supplier name is required');
      return;
    }

    if (editId) {
      const res = await execute(
        editSupplier({ id: editId, supplierData: formData }),
        'Supplier profile updated successfully'
      );
      if (res.success) handleCloseModal();
    } else {
      const res = await execute(
        addSupplier(formData),
        'Supplier profile added successfully'
      );
      if (res.success) handleCloseModal();
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this supplier?')) {
      await execute(
        removeSupplier(id),
        'Supplier removed successfully'
      );
    }
  };

  if (loading && suppliers.length === 0) {
    return <LoadingState message="Fetching supply partners list..." />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
            <Users className="w-8 h-8 text-primary-500" />
            Supply Partners
          </h1>
          <p className="text-slate-400 mt-1 text-sm font-medium">Manage corporate distributors, supply pathways, and contact profiles.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 active:bg-primary-700 text-white text-sm font-semibold rounded-xl transition duration-200 shadow-lg shadow-primary-500/10"
        >
          <Plus className="w-4 h-4" />
          Add Supplier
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

      {/* Grid of Suppliers profiles */}
      {suppliers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {suppliers.map((sup) => (
            <div 
              key={sup.id} 
              className="glass-panel glass-panel-hover rounded-2xl p-6 transition-glow flex flex-col justify-between border border-slate-800 shadow-lg group relative"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center font-bold text-lg shrink-0 uppercase">
                    {sup.name.substring(0, 2)}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-1.5 opacity-80 group-hover:opacity-100 transition duration-150">
                    <button
                      onClick={() => handleOpenModal(sup)}
                      title="Edit Supplier"
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition duration-150"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(sup.id)}
                      title="Delete Supplier"
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition duration-150"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Info details */}
                <h3 className="text-base font-bold text-slate-200 truncate mb-4">{sup.name}</h3>
                
                <div className="space-y-3 text-xs text-slate-400 border-t border-slate-850 pt-4">
                  
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate hover:text-slate-300 transition duration-150">
                      {sup.email || <span className="text-slate-600 italic">No email added</span>}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="hover:text-slate-300 transition duration-150">
                      {sup.phone || <span className="text-slate-600 italic">No contact phone</span>}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-2 hover:text-slate-300 transition duration-150 leading-relaxed">
                      {sup.address || <span className="text-slate-600 italic">No address cataloged</span>}
                    </span>
                  </div>

                </div>
              </div>
              
              <div className="mt-5 pt-3 border-t border-slate-850 flex items-center justify-between text-[10px] text-slate-500">
                <span>ID: {sup.id}</span>
                <span className="font-semibold text-primary-500 uppercase tracking-wider">Verified Distributor</span>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <EmptyState 
          title="No Suppliers Active" 
          description="Catalog items require supplier linking. Register your first supplier above."
          actionLabel="Register Supplier"
          onAction={() => handleOpenModal()}
        />
      )}

      {/* Dynamic Supplier Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md glass-panel border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-scaleUp">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/60">
              <h2 className="text-lg font-bold text-slate-200">
                {editId ? 'Update Supplier Profile' : 'Register New Supplier'}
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

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Company / Supplier Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Prime Distributors Ltd"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Contact Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="sales@primedist.com"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Contact Telephone
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 019-2834"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-primary-500 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500/30 transition duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Corporate HQ Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="123 Warehousing Sector, Logistics Hub, NY"
                  rows="2.5"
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
                  {formLoading ? 'Registering...' : editId ? 'Save Changes' : 'Register Supplier'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierList;
