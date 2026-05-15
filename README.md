# InvenPro - Inventory Management System
### FYP Project | React + Vite + Node.js + Express

---

## 🚀 Quick Start (2 Steps)

### Step 1: Backend Setup
```bash
cd backend
npm install
node server.js
```
Backend starts at: http://localhost:5000

### Step 2: Frontend Setup (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend opens at: http://localhost:5173

---

## 🔐 Login Credentials
| Field    | Value                  |
|----------|------------------------|
| Email    | admin@invenpro.com     |
| Password | admin123               |

---

## 📁 Project Structure

```
invenpro/
├── backend/
│   ├── server.js          # Express API server
│   ├── db.js              # Database setup (JSON file)
│   ├── db.json            # Auto-generated database
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Inventory.jsx
    │   │   ├── Orders.jsx
    │   │   ├── Customers.jsx
    │   │   ├── Revenue.jsx
    │   │   ├── Reports.jsx
    │   │   └── Settings.jsx
    │   ├── components/
    │   │   └── Layout.jsx
    │   ├── api.js          # All API calls
    │   ├── AuthContext.jsx # Authentication state
    │   └── App.jsx         # Routes
    └── package.json
```

---

## ✅ Features

### 🔐 Authentication
- JWT-based secure login/logout
- Protected routes
- Password change functionality

### 📦 Inventory Management
- Add, Edit, Delete products
- Category filtering
- Stock status (In Stock / Low Stock / Out of Stock)
- Search by name, SKU, category
- CSV Export

### 🛒 Order Management
- Create new orders
- Update order status (Pending → Processing → Shipped → Delivered)
- Filter by status
- Auto stock deduction

### 👥 Customer Management
- Add, Edit, Delete customers
- View total orders & spending per customer

### 📊 Dashboard
- Real-time stats (Products, Orders, Customers, Revenue)
- Sales chart
- Low stock alerts
- Recent orders

### 💰 Revenue Analytics
- Total revenue, avg order value
- Revenue by category
- Monthly chart

### 📄 Reports
- Inventory summary
- Top selling products
- Order status breakdown

### ⚙️ Settings
- Store information
- Notification toggles
- Password change

---

## 🛠️ Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React 18, Vite          |
| Routing  | React Router v6         |
| HTTP     | Axios                   |
| Backend  | Node.js, Express        |
| Auth     | JWT, bcryptjs           |
| Database | JSON file (lowdb)       |
| Styling  | Pure CSS                |

---

## 📝 Notes
- The database is stored in `backend/db.json` — data persists between sessions
- No external database required — works out of the box
- API runs on port 5000, frontend on port 5173
