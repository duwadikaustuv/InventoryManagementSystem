/**
 * @file itemSlice.js
 * @description Redux Toolkit slice managing Inventory Items and Dashboard stats.
 * @date 24 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Centralizes items, filters, and dashboard data. Since the dashboard relies on item stats,
 *   housing both here keeps cross-slice dependencies minimal.
 * - Handles filtering states inside Redux so filters persist across views (standard SPA UX).
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import itemService from '../../services/itemService';

// Async Thunk: Fetch all items with query parameters
export const fetchItems = createAsyncThunk(
  'items/fetchAll',
  async (filters, { rejectWithValue }) => {
    try {
      const response = await itemService.getAllItems(filters);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch inventory items');
    }
  }
);

// Async Thunk: Create item
export const addItem = createAsyncThunk(
  'items/add',
  async (itemData, { rejectWithValue }) => {
    try {
      const response = await itemService.createItem(itemData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add item');
    }
  }
);

// Async Thunk: Update item
export const editItem = createAsyncThunk(
  'items/edit',
  async ({ id, itemData }, { rejectWithValue }) => {
    try {
      const response = await itemService.updateItem(id, itemData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update item');
    }
  }
);

// Async Thunk: Delete item
export const removeItem = createAsyncThunk(
  'items/remove',
  async (id, { rejectWithValue }) => {
    try {
      await itemService.deleteItem(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete item');
    }
  }
);

// Async Thunk: Fetch Dashboard Stats
export const fetchDashboard = createAsyncThunk(
  'items/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await itemService.getDashboardStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch dashboard statistics');
    }
  }
);

const initialState = {
  items: [],
  dashboardStats: {
    totalItems: 0,
    totalCategories: 0,
    totalSuppliers: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalInventoryValue: 0,
    lowStockItems: []
  },
  loading: false,
  dashboardLoading: false,
  error: null,
  filters: {
    search: '',
    categoryId: 'all',
    supplierId: 'all',
    status: ''
  }
};

const itemSlice = createSlice({
  name: 'items',
  initialState,
  reducers: {
    setItemFilter: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload
      };
    },
    resetItemFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearItemError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Items
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Item
      .addCase(addItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(addItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Edit Item
      .addCase(editItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editItem.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(editItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Remove Item
      .addCase(removeItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
      })
      .addCase(removeItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Dashboard
      .addCase(fetchDashboard.pending, (state) => {
        state.dashboardLoading = true;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.error = action.payload;
      });
  }
});

export const { setItemFilter, resetItemFilters, clearItemError } = itemSlice.actions;
export default itemSlice.reducer;
