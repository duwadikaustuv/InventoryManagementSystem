/**
 * @file Dashboard.jsx
 * @description Main dashboard home component containing summary KPI cards, stock alert trackers, and navigation quick links.
 * @date 25 July 2025
 */

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard } from '../store/slices/itemSlice';
import useApiCall from '../hooks/useApiCall';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { 
  Package, 
  FolderTree, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  ShieldAlert, 
  ArrowRight 
} from 'lucide-react';

export const Dashboard = ({ setActiveTab }) => {
  const dispatch = useDispatch();
  const { dashboardStats, dashboardLoading, error } = useSelector((state) => state.items);
  const { execute } = useApiCall();

  const loadDashboardData = () => {
    execute(fetchDashboard());
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (dashboardLoading) {
    return <LoadingState message="Loading dashboard statistics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboardData} />;
  }

  const {
    totalItems,
    totalCategories,
    totalSuppliers,
    lowStockCount,
    outOfStockCount,
    totalInventoryValue,
    lowStockItems
  } = dashboardStats;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">System Overview</h1>
        <p className="text-slate-400 mt-1.5 text-sm">Real-time indicators of your system inventory levels and alerts.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {/* Total Inventory Value */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 transition-glow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300">
            <TrendingUp className="w-24 h-24 text-primary-500" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Value</p>
              <h3 className="text-3xl font-bold text-slate-100 mt-2">${totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <p className="text-slate-500 text-xs mt-4">Based on current pricing & quantities</p>
        </div>

        {/* Total Stock Items */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 transition-glow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300">
            <Package className="w-24 h-24 text-primary-500" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Items</p>
              <h3 className="text-3xl font-bold text-slate-100 mt-2">{totalItems}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400">
              <Package className="w-6 h-6" />
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('items')}
            className="flex items-center gap-1 text-primary-400 hover:text-primary-300 text-xs font-semibold mt-4 transition duration-200"
          >
            Manage Items <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Low Stock Indicators */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 transition-glow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300">
            <AlertTriangle className="w-24 h-24 text-amber-500" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Low Stock Warnings</p>
              <h3 className="text-3xl font-bold text-amber-500 mt-2">{lowStockCount}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <p className="text-slate-500 text-xs mt-4">Items below minimum threshold levels</p>
        </div>

        {/* Out of Stock Indicators */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 transition-glow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition duration-300">
            <ShieldAlert className="w-24 h-24 text-red-500" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Out of Stock</p>
              <h3 className="text-3xl font-bold text-red-500 mt-2">{outOfStockCount}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
          </div>
          <p className="text-slate-500 text-xs mt-4">Critical replenishment required</p>
        </div>

      </div>

      {/* Main Grid: Low Stock Alert List & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Low Stock Alerts */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-200">Critical Stock Alerts</h2>
          </div>
          
          {lowStockItems && lowStockItems.length > 0 ? (
            <div className="divide-y divide-slate-800 overflow-y-auto max-h-[300px] pr-2 space-y-1">
              {lowStockItems.map((item) => (
                <div key={item.id} className="py-4 flex justify-between items-center group">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-slate-300 group-hover:text-slate-200 transition duration-150">{item.name}</p>
                    <p className="text-xs text-slate-500">Threshold: {item.minQuantity} units</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                      item.quantity === 0 
                        ? 'bg-red-500/15 text-red-400 border border-red-500/20' 
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                    }`}>
                      {item.quantity === 0 ? 'Out of stock' : `${item.quantity} units left`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-500">
              <Package className="w-10 h-10 mb-3 text-slate-600" />
              <p className="text-sm">All products are healthy. Zero warnings detected.</p>
            </div>
          )}
        </div>

        {/* Categories, Suppliers Summary & Shortcuts */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-200 mb-6">Database Statistics</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 transition duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300">Categories</h4>
                    <p className="text-xs text-slate-500">Resource Collections</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-slate-200">{totalCategories}</span>
                  <button 
                    onClick={() => setActiveTab('categories')}
                    className="block text-[10px] text-primary-400 hover:underline mt-0.5"
                  >
                    View list
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 transition duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300">Suppliers</h4>
                    <p className="text-xs text-slate-500">Distributors linked</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-slate-200">{totalSuppliers}</span>
                  <button 
                    onClick={() => setActiveTab('suppliers')}
                    className="block text-[10px] text-primary-400 hover:underline mt-0.5"
                  >
                    View list
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 mt-6">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTab('items')}
                className="py-2.5 px-3 bg-primary-600/15 hover:bg-primary-600/30 text-primary-400 hover:text-primary-300 text-xs font-bold rounded-lg border border-primary-500/10 text-center transition duration-200"
              >
                Add Inventory Item
              </button>
              <button 
                onClick={() => setActiveTab('categories')}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-200 text-xs font-bold rounded-lg text-center transition duration-200"
              >
                New Category
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
