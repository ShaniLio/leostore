const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const bcrypt = require('bcryptjs');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

const defaultData = {
  users: [
    {
      id: '1',
      name: 'Admin User',
      email: 'admin@invenpro.com',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      createdAt: new Date().toISOString()
    }
  ],
  products: [
    { id: '1', name: 'Nike Air Max', sku: 'NIK-001', category: 'Shoes', price: 129.99, stock: 45, description: 'Premium running shoes', createdAt: new Date().toISOString() },
    { id: '2', name: 'Samsung Galaxy S24', sku: 'SAM-001', category: 'Electronics', price: 999.00, stock: 12, description: 'Latest flagship phone', createdAt: new Date().toISOString() },
    { id: '3', name: "Levi's 501 Jeans", sku: 'LEV-001', category: 'Clothing', price: 59.99, stock: 78, description: 'Classic straight jeans', createdAt: new Date().toISOString() },
    { id: '4', name: 'Apple AirPods Pro', sku: 'APL-001', category: 'Electronics', price: 249.00, stock: 5, description: 'Noise cancelling earbuds', createdAt: new Date().toISOString() },
    { id: '5', name: 'Adidas Ultraboost', sku: 'ADI-001', category: 'Shoes', price: 180.00, stock: 32, description: 'Performance running shoes', createdAt: new Date().toISOString() },
    { id: '6', name: 'Ray-Ban Aviator', sku: 'RBN-001', category: 'Accessories', price: 154.00, stock: 20, description: 'Classic aviator sunglasses', createdAt: new Date().toISOString() },
    { id: '7', name: 'The Alchemist', sku: 'BOK-001', category: 'Books', price: 14.99, stock: 3, description: 'Paulo Coelho bestseller', createdAt: new Date().toISOString() },
    { id: '8', name: 'Yoga Mat Premium', sku: 'SPT-001', category: 'Sports', price: 39.99, stock: 60, description: 'Non-slip exercise mat', createdAt: new Date().toISOString() },
    { id: '9', name: 'Polo T-Shirt', sku: 'CLT-002', category: 'Clothing', price: 29.99, stock: 95, description: 'Classic polo shirt', createdAt: new Date().toISOString() },
    { id: '10', name: 'Smart Watch Pro', sku: 'ELC-002', category: 'Electronics', price: 299.00, stock: 8, description: 'Health & fitness tracker', createdAt: new Date().toISOString() }
  ],
  customers: [
    { id: '1', firstName: 'Ahmed', lastName: 'Khan', email: 'ahmed.khan@gmail.com', phone: '+92 300 1234567', city: 'Lahore', country: 'Pakistan', createdAt: new Date().toISOString() },
    { id: '2', firstName: 'Sara', lastName: 'Johnson', email: 'sara.j@yahoo.com', phone: '+1 555 234 5678', city: 'New York', country: 'USA', createdAt: new Date().toISOString() },
    { id: '3', firstName: 'Muhammad', lastName: 'Ali', email: 'm.ali@outlook.com', phone: '+92 321 9876543', city: 'Karachi', country: 'Pakistan', createdAt: new Date().toISOString() },
    { id: '4', firstName: 'Emily', lastName: 'Chen', email: 'emily.c@gmail.com', phone: '+1 555 876 5432', city: 'Toronto', country: 'Canada', createdAt: new Date().toISOString() },
    { id: '5', firstName: 'Omar', lastName: 'Sheikh', email: 'omar.s@hotmail.com', phone: '+971 50 123 4567', city: 'Dubai', country: 'UAE', createdAt: new Date().toISOString() },
    { id: '6', firstName: 'Fatima', lastName: 'Malik', email: 'fatima.m@gmail.com', phone: '+92 333 5555555', city: 'Islamabad', country: 'Pakistan', createdAt: new Date().toISOString() }
  ],
  orders: [
    { id: 'ORD-001', customerId: '1', productId: '1', quantity: 2, total: 259.98, status: 'Delivered', date: '2025-04-10', createdAt: new Date().toISOString() },
    { id: 'ORD-002', customerId: '2', productId: '2', quantity: 1, total: 999.00, status: 'Shipped', date: '2025-04-15', createdAt: new Date().toISOString() },
    { id: 'ORD-003', customerId: '3', productId: '8', quantity: 2, total: 79.98, status: 'Processing', date: '2025-04-18', createdAt: new Date().toISOString() },
    { id: 'ORD-004', customerId: '4', productId: '4', quantity: 3, total: 747.00, status: 'Pending', date: '2025-04-20', createdAt: new Date().toISOString() },
    { id: 'ORD-005', customerId: '5', productId: '2', quantity: 1, total: 999.00, status: 'Delivered', date: '2025-04-22', createdAt: new Date().toISOString() },
    { id: 'ORD-006', customerId: '6', productId: '9', quantity: 2, total: 59.98, status: 'Pending', date: '2025-04-25', createdAt: new Date().toISOString() },
    { id: 'ORD-007', customerId: '1', productId: '5', quantity: 1, total: 180.00, status: 'Processing', date: '2025-04-26', createdAt: new Date().toISOString() },
    { id: 'ORD-008', customerId: '2', productId: '6', quantity: 2, total: 308.00, status: 'Pending', date: '2025-04-28', createdAt: new Date().toISOString() }
  ]
};

db.defaults(defaultData).write();

module.exports = db;
