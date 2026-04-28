# 🧺 LaundryHub - Dry Cleaning Order Management System

A modern, user-friendly Laundry Order Management System built for dry cleaning stores. Each user has their own separate orders with full authentication support.

## ✨ Features

### Core Features
- **Create Orders** with customer name, phone number, and multiple garments
- **Dynamic Garment Management** — Add/remove items with independent quantity and price
- **Real-time Billing** with per-garment subtotal and grand total
- **Order Status Workflow**: `RECEIVED` → `PROCESSING` → `READY` → `DELIVERED`
- **Filter & Search** orders by status, customer name, or phone number
- **Dashboard** showing Total Orders, Total Revenue, and Status-wise counts
- **Estimated Delivery Date** selection during order creation

### Authentication System
- **Sign Up** and **Sign In** functionality
- **Multi-user Support** — Each user sees only their own orders
- Persistent login using `localStorage`

### Bonus Features Implemented
- Clean and modern React UI
- Per-user data isolation
- Responsive design
- Professional layout with clear visual hierarchy

## 🛠️ Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js + Express.js
- **Storage**: In-memory (Backend) + localStorage (Frontend per-user)
- **Styling**: Modern inline styles

## 🚀 How to Run the Project

### 1. Backend

```bash
cd backend
npm install
node server.js
Backend runs on: http://localhost:5000
2. Frontend
Bashcd frontend
npm install
npm start
Frontend runs on: http://localhost:3000
📋 How to Use

Sign Up with any username and password
Sign In using your credentials
Create new laundry orders with multiple garments
Update order status as work progresses
View your personal dashboard and order history

Note: Each user can only see and manage their own orders.
📁 Project Structure
textLaundry_System/
├── backend/
│   ├── server.js
│   ├── routes/orders.js
│   ├── data/store.js
│   └── utils/billing.js
├── frontend/
│   ├── src/
│   │   └── App.js
│   └── package.json
└── README.md

🔮 Future Enhancements

Replace localStorage with MongoDB for persistent storage
Add order receipt printing
Implement SMS/email notifications
