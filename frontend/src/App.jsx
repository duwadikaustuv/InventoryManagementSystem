/**
 * @file App.jsx
 * @description Root Application component featuring a premium responsive glassmorphic dashboard layout with side menus,
 *              a unified notification toaster, and dynamic state-driven view swapping.
 * @date 2 August 2025
 */

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  toggleSidebar, 
  setSidebarOpen, 
  clearNotification 
} from './store/slices/uiSlice';
import Dashboard from './components/Dashboard';
import CategoryList from './components/CategoryList';
import ItemList from './components/ItemList';
import SupplierList from './components/SupplierList';
import { 
  LayoutDashboard, 
  FolderTree, 
  Package, 
  Users, 
  Menu, 
  X, 
  Database,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

export const App = () => {
  const dispatch = useDispatch();
  const { sidebarOpen, notification } = useSelector((state) => state.ui);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Automatically dismiss notifications after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        dispatch(clearNotification());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification, dispatch]);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'items', label: 'Inventory Items', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'suppliers', label: 'Supply Partners', icon: Users },
  ];

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    dispatch(setSidebarOpen(false)); // Auto close sidebar on mobile
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'items':
        return <ItemList />;
      case 'categories':
        return <CategoryList />;
      case 'suppliers':
        return <SupplierList />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] flex text-slate-100 antialiased font-sans">
      
      {/* 1. NOTIFICATION TOASTER SYSTEM */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 animate-slideIn">
          <div className={`flex items-center gap-3.5 px-5 py-4 rounded-2xl shadow-2xl backdrop-blur-md border ${
            notification.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
              : notification.type === 'error'
              ? 'bg-red-500/10 border-red-500/20 text-red-400'
              : 'bg-primary-500/10 border-primary-500/20 text-primary-400'
          }`}>
            {notification.type === 'success' && <CheckCircle className="w-5 h-5 shrink-0" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5 shrink-0" />}
            {notification.type === 'info' && <Info className="w-5 h-5 shrink-0" />}
            
            <p className="text-sm font-semibold tracking-wide pr-6">{notification.message}</p>
            
            <button 
              onClick={() => dispatch(clearNotification())}
              className="text-slate-400 hover:text-slate-100 transition p-1 hover:bg-slate-800/40 rounded-lg shrink-0 ml-auto"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. SIDEBAR NAVIGATION - DESKTOP & MOBILE */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0a0f1d]/90 backdrop-blur-lg border-r border-slate-850 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div>
          {/* Logo Brand Header */}
          <div className="h-20 px-6 border-b border-slate-850 flex items-center gap-3.5 bg-slate-900/25">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white">StockPulse</h2>
              <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest">Enterprise IMS</p>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="lg:hidden ml-auto p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links list */}
          <nav className="p-4 space-y-1.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition duration-150 ${
                    isActive 
                      ? 'bg-primary-600/10 text-primary-400 border-l-4 border-primary-500 shadow-inner' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-4 border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary-400' : 'text-slate-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer brand panel */}
        <div className="p-4 border-t border-slate-850 bg-slate-900/10">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/40">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-400 text-xs uppercase">
              AG
            </div>
            <div className="truncate">
              <h4 className="text-xs font-bold text-slate-200 truncate">Administrator</h4>
              <p className="text-[10px] text-slate-500">Systems Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* 3. MAIN DASHBOARD CONTENT AREA */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        
        {/* Header bar */}
        <header className="h-20 border-b border-slate-850 px-6 flex items-center justify-between bg-[#0a0f1d]/40 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-xl transition duration-150 focus:outline-none"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Local Database Server: Connected
            </div>
          </div>

          <div className="flex items-center gap-4 text-slate-400 text-xs font-medium">
            <span>Date: 2 August 2025</span>
          </div>
        </header>

        {/* Main Content Swap View */}
        <main className="p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>

    </div>
  );
};

export default App;
