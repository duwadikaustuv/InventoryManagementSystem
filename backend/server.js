/**
 * @file server.js
 * @description In-memory full-stack backend for Inventory Management System.
 * @date 20 July 2025
 * @author Antigravity
 * 
 * WHY THIS PATTERN IS USED:
 * - We use Express for setting up light, clean APIs.
 * - In-memory arrays simulate database collections, keeping the code zero-dependency for DB setups while retaining data.
 * - A latency middleware is added to simulate real-world conditions (300ms delay) so the frontend loading states can be tested.
 * - Uniform payload format `{ success, data, message }` guarantees predictable frontend API integration.
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so our React frontend on port 5173 can query the API
app.use(cors());
app.use(express.json());

// Simulated Latency Middleware (300ms) to mock real-world network requests
app.use((req, res, next) => {
  setTimeout(next, 300);
});

// ==========================================
// IN-MEMORY DATABASE STRUCTURE
// ==========================================
let categories = [
  { id: 'cat-1', name: 'Electronics', description: 'Gadgets, devices, and computer hardware' },
  { id: 'cat-2', name: 'Furniture', description: 'Office desks, chairs, and shelving units' },
  { id: 'cat-3', name: 'Office Supplies', description: 'Stationery, paper products, and writing tools' }
];

let suppliers = [
  { id: 'sup-1', name: 'TechCorp Solutions', email: 'sales@techcorp.com', phone: '123-456-7890', address: '123 Silicon Valley Way' },
  { id: 'sup-2', name: 'Comfort Design Ltd', email: 'info@comfortdesign.com', phone: '987-654-3210', address: '456 Oakwood Ave' },
  { id: 'sup-3', name: 'Global Stationers', email: 'orders@globalstat.com', phone: '555-019-2834', address: '789 Paper Street' }
];

let items = [
  { 
    id: 'item-1', 
    name: 'ThinkPad L14', 
    categoryId: 'cat-1', 
    supplierId: 'sup-1', 
    sku: 'SKU-TP-L14', 
    price: 950.00, 
    quantity: 15, 
    minQuantity: 5, 
    description: 'Lenovo ThinkPad L14 Gen 3 Laptop' 
  },
  { 
    id: 'item-2', 
    name: 'Ergonomic Desk Chair', 
    categoryId: 'cat-2', 
    supplierId: 'sup-2', 
    sku: 'SKU-EDC-01', 
    price: 250.00, 
    quantity: 3, 
    minQuantity: 5, 
    description: 'High-back ergonomic mesh chair with lumbar support' 
  },
  { 
    id: 'item-3', 
    name: 'Notebooks Pack (10)', 
    categoryId: 'cat-3', 
    supplierId: 'sup-3', 
    sku: 'SKU-NB-10P', 
    price: 15.00, 
    quantity: 50, 
    minQuantity: 12, 
    description: 'Ruled A4 spiral notebooks pack' 
  }
];

// Helper to generate unique IDs
const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

// Standard API response formatter helper
const sendResponse = (res, statusCode, success, data, message) => {
  return res.status(statusCode).json({
    success,
    data,
    message
  });
};

// ==========================================
// DASHBOARD ENDPOINT
// ==========================================
app.get('/api/dashboard', (req, res, next) => {
  try {
    const totalItems = items.length;
    const totalCategories = categories.length;
    const totalSuppliers = suppliers.length;
    
    // Low stock warning if item quantity is less than or equal to minQuantity
    const lowStockItems = items.filter(item => item.quantity <= item.minQuantity);
    const outOfStockItems = items.filter(item => item.quantity === 0);
    const totalInventoryValue = items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

    const stats = {
      totalItems,
      totalCategories,
      totalSuppliers,
      lowStockCount: lowStockItems.length,
      outOfStockCount: outOfStockItems.length,
      totalInventoryValue: parseFloat(totalInventoryValue.toFixed(2)),
      lowStockItems: lowStockItems.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        minQuantity: item.minQuantity
      }))
    };

    sendResponse(res, 200, true, stats, 'Dashboard statistics fetched successfully');
  } catch (error) {
    next(error);
  }
});

// ==========================================
// CATEGORIES ENDPOINTS
// ==========================================

// GET all categories
app.get('/api/categories', (req, res, next) => {
  try {
    sendResponse(res, 200, true, categories, 'Categories fetched successfully');
  } catch (error) {
    next(error);
  }
});

// POST create category
app.post('/api/categories', (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || name.trim() === '') {
      return sendResponse(res, 400, false, null, 'Category name is required');
    }

    const nameExists = categories.some(cat => cat.name.toLowerCase() === name.trim().toLowerCase());
    if (nameExists) {
      return sendResponse(res, 400, false, null, 'Category with this name already exists');
    }

    const newCategory = {
      id: generateId('cat'),
      name: name.trim(),
      description: description ? description.trim() : ''
    };

    categories.push(newCategory);
    sendResponse(res, 201, true, newCategory, 'Category created successfully');
  } catch (error) {
    next(error);
  }
});

// PUT update category
app.put('/api/categories/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const index = categories.findIndex(cat => cat.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Category not found');
    }

    if (!name || name.trim() === '') {
      return sendResponse(res, 400, false, null, 'Category name is required');
    }

    const nameExists = categories.some(cat => cat.id !== id && cat.name.toLowerCase() === name.trim().toLowerCase());
    if (nameExists) {
      return sendResponse(res, 400, false, null, 'Another category with this name already exists');
    }

    categories[index] = {
      ...categories[index],
      name: name.trim(),
      description: description ? description.trim() : ''
    };

    sendResponse(res, 200, true, categories[index], 'Category updated successfully');
  } catch (error) {
    next(error);
  }
});

// DELETE category
app.delete('/api/categories/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const index = categories.findIndex(cat => cat.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Category not found');
    }

    // Check if category is currently referenced by any items
    const hasItems = items.some(item => item.categoryId === id);
    if (hasItems) {
      return sendResponse(res, 400, false, null, 'Cannot delete category because it is currently linked to items');
    }

    const deletedCategory = categories[index];
    categories.splice(index, 1);
    sendResponse(res, 200, true, deletedCategory, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
});

// ==========================================
// SUPPLIERS ENDPOINTS
// ==========================================

// GET all suppliers
app.get('/api/suppliers', (req, res, next) => {
  try {
    sendResponse(res, 200, true, suppliers, 'Suppliers fetched successfully');
  } catch (error) {
    next(error);
  }
});

// POST create supplier
app.post('/api/suppliers', (req, res, next) => {
  try {
    const { name, email, phone, address } = req.body;
    if (!name || name.trim() === '') {
      return sendResponse(res, 400, false, null, 'Supplier name is required');
    }

    const newSupplier = {
      id: generateId('sup'),
      name: name.trim(),
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      address: address ? address.trim() : ''
    };

    suppliers.push(newSupplier);
    sendResponse(res, 201, true, newSupplier, 'Supplier created successfully');
  } catch (error) {
    next(error);
  }
});

// PUT update supplier
app.put('/api/suppliers/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address } = req.body;

    const index = suppliers.findIndex(sup => sup.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Supplier not found');
    }

    if (!name || name.trim() === '') {
      return sendResponse(res, 400, false, null, 'Supplier name is required');
    }

    suppliers[index] = {
      ...suppliers[index],
      name: name.trim(),
      email: email ? email.trim() : '',
      phone: phone ? phone.trim() : '',
      address: address ? address.trim() : ''
    };

    sendResponse(res, 200, true, suppliers[index], 'Supplier updated successfully');
  } catch (error) {
    next(error);
  }
});

// DELETE supplier
app.delete('/api/suppliers/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const index = suppliers.findIndex(sup => sup.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Supplier not found');
    }

    // Check if supplier is currently referenced by any items
    const hasItems = items.some(item => item.supplierId === id);
    if (hasItems) {
      return sendResponse(res, 400, false, null, 'Cannot delete supplier because it is currently linked to items');
    }

    const deletedSupplier = suppliers[index];
    suppliers.splice(index, 1);
    sendResponse(res, 200, true, deletedSupplier, 'Supplier deleted successfully');
  } catch (error) {
    next(error);
  }
});

// ==========================================
// ITEMS ENDPOINTS (with Search & Category Filters)
// ==========================================

// GET items with filtering and search
app.get('/api/items', (req, res, next) => {
  try {
    const { search, categoryId, supplierId, status } = req.query;
    let filteredItems = [...items];

    // Filter by text search (name or SKU)
    if (search && search.trim() !== '') {
      const searchLower = search.trim().toLowerCase();
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(searchLower) || 
        item.sku.toLowerCase().includes(searchLower)
      );
    }

    // Filter by Category
    if (categoryId && categoryId !== 'all') {
      filteredItems = filteredItems.filter(item => item.categoryId === categoryId);
    }

    // Filter by Supplier
    if (supplierId && supplierId !== 'all') {
      filteredItems = filteredItems.filter(item => item.supplierId === supplierId);
    }

    // Filter by Stock Status
    if (status) {
      if (status === 'low') {
        filteredItems = filteredItems.filter(item => item.quantity <= item.minQuantity && item.quantity > 0);
      } else if (status === 'out') {
        filteredItems = filteredItems.filter(item => item.quantity === 0);
      } else if (status === 'normal') {
        filteredItems = filteredItems.filter(item => item.quantity > item.minQuantity);
      }
    }

    sendResponse(res, 200, true, filteredItems, 'Items fetched successfully');
  } catch (error) {
    next(error);
  }
});

// POST create item
app.post('/api/items', (req, res, next) => {
  try {
    const { name, categoryId, supplierId, sku, price, quantity, minQuantity, description } = req.body;
    
    // Validations
    if (!name || name.trim() === '') return sendResponse(res, 400, false, null, 'Item name is required');
    if (!categoryId) return sendResponse(res, 400, false, null, 'Category ID is required');
    if (!supplierId) return sendResponse(res, 400, false, null, 'Supplier ID is required');
    if (!sku || sku.trim() === '') return sendResponse(res, 400, false, null, 'SKU is required');
    if (price === undefined || price < 0) return sendResponse(res, 400, false, null, 'Price must be a positive number');
    if (quantity === undefined || quantity < 0) return sendResponse(res, 400, false, null, 'Quantity must be a positive integer');
    if (minQuantity === undefined || minQuantity < 0) return sendResponse(res, 400, false, null, 'Minimum threshold quantity is required');

    // Confirm category and supplier exist
    const categoryExists = categories.some(cat => cat.id === categoryId);
    if (!categoryExists) return sendResponse(res, 404, false, null, 'Referenced category does not exist');

    const supplierExists = suppliers.some(sup => sup.id === supplierId);
    if (!supplierExists) return sendResponse(res, 404, false, null, 'Referenced supplier does not exist');

    // Confirm SKU is unique
    const skuExists = items.some(item => item.sku.toLowerCase() === sku.trim().toLowerCase());
    if (skuExists) return sendResponse(res, 400, false, null, 'An item with this SKU already exists');

    const newItem = {
      id: generateId('item'),
      name: name.trim(),
      categoryId,
      supplierId,
      sku: sku.trim().toUpperCase(),
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      minQuantity: parseInt(minQuantity, 10),
      description: description ? description.trim() : ''
    };

    items.push(newItem);
    sendResponse(res, 201, true, newItem, 'Inventory item created successfully');
  } catch (error) {
    next(error);
  }
});

// PUT update item
app.put('/api/items/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, categoryId, supplierId, sku, price, quantity, minQuantity, description } = req.body;

    const index = items.findIndex(item => item.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Inventory item not found');
    }

    // Validations
    if (!name || name.trim() === '') return sendResponse(res, 400, false, null, 'Item name is required');
    if (!categoryId) return sendResponse(res, 400, false, null, 'Category ID is required');
    if (!supplierId) return sendResponse(res, 400, false, null, 'Supplier ID is required');
    if (!sku || sku.trim() === '') return sendResponse(res, 400, false, null, 'SKU is required');
    if (price === undefined || price < 0) return sendResponse(res, 400, false, null, 'Price must be a positive number');
    if (quantity === undefined || quantity < 0) return sendResponse(res, 400, false, null, 'Quantity must be a positive integer');
    if (minQuantity === undefined || minQuantity < 0) return sendResponse(res, 400, false, null, 'Minimum threshold quantity is required');

    // Confirm category and supplier exist
    const categoryExists = categories.some(cat => cat.id === categoryId);
    if (!categoryExists) return sendResponse(res, 404, false, null, 'Referenced category does not exist');

    const supplierExists = suppliers.some(sup => sup.id === supplierId);
    if (!supplierExists) return sendResponse(res, 404, false, null, 'Referenced supplier does not exist');

    // Confirm SKU is unique to other items
    const skuExists = items.some(item => item.id !== id && item.sku.toLowerCase() === sku.trim().toLowerCase());
    if (skuExists) return sendResponse(res, 400, false, null, 'Another item with this SKU already exists');

    items[index] = {
      ...items[index],
      name: name.trim(),
      categoryId,
      supplierId,
      sku: sku.trim().toUpperCase(),
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      minQuantity: parseInt(minQuantity, 10),
      description: description ? description.trim() : ''
    };

    sendResponse(res, 200, true, items[index], 'Inventory item updated successfully');
  } catch (error) {
    next(error);
  }
});

// DELETE item
app.delete('/api/items/:id', (req, res, next) => {
  try {
    const { id } = req.params;
    const index = items.findIndex(item => item.id === id);
    if (index === -1) {
      return sendResponse(res, 404, false, null, 'Inventory item not found');
    }

    const deletedItem = items[index];
    items.splice(index, 1);
    sendResponse(res, 200, true, deletedItem, 'Inventory item deleted successfully');
  } catch (error) {
    next(error);
  }
});

// ==========================================
// CENTRAL ERROR HANDLER MIDDLEWARE
// ==========================================
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err);
  sendResponse(
    res, 
    err.status || 500, 
    false, 
    null, 
    err.message || 'An unexpected error occurred in the system'
  );
});

// Start listening
app.listen(PORT, () => {
  console.log(`[SERVER RUNNING]: Inventory Management System backend listening on port ${PORT}`);
});
