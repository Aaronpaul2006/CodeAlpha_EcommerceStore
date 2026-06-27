# 🛒 ShopWave — Full-Stack E-Commerce Store

<div align="center">

![ShopWave Banner](https://img.shields.io/badge/ShopWave-E--Commerce%20Platform-7c3aed?style=for-the-badge&logo=shopify&logoColor=white)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?style=flat-square&logo=sequelize&logoColor=white)](https://sequelize.org/)

**A production-ready, full-stack e-commerce platform built with React, Node.js, and PostgreSQL — featuring a rich customer storefront, secure JWT authentication, and a complete admin dashboard.**

[Live Demo](#) · [Report Bug](https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore/issues) · [Request Feature](https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore/issues)

</div>

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🖼️ Screenshots](#️-screenshots)
- [🏗️ Architecture](#️-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [⚙️ Prerequisites](#️-prerequisites)
- [🚀 Getting Started](#-getting-started)
- [🌱 Database Seeding](#-database-seeding)
- [🔑 API Reference](#-api-reference)
- [🔐 Authentication](#-authentication)
- [👤 Default Credentials](#-default-credentials)
- [📦 Environment Variables](#-environment-variables)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Features

### 🛍️ Customer Storefront
- **Product Discovery** — Browse a rich catalog with real-time search, category filters, price range sliders, and sort controls (newest, price low-to-high, high-to-low)
- **Product Details** — Full product pages with image zoom, category breadcrumbs, stock indicators, and quantity selectors
- **Smart Shopping Cart** — Authenticated cart synced with the backend; guest users get localStorage-backed carts
- **Seamless Checkout** — Multi-field shipping form with pre-filled user data and COD / mock online payment modes
- **Order Tracking** — Order success receipt pages with animated checkmarks, item breakdowns, and delivery timelines
- **Order History** — Paginated order log with color-coded status badges and expandable detail modals
- **User Profile** — Edit personal info and change passwords via a tabbed profile page

### 🔐 Authentication & Security
- **JWT-based auth** — Stateless authentication with HttpOnly-safe token storage in localStorage
- **Role-based access control** — `customer` and `admin` roles with protected routes
- **Password hashing** — `bcryptjs` with salted hashing on all user records
- **Rate limiting** — Express rate limiter guards API endpoints against brute-force attacks

### 🛠️ Admin Dashboard
- **Analytics Overview** — Live stats cards: Total Products, Orders, Users, and Revenue
- **Recent Orders** — Last 10 transactions with customer details and status badges
- **Low Stock Alerts** — Auto-highlighted products with stock below 10 units
- **Product Management** — Full CRUD: create/edit products with image uploads, category selectors, and soft delete
- **Order Management** — Filter by status tabs, view receipt details, and update order status in one click
- **User Management** — Search users, view order histories, and toggle account active status

### ⚡ Technical Highlights
- **Sequelize ORM** — Full relational model with migrations, associations, and `alter: true` auto-sync
- **Database Transactions** — All checkout flows wrapped in atomic Sequelize transactions with rollback on failure
- **Price Snapshots** — `unitPrice` stored on `OrderItem` at purchase time — price changes never affect past orders
- **Inventory management** — Stock decremented on order, restored on cancellation
- **Image Uploads** — Multer middleware for product image file handling and static file serving
- **Optimistic UI** — Cart and quantity updates reflect instantly before API confirmation

---

## 🖼️ Screenshots

| Page | Description |
|------|-------------|
| 🏠 **Home** | Hero section with featured products and category navigation |
| 📦 **Products** | Filter sidebar + responsive 4-column product grid |
| 🔍 **Product Detail** | Large image, breadcrumb, quantity picker, Add to Cart |
| 🛒 **Cart** | Item list with quantity controls + sticky order summary |
| 💳 **Checkout** | Shipping form + order preview side-by-side |
| ✅ **Order Success** | Animated green checkmark + full receipt |
| 📋 **Order History** | Status timeline + expandable detail modal |
| 👤 **Profile** | Tabbed personal info and password change form |
| 📊 **Admin Dashboard** | Stats cards + recent orders + low stock alerts |
| 🗂️ **Admin Products** | Data table with inline edit/delete and image upload modal |
| 📋 **Admin Orders** | Status filter tabs + receipt inspection overlay |
| 👥 **Admin Users** | User directory with deactivate/reactivate controls |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐  │
│  │AuthContext│  │CartContext│  │   Pages  │  │   API    │  │
│  │  (JWT)   │  │(optimistic│  │(React    │  │(Axios    │  │
│  │          │  │  UI)      │  │ Router)  │  │ instance)│  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────┬────────────────────────────────┘
                              │ HTTP/REST (JSON)
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                   Express.js Backend                         │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Routes  │  │Controllers│  │Middleware│  │Validators│  │
│  │(auth,    │  │(business  │  │(JWT,auth,│  │(Joi      │  │
│  │ products,│  │ logic)    │  │ upload,  │  │ schemas) │  │
│  │ cart,    │  │           │  │ errors)  │  │          │  │
│  │ orders,  │  │           │  │          │  │          │  │
│  │ users)   │  │           │  │          │  │          │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────┬────────────────────────────────┘
                              │ Sequelize ORM
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                     PostgreSQL Database                      │
│  users · categories · products · carts · cart_items         │
│  orders · order_items                                        │
└──────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19 | UI component framework |
| Vite | 8 | Build tool and dev server |
| React Router DOM | 7 | Client-side routing |
| Tailwind CSS | 4 | Utility-first styling |
| Axios | 1.x | HTTP client with interceptors |
| React Hot Toast | 2.x | Toast notification system |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | JavaScript runtime |
| Express.js | 4 | HTTP server framework |
| Sequelize | 6 | PostgreSQL ORM |
| PostgreSQL | 16 | Relational database |
| bcryptjs | 2.x | Password hashing |
| jsonwebtoken | 9 | JWT signing and verification |
| Multer | 1.x | File upload middleware |
| Joi | 17 | Request schema validation |
| Morgan | 1.x | HTTP request logger |
| express-rate-limit | 7 | API rate limiting |

---

## 📁 Project Structure

```
e-commerce store/
├── backend/
│   ├── index.js                    # Server entry point
│   ├── .env                        # Environment variables
│   ├── .env.example                # Environment template
│   └── src/
│       ├── app.js                  # Express app config, middleware, routes
│       ├── config/
│       │   └── db.js               # Sequelize connection
│       ├── middleware/
│       │   ├── auth.middleware.js   # JWT verify + isAdmin
│       │   ├── error.middleware.js  # Global error handler
│       │   ├── upload.middleware.js # Multer image upload
│       │   └── validate.middleware.js
│       ├── models/
│       │   ├── index.js            # Model registry + associations
│       │   ├── user.model.js
│       │   ├── category.model.js
│       │   ├── product.model.js
│       │   ├── cart.model.js
│       │   ├── cartItem.model.js
│       │   ├── order.model.js
│       │   └── orderItem.model.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── category.controller.js
│       │   ├── product.controller.js
│       │   ├── cart.controller.js
│       │   ├── order.controller.js
│       │   └── user.controller.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── category.routes.js
│       │   ├── product.routes.js
│       │   ├── cart.routes.js
│       │   ├── order.routes.js
│       │   └── user.routes.js
│       ├── validators/
│       │   ├── auth.validator.js
│       │   ├── product.validator.js
│       │   ├── cart.validator.js
│       │   └── order.validator.js
│       ├── utils/
│       │   ├── jwt.utils.js
│       │   └── response.utils.js
│       └── seeders/
│           └── seed.js             # Database seeder
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── .env                        # VITE_API_URL
    └── src/
        ├── main.jsx
        ├── App.jsx                 # Router setup + context providers
        ├── api/
        │   ├── axiosInstance.js    # Axios base + interceptors
        │   ├── auth.api.js
        │   ├── category.api.js
        │   ├── product.api.js
        │   ├── cart.api.js
        │   ├── order.api.js
        │   └── user.api.js
        ├── context/
        │   ├── AuthContext.jsx     # JWT + user session state
        │   └── CartContext.jsx     # Cart state (backend + localStorage)
        ├── components/
        │   ├── Navbar.jsx
        │   ├── common/
        │   │   └── ProtectedRoute.jsx
        │   ├── product/
        │   │   ├── ProductCard.jsx
        │   │   └── ProductFilters.jsx
        │   └── admin/
        │       └── AdminLayout.jsx  # Sidebar + header shell
        └── pages/
            ├── Home.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── ProductList.jsx
            ├── ProductDetail.jsx
            ├── Cart.jsx
            ├── Checkout.jsx
            ├── OrderSuccess.jsx
            ├── OrderHistory.jsx
            ├── Profile.jsx
            ├── NotFound.jsx
            └── Admin/
                ├── Dashboard.jsx
                ├── Products.jsx
                ├── Orders.jsx
                └── Users.jsx
```

---

## ⚙️ Prerequisites

Before you begin, ensure you have installed:

- **[Node.js](https://nodejs.org/)** v18 or higher
- **[PostgreSQL](https://www.postgresql.org/)** v14 or higher
- **[Git](https://git-scm.com/)**
- **npm** (comes bundled with Node.js)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
```

Create the PostgreSQL database:

```sql
CREATE DATABASE ecommerce_db;
```

Start the backend server (Sequelize auto-syncs tables on first run):

```bash
npm run dev
```

The backend will start on **http://localhost:3000**

### 3. Set Up the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create your environment file:

```bash
# Create .env in the frontend directory
echo "VITE_API_URL=http://localhost:3000/api/v1" > .env
```

Start the frontend dev server:

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 🌱 Database Seeding

Populate the database with sample data including 2 users, 5 categories, 20 products, and a sample order:

```bash
cd backend
npm run seed
```

This will create:

| Account | Email | Password | Role |
|---------|-------|----------|------|
| Admin User | `admin@store.com` | `Admin@123` | admin |
| Test Customer | `customer@test.com` | `Test@123` | customer |

**Categories seeded:** Electronics, Clothing, Books, Home & Kitchen, Sports

**Products seeded:** 20 realistic products with Picsum placeholder images

> ⚠️ **Warning:** Running the seeder clears all existing data before inserting fresh records.

---

## 🔑 API Reference

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/v1/auth/register` | Public | Register new user |
| `POST` | `/api/v1/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/v1/auth/me` | Auth | Get logged-in user profile |
| `PUT` | `/api/v1/auth/me` | Auth | Update profile info |
| `PUT` | `/api/v1/auth/change-password` | Auth | Change password |

### Products
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/v1/products` | Public | List products (with filters) |
| `GET` | `/api/v1/products/:id` | Public | Get single product |
| `POST` | `/api/v1/products` | Admin | Create product (multipart) |
| `PUT` | `/api/v1/products/:id` | Admin | Update product |
| `DELETE` | `/api/v1/products/:id` | Admin | Soft delete product |

### Categories
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/v1/categories` | Public | List all categories |
| `POST` | `/api/v1/categories` | Admin | Create category |
| `PUT` | `/api/v1/categories/:id` | Admin | Update category |
| `DELETE` | `/api/v1/categories/:id` | Admin | Delete category |

### Cart
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/v1/cart` | Auth | Get current cart |
| `POST` | `/api/v1/cart` | Auth | Add item to cart |
| `PUT` | `/api/v1/cart/:itemId` | Auth | Update item quantity |
| `DELETE` | `/api/v1/cart/:itemId` | Auth | Remove item from cart |
| `DELETE` | `/api/v1/cart` | Auth | Clear entire cart |

### Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/v1/orders` | Auth | Place new order |
| `GET` | `/api/v1/orders/my` | Auth | Get my orders |
| `GET` | `/api/v1/orders/:id` | Auth | Get single order |
| `GET` | `/api/v1/orders` | Admin | List all orders |
| `PUT` | `/api/v1/orders/:id/status` | Admin | Update order status |

### Users (Admin)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/v1/users` | Admin | List all users |
| `PUT` | `/api/v1/users/:id/deactivate` | Admin | Toggle user active status |

---

## 🔐 Authentication

This API uses **JSON Web Tokens (JWT)** for authentication.

1. Register or login to receive a token
2. Include the token in all protected requests:
   ```
   Authorization: Bearer <your_token_here>
   ```
3. Tokens expire after **7 days** (configurable via `JWT_EXPIRES_IN`)

The frontend Axios interceptor automatically attaches tokens from `localStorage` and handles `401` responses by redirecting to the login page.

---

## 👤 Default Credentials

After running `npm run seed` in the backend:

```
Admin Account
─────────────
Email:    admin@store.com
Password: Admin@123
Access:   Full admin dashboard (/admin)

Customer Account  
────────────────
Email:    customer@test.com
Password: Test@123
Access:   Storefront + checkout + order history
```

---

## 📦 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `ecommerce_db` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `yourpassword` |
| `JWT_SECRET` | JWT signing secret | `supersecretkey` |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api/v1` |

---

## 🗄️ Database Schema

```
users
  id (UUID PK) · name · email · password · role · isActive · phone · address

categories
  id (UUID PK) · name · description

products
  id (UUID PK) · name · description · price · stock · imageUrl · isActive
  └── categoryId (FK → categories)

carts
  id (UUID PK)
  └── userId (FK → users, 1:1)

cart_items
  id (UUID PK) · quantity
  ├── cartId (FK → carts)
  └── productId (FK → products)

orders
  id (UUID PK) · totalAmount · status · shippingAddress · paymentMode
  └── userId (FK → users)

order_items
  id (UUID PK) · quantity · unitPrice (price snapshot)
  ├── orderId (FK → orders)
  └── productId (FK → products)
```

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

Please ensure your PR:
- Follows the existing code style
- Includes meaningful commit messages
- Does not break existing functionality

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ by **[Aaron Paul](https://github.com/Aaronpaul2006)**

⭐ Star this repository if you found it helpful!

</div>
