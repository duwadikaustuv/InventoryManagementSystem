/**
 * @file supplierSlice.js
 * @description Redux Toolkit slice managing Supplier states.
 * @date 24 July 2025
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import supplierService from '../../services/supplierService';

// Async Thunk: Fetch all suppliers
export const fetchSuppliers = createAsyncThunk(
  'suppliers/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await supplierService.getAllSuppliers();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch suppliers');
    }
  }
);

// Async Thunk: Create supplier
export const addSupplier = createAsyncThunk(
  'suppliers/add',
  async (supplierData, { rejectWithValue }) => {
    try {
      const response = await supplierService.createSupplier(supplierData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to add supplier');
    }
  }
);

// Async Thunk: Update supplier
export const editSupplier = createAsyncThunk(
  'suppliers/edit',
  async ({ id, supplierData }, { rejectWithValue }) => {
    try {
      const response = await supplierService.updateSupplier(id, supplierData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update supplier');
    }
  }
);

// Async Thunk: Delete supplier
export const removeSupplier = createAsyncThunk(
  'suppliers/remove',
  async (id, { rejectWithValue }) => {
    try {
      await supplierService.deleteSupplier(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete supplier');
    }
  }
);

const initialState = {
  suppliers: [],
  loading: false,
  error: null,
};

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {
    clearSupplierError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Suppliers
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        state.suppliers = action.payload;
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Supplier
      .addCase(addSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSupplier.fulfilled, (state, action) => {
        state.loading = false;
        state.suppliers.push(action.payload);
      })
      .addCase(addSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Edit Supplier
      .addCase(editSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editSupplier.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.suppliers.findIndex(sup => sup.id === action.payload.id);
        if (index !== -1) {
          state.suppliers[index] = action.payload;
        }
      })
      .addCase(editSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Remove Supplier
      .addCase(removeSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeSupplier.fulfilled, (state, action) => {
        state.loading = false;
        state.suppliers = state.suppliers.filter(sup => sup.id !== action.payload);
      })
      .addCase(removeSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearSupplierError } = supplierSlice.actions;
export default supplierSlice.reducer;
