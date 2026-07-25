# 🛒 Full-Stack Amazon & Flipkart Inspired E-Commerce Website

A modern, production-quality full-stack e-commerce application inspired by Amazon and Flipkart, built with **Neon PostgreSQL**, **Prisma ORM**, **Express.js MVC**, **Cloudinary**, and a responsive **Bootstrap 5 + Vanilla JavaScript** frontend.

---

## 🌟 Key Features

- **Neon Cloud PostgreSQL & Prisma ORM**: Relational schema handling `Users`, `Categories`, `Products`, `ProductImages`, `Cart`, `CartItems`, `Orders`, `OrderItems`, `Wishlist`, and `Reviews`.
- **Cloudinary Image Storage**: Direct image streaming via Multer and Cloudinary API SDK storing `secure_url` and `public_id`, with auto-deletion when products are deleted.
- **JWT & Password Hashing**: Secure authentication with `jsonwebtoken` and `bcryptjs` for both Users and Admins.
- **Amazon & Flipkart Inspired UI**: Sticky navigation, search bar with live auto-filtering, carousel hero banner, category navigation bar, product cards with zoom hover animations, discount tags, skeleton loading shimmers, and non-blocking toast notifications.
- **Product Catalog**: Live search, multi-attribute filtering (Category, Price range slider, Rating, Discount %, Availability), dynamic multi-sorting, and pagination.
- **Product Details Page**: Multi-image thumbnail gallery, image zoom view, technical specifications, stock status badge, customer ratings & reviews, and Buy Now checkout trigger.
- **Shopping Cart & Wishlist**: Real-time quantity modifiers (+ / -), GST (18%) and delivery fee calculation, wishlist toggle, and item transfer.
- **Checkout & Order Processing**: Delivery address input, Cash on Delivery (COD) and simulated Credit/Debit Card payment flow, stock decrement within database transactions, order summary, and order confirmation.
- **User Dashboard**: Profile details update, order history with live status badges (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`).
- **Admin Management Panel**: Dashboard analytics metrics (Total Sales, Total Orders, Total Products, Total Users), Product CRUD with multi-image Cloudinary upload modal, Category management, User list, and Order status update dropdown.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5 & CSS3**: Custom glassmorphism styling, vibrant Amazon navy/gold and Flipkart blue color scheme, micro-animations.
- **Vanilla JavaScript (ES6+)**: Modular API, Toast, Auth, Cart, and Page handlers.
- **Bootstrap 5**: Responsive layout framework and modal controls.
- **Axios**: HTTP API client with JWT request interceptors.

### Backend
- **Node.js & Express.js**: REST API server using standard MVC architecture.
- **Neon PostgreSQL & Prisma ORM**: Cloud SQL relational database with Prisma client queries & transactions.
- **Cloudinary**: Cloud media storage for product image galleries.
- **Multer**: Memory buffer file upload stream middleware.
- **Security**: Helmet headers, CORS, Express Rate Limit, JWT authorization, bcrypt hashing.

---

## 📁 Project Structure

```text
ecommerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Prisma schema for Neon PostgreSQL
│   │   └── seed.js             # Initial database seed script
│   ├── config/
│   │   └── prisma.js           # PrismaClient instance
│   ├── cloudinary/
│   │   └── cloudinary.js       # Cloudinary SDK & upload/delete helpers
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── categoryController.js
│   │   ├── cartController.js
│   │   ├── wishlistController.js
│   │   ├── orderController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT & Admin verification
│   │   ├── uploadMiddleware.js # Multer memory storage
│   │   └── errorMiddleware.js  # Global error handler
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── wishlistRoutes.js
│   │   ├── orderRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── password.js
│   ├── validators/
│   │   └── inputValidator.js
│   ├── app.js                  # Express application setup
│   ├── server.js               # Entry point
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── css/
│   │   └── style.css           # Amazon & Flipkart custom design system
│   ├── js/
│   │   ├── api.js              # Axios configuration
│   │   ├── auth.js             # User session manager
│   │   ├── toast.js            # Toast notifications
│   │   ├── cart.js             # Cart helper
│   │   ├── wishlist.js         # Wishlist helper
│   │   ├── home.js             # Homepage loader
│   │   ├── products.js         # Catalog & filters
│   │   ├── product-detail.js   # Product viewer & gallery
│   │   ├── checkout.js         # Order place & payment
│   │   ├── dashboard.js        # User profile & orders
│   │   └── admin.js            # Admin panel CRUD
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── products.html
│   │   ├── product-detail.html
│   │   ├── cart.html
│   │   ├── wishlist.html
│   │   ├── checkout.html
│   │   ├── order-success.html
│   │   ├── dashboard.html
│   │   └── admin.html
│   └── index.html              # Main homepage
└── README.md
```

---

## ⚡ Quick Start & Installation

### 1. Install Backend Dependencies

Navigate to `backend/` and install node packages:

```bash
cd backend
npm install
```

### 2. Configure Environment Variables (`backend/.env`)

Set up your `.env` file in `backend/`:

```env
PORT=5000
DATABASE_URL="postgresql://neondb_owner:npg_sample_pass@ep-sample-123456.us-east-2.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="ecommerce_super_secret_jwt_key_2026"
CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
NODE_ENV="development"
```

### 3. Initialize Prisma & Run Migrations

Generate the Prisma Client and push database schema to your Neon PostgreSQL instance:

```bash
npx prisma generate
npx prisma db push
```

Seed initial sample categories, products, admin user, and demo user:

```bash
npm run seed
```

### 4. Start the Application

Start the Express backend server:

```bash
npm start
# Or in development mode with auto-reload:
npm run dev
```

Visit the application in your browser:
- **Storefront**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🔑 Default Credentials

- **Demo Admin Account**:
  - Email: `admin@ecommerce.com`
  - Password: `admin123`
  - Access: Full access to `/pages/admin.html` (Add/Delete products with Cloudinary image upload, Category CRUD, Order status updater).

- **Demo User Account**:
  - Email: `user@ecommerce.com`
  - Password: `user123`
  - Access: Storefront, cart, wishlist, checkout, and order history dashboard.

---

## 🛡️ Security Features

- SQL Injection Protection via Prisma parameterized queries.
- Password Hashing using `bcryptjs` with salt rounds.
- JWT Authorization token verification middleware.
- Request rate limiting using `express-rate-limit`.
- Security HTTP Headers using `helmet`.

---

## 📜 License

This project is open-source and built for demonstration purposes. Inspired by Amazon and Flipkart design patterns.
