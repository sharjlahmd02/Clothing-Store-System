#  Tailoring Management System (Backend)

A complete backend system built with **Node.js, Express, and MongoDB** for managing a tailoring shop.  
It handles customers, orders, measurements, payments, labor, attendance, receipts, and dashboard analytics.

---

##  Features

###  Customer Management
- Create, update, delete customers
- Search by name & phone
- Customer profile with:
  - Orders history
  - Payment history
  - Summary (total, paid, remaining)

---

###  Measurement Management
- Store stitching measurements
- Link measurements to customers

---

###  Order Management
- Create orders (Stitching / Fabric / Both)
- Multiple fabrics support
- Auto calculation:
  - Fabric total
  - Stitching total
  - Total amount
  - Paid & remaining balance
- Order status tracking:
  - pending, in_progress, completed, delivered, cancelled

---

###  Payment System
- Record payments (cash / online)
- Payment types:
  - full, partial, advance, remaining
- Prevent overpayment
- Auto update order balance
- Delete payment with rollback support

---

###  Labor Management
- Manage labor (tailor / cutter)
- Unique phone validation
- Salary tracking

---

###  Attendance System
- Daily work tracking
- Auto salary calculation:
  - totalSalary
  - paidSalary
  - remainingSalary
- Cascade delete with labor

---

###  Receipt System
- Generate receipt using:
  - Order details
  - Payment status
- Works for:
  - No payment (order confirmation)
  - Partial payment
  - Full payment

---

###  Dashboard
- Orders stats
- Revenue (total & today)
- Customer count
- Labor salary summary
- Attendance stats
- Recent orders

---

##  Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose

---

##  Project Structure
backend/
│
├── controllers/
├── models/
├── routes/
├── middleware/
├── config/
│
├── server.js
└── .env



---

## ⚙️ Installation

```bash
# Clone repository
git clone <https://github.com/sharjlahmd02/Inventory-Management-System.git>

# Go to backend
cd backend

# Install dependencies
npm install
