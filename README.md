# 🌿 ShopWave — Nordic Minimalist E-Commerce Platform

<div align="center">

![ShopWave Banner](https://img.shields.io/badge/ShopWave-Scandinavian%20Minimalism-10b981?style=for-the-badge&logo=shopify&logoColor=white)

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Sequelize](https://img.shields.io/badge/Sequelize-6.37-52B0E7?style=flat-square&logo=sequelize&logoColor=white)](https://sequelize.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**A modern, production-grade full-stack e-commerce experience designed with a clean Scandinavian Minimalist aesthetic — featuring a high-performance storefront, interactive slide-over cart drawer, instant quick-view modals, JWT authentication, atomic checkout transactions, and an administrative control center.**

[Live Demo](http://localhost:5173) · [Report Bug](https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore/issues) · [Request Feature](https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore/issues)

</div>

---

## 🎨 Design Philosophy: Clean Scandinavian Minimalist

ShopWave embodies the principle of *"Form follows function"* with a serene, modern Scandinavian visual identity:
- **Warm Canvas:** Soft alabaster background (`#faf8f5`) paired with crisp pure white card containers (`#ffffff`).
- **Accent Palette:** Vibrant Nordic emerald accents (`#34d399` / `#10b981`) and deep slate typographic contrast (`#0f172a` / `#1e293b`).
- **Refined Geometry:** Continuous `rounded-2xl` corners, micro-shadows (`shadow-xs` to `shadow-xl`), and delicate hairline borders (`border-slate-200/80`).
- **Modern Typography:** Set in Google's geometric sans-serif **Plus Jakarta Sans** with clean letter spacing and clear informational hierarchy.
- **Glassmorphic Navigation:** Sticky navbar with `backdrop-blur-md` and frosted semi-transparency.

---

## 📋 Table of Contents

- [✨ Core Features](#-core-features)
- [🏗️ System Architecture](#️-system-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [⚙️ Prerequisites](#️-prerequisites)
- [🚀 Quick Start & Installation](#-quick-start--installation)
- [🌱 Database Seeding & Mock Data](#-database-seeding--mock-data)
- [👤 Default Accounts](#-default-accounts)
- [🔑 REST API Reference](#-rest-api-reference)
- [📦 Environment Configuration](#-environment-configuration)
- [🗄️ Database Relational Schema](#️-database-relational-schema)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Core Features

### 🛍️ Customer Storefront & Catalog
- **Editorial Hero Section:** Full-width hero banner with dark gradient overlays, curated seasonal highlights, and quick CTA links.
- **Value Propositions:** 4-column responsive grid highlighting sustainability, carbon-neutral shipping, warranty, and returns.
- **Curated Collections:** 5-column category showcase cards featuring high-resolution photography and smooth hover-zoom micro-interactions.
- **Live Autocomplete Search:** Instant debounced search bar inside the navbar providing live product previews with thumbnails and pricing.
- **Dynamic Catalog Filters:** Filter products by keyword, category, price range, and sort order (Newest, Price Low-High, Price High-Low).
- **Product Quick-View Modal:** Instant preview modal to inspect item specs, select quantities, and add to cart without navigating away.
- **Product Detail Page:** Deep product exploration with zoomable image containers, SKU tracking, live inventory badges, quantity steppers, and tabbed specifications (Description / Materials & Care).

### 🛒 Cart, Checkout & Orders
- **Slide-Over Cart Drawer:** Accessible from anywhere in the store with real-time badge counts and backdrop blur.
- **Free Shipping Progress Meter:** Dynamic visual progress meter calculating remaining value needed for free shipping.
- **Promo Coupon Engine:** Built-in discount code validation (e.g., `WELCOME10` for 10% off).
- **Atomic Checkout Transactions:** Multi-field shipping form with pre-filled profile data, payment selection (`Cash on Delivery` / `Credit/Debit Card`), and rollback protection.
- **Price Snapshots:** Purchase-time `unitPrice` locking on `OrderItem` records ensuring future price edits never alter historical invoices.
- **Order Success Invoice:** Instant order confirmation screen with itemized invoice breakdowns and delivery timelines.
- **Customer Order History:** Chronological purchase logs with color-coded status badges and detailed modal inspection.

### 🔐 User Profile & Security
- **JWT Authentication:** Stateless JSON Web Token authentication with Bearer token header interceptors.
- **Role-Based Access Control (RBAC):** Strict route protection separating customer capabilities from admin management.
- **Password Hashing:** Salting and hashing via `bcryptjs`.
- **Profile Management:** Tabbed account settings to update profile details, contact information, and security passwords.

### 🛠️ Administrative Control Center (`/admin`)
- **Executive Dashboard:** Live metrics for total revenue, orders count, catalog items, registered users, and recent sales logs.
- **Low-Stock Indicators:** Automated warning indicators for items falling below safety inventory thresholds.
- **Product Catalog Management:** Full CRUD suite with image upload capabilities via `Multer`, category assignment, and soft-deletion toggles.
- **Order Pipeline Workflow:** Live order filtering tabs by fulfillment status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) with instant status transitions.
- **User Directory:** Administrative customer list with account activity monitors and activation/deactivation controls.

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐  │
│  │AuthContext│  │CartContext│  │Storefront│  │  Admin   │  │
│  │  (JWT)   │  │(Optimistic│  │  Pages   │  │Dashboard │  │
│  │          │  │  State)   │  │          │  │          │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────┬────────────────────────────────┘
                              │ HTTP / REST (Axios Interceptors)
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                   Express.js Backend API                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Routes  │  │Controllers│  │Middleware│  │Validators│  │
│  │(Auth/Cart│  │(Business  │  │(JWT, RBAC│  │  (Joi    │  │
│  │ Orders)  │  │  Logic)   │  │  Upload) │  │ Schemas) │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────┬────────────────────────────────┘
                              │ Sequelize ORM (Transactions & Associations)
                              ▼
┌──────────────────────────────────────────────────────────────┐
│             PostgreSQL / SQLite Database                     │
│  users · categories · products · carts · cart_items         │
│  orders · order_items                                        │
└──────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Package | Version | Description |
|:---|:---|:---|
| **React** | `^19.2.7` | UI component library |
| **Vite** | `^8.1.0` | Next-generation frontend tooling and build pipeline |
| **Tailwind CSS** | `^4.3.1` | Modern utility-first styling engine |
| **@tailwindcss/vite** | `^4.3.1` | Native Vite integration plugin for Tailwind v4 |
| **React Router DOM** | `^7.18.0` | Declarative client-side routing |
| **Axios** | `^1.18.1` | Promise-based HTTP client with request/response interceptors |
| **React Hot Toast** | `^2.6.0` | Lightweight, customizable notification toasts |

### Backend
| Package | Version | Description |
|:---|:---|:---|
| **Node.js** | `18+` | JavaScript runtime environment |
| **Express** | `^4.21.2` | Fast, unopinionated REST API framework |
| **Sequelize** | `^6.37.5` | Promise-based Node.js ORM |
| **PostgreSQL / pg** | `^8.13.3` | Production relational database engine |
| **sqlite3** | `^5.1.7` | Zero-configuration embedded fallback database |
| **jsonwebtoken** | `^9.0.2` | Secure JWT token generator and validator |
| **bcryptjs** | `^2.4.3` | Password salting and hashing algorithm |
| **Multer** | `^1.4.5` | Multipart form data and file upload middleware |
| **Joi** | `^17.13.3` | Request payload schema validation |
| **CORS / Morgan** | Latest | Cross-origin resource sharing & HTTP request logging |

---

## 📁 Project Structure

```
CodeAlpha_EcommerceStore/
├── .gitignore
├── README.md
├── backend/
│   ├── index.js                      # Server bootstrapper & listener
│   ├── package.json
│   ├── .env.example                  # Environment template
│   └── src/
│       ├── app.js                    # Express app configuration & middleware
│       ├── config/
│       │   └── db.js                 # Sequelize database connection & dialect config
│       ├── controllers/
│       │   ├── auth.controller.js     # User registration, login, profile updates
│       │   ├── category.controller.js # Category management
│       │   ├── product.controller.js  # Product listing, search, admin CRUD
│       │   ├── cart.controller.js     # User cart synchronization & item updates
│       │   ├── order.controller.js    # Atomic checkout & order management
│       │   └── user.controller.js     # Admin user administration
│       ├── middleware/
│       │   ├── auth.middleware.js     # JWT verification & RBAC guard
│       │   ├── error.middleware.js    # Global centralized error handler
│       │   ├── upload.middleware.js   # Multer storage configuration
│       │   └── validate.middleware.js # Joi validation runner
│       ├── models/
│       │   ├── index.js              # Model definitions & relational associations
│       │   ├── user.model.js
│       │   ├── category.model.js
│       │   ├── product.model.js
│       │   ├── cart.model.js
│       │   ├── cartItem.model.js
│       │   ├── order.model.js
│       │   └── orderItem.model.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── category.routes.js
│       │   ├── product.routes.js
│       │   ├── cart.routes.js
│       │   ├── order.routes.js
│       │   └── user.routes.js
│       ├── seeders/
│       │   └── seed.js               # Database population script with demo items
│       └── utils/
│           ├── jwt.utils.js
│           └── response.utils.js
│
└── frontend/
    ├── index.html                    # Root HTML with Plus Jakarta Sans typography
    ├── package.json
    ├── vite.config.js                # Vite config with @tailwindcss/vite plugin
    ├── postcss.config.js             # PostCSS Tailwind v4 configuration
    └── src/
        ├── main.jsx                  # React application DOM root
        ├── App.jsx                   # Route switchboard & Context providers
        ├── index.css                 # Tailwind v4 import & custom animations
        ├── api/                      # Axios API client modules
        │   ├── axiosInstance.js
        │   ├── auth.api.js
        │   ├── category.api.js
        │   ├── product.api.js
        │   ├── cart.api.js
        │   ├── order.api.js
        │   └── user.api.js
        ├── context/                  # Global React Contexts
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        ├── components/               # Reusable UI Components
        │   ├── Navbar.jsx            # Scandinavian sticky navbar + search
        │   ├── Footer.jsx            # Minimalist brand footer
        │   ├── common/
        │   │   └── ProtectedRoute.jsx
        │   ├── cart/
        │   │   └── CartDrawer.jsx    # Slide-over cart overlay
        │   ├── product/
        │   │   ├── ProductCard.jsx
        │   │   ├── ProductFilters.jsx
        │   │   └── ProductQuickViewModal.jsx
        │   └── admin/
        │       └── AdminLayout.jsx
        └── pages/                    # Application Views
            ├── Home.jsx
            ├── ProductList.jsx
            ├── ProductDetail.jsx
            ├── Cart.jsx
            ├── Checkout.jsx
            ├── OrderSuccess.jsx
            ├── OrderHistory.jsx
            ├── Profile.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── NotFound.jsx
            └── Admin/
                ├── Dashboard.jsx
                ├── Products.jsx
                ├── Orders.jsx
                └── Users.jsx
```

---

## ⚙️ Prerequisites

Before getting started, make sure you have:
- **Node.js** `v18.0.0` or higher
- **npm** `v9.0.0` or higher (or `pnpm` / `yarn`)
- **PostgreSQL** `v14+` *(Optional: SQLite is supported out of the box for quick local testing)*
- **Git**

---

## 🚀 Quick Start & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Aaronpaul2006/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create your `.env` configuration file:
```bash
cp .env.example .env
```

Configure your environment settings in `backend/.env`:
```env
PORT=3000
NODE_ENV=development

# Database Settings (PostgreSQL or SQLite)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT Security
JWT_SECRET=shopwave_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
```

Start the backend server:
```bash
npm run dev
```
*The API will start at **http://localhost:3000**.*

---

### 3. Frontend Setup
In a new terminal window:
```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
*The web app will open at **http://localhost:5173**.*

---

## 🌱 Database Seeding & Mock Data

To populate the store with categories, 20 high-quality Scandinavian products, demo orders, and default user accounts:

```bash
cd backend
npm run seed
```

---

## 👤 Default Accounts

| Role | Email Address | Password | Privileges |
|:---|:---|:---|:---|
| **Administrator** | `admin@store.com` | `Admin@123` | Full administrative control, order fulfillment, product catalog CRUD, analytics |
| **Customer** | `customer@test.com` | `Test@123` | Storefront browsing, shopping cart, checkout, order history, profile management |

---

## 🔑 REST API Reference

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/v1/auth/register` | Public | Register new customer account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/v1/auth/me` | User | Fetch current authenticated session profile |
| `PUT` | `/api/v1/auth/me` | User | Update personal details (name, phone, address) |
| `PUT` | `/api/v1/auth/change-password` | User | Update security password |

### Products (`/api/v1/products`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/v1/products` | Public | List products with pagination, search, category, and price filters |
| `GET` | `/api/v1/products/:id` | Public | Retrieve single product details with category |
| `POST` | `/api/v1/products` | Admin | Create product with optional image upload |
| `PUT` | `/api/v1/products/:id` | Admin | Update product information, price, or stock |
| `DELETE` | `/api/v1/products/:id` | Admin | Soft-delete product from catalog |

### Categories (`/api/v1/categories`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/v1/categories` | Public | List all active product categories |
| `POST` | `/api/v1/categories` | Admin | Create a new product category |
| `PUT` | `/api/v1/categories/:id` | Admin | Update existing category name/description |
| `DELETE` | `/api/v1/categories/:id` | Admin | Remove product category |

### Cart (`/api/v1/cart`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/v1/cart` | User | Fetch current user's active shopping cart |
| `POST` | `/api/v1/cart` | User | Add product unit(s) to shopping cart |
| `PUT` | `/api/v1/cart/:itemId` | User | Update item quantity in cart |
| `DELETE` | `/api/v1/cart/:itemId` | User | Remove specific item from cart |
| `DELETE` | `/api/v1/cart` | User | Clear all items from shopping cart |

### Orders (`/api/v1/orders`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/v1/orders` | User | Execute atomic checkout transaction |
| `GET` | `/api/v1/orders/my` | User | Retrieve personal order history |
| `GET` | `/api/v1/orders/:id` | User / Admin | Retrieve itemized order receipt |
| `GET` | `/api/v1/orders` | Admin | Retrieve all store orders with customer details |
| `PUT` | `/api/v1/orders/:id/status` | Admin | Update order fulfillment status |

### Users (`/api/v1/users`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/v1/users` | Admin | List all registered user accounts with stats |
| `PUT` | `/api/v1/users/:id/deactivate` | Admin | Toggle customer account active/inactive status |

---

## 📦 Environment Configuration

### Backend (`backend/.env`)
| Variable | Default | Description |
|:---|:---|:---|
| `PORT` | `3000` | HTTP port for the Express API |
| `NODE_ENV` | `development` | Environment mode (`development` / `production`) |
| `DB_HOST` | `localhost` | PostgreSQL database hostname |
| `DB_PORT` | `5432` | PostgreSQL database port |
| `DB_NAME` | `ecommerce_db` | Database schema name |
| `DB_USER` | `postgres` | Database username |
| `DB_PASSWORD` | `your_password` | Database password |
| `JWT_SECRET` | `secret` | Secret key used for signing JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | Expiration lifespan for JWT sessions |

### Frontend (`frontend/.env`)
| Variable | Default | Description |
|:---|:---|:---|
| `VITE_API_URL` | `http://localhost:3000/api/v1` | Backend API gateway endpoint |

---

## 🗄️ Database Relational Schema

```mermaid
erDiagram
    USERS ||--o| CARTS : "has one"
    USERS ||--o{ ORDERS : "places"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    CARTS ||--o{ CART_ITEMS : "contains"
    PRODUCTS ||--o{ CART_ITEMS : "referenced in"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "snapshot in"

    USERS {
        uuid id PK
        string name
        string email UK
        string password
        string role
        boolean isActive
        string phone
        string address
    }

    CATEGORIES {
        uuid id PK
        string name UK
        string description
    }

    PRODUCTS {
        uuid id PK
        uuid categoryId FK
        string name
        string description
        decimal price
        integer stock
        string imageUrl
        boolean isActive
    }

    CARTS {
        uuid id PK
        uuid userId FK
    }

    CART_ITEMS {
        uuid id PK
        uuid cartId FK
        uuid productId FK
        integer quantity
    }

    ORDERS {
        uuid id PK
        uuid userId FK
        decimal totalAmount
        string status
        string shippingAddress
        string paymentMode
    }

    ORDER_ITEMS {
        uuid id PK
        uuid orderId FK
        uuid productId FK
        integer quantity
        decimal unitPrice
    }
```

---

## 🤝 Contributing

Contributions are welcome and appreciated!
1. **Fork** the project repository.
2. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/scandinavian-enhancement
   ```
3. **Commit your changes**:
   ```bash
   git commit -m "feat: Add high-resolution Scandinavian product carousel"
   ```
4. **Push to the branch**:
   ```bash
   git push origin feature/scandinavian-enhancement
   ```
5. **Submit a Pull Request**.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Crafted with precision by **[Aaron Paul](https://github.com/Aaronpaul2006)**

⚡ *If you enjoy ShopWave, don't forget to star the repository!*

</div>
