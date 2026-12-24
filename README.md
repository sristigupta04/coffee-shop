# ☕ BrewBites – Full-Stack Coffee Shop

A modern, full-stack coffee shop e-commerce application built to deliver a seamless online shopping experience. BrewBites allows customers to explore coffee products, manage their carts, place orders, apply coupons, and make secure online payments.

**Live Website:** https://brewbitesship.netlify.app/

**GitHub Repository:** https://github.com/sristigupta04/coffee-shop

---

## 📌 Project Overview

BrewBites is a full-stack coffee shop platform designed with a modern user interface and a powerful backend architecture.

The application provides customer authentication, product management, shopping cart functionality, order processing, coupon discounts, online payments, and an admin dashboard for managing the store.

The project focuses on secure authentication, reliable database operations, scalable backend architecture, and a smooth shopping experience.

## ✨ Key Features

### 🛍️ Customer Experience
- Browse coffee products and product details.
- Add products to the shopping cart.
- Update product quantities and remove items.
- Secure user registration and login.
- Google authentication support.
- Customer profile management.
- Password management.
- Smooth checkout experience.
- Apply coupon codes and receive discounts.
- View and manage orders.

### 💳 Payment Integration
- Razorpay payment gateway integration.
- Online payment processing.
- Payment verification.
- Discounted checkout totals.
- Payment and order status management.

### 🛠️ Admin Dashboard
- Admin-only authentication and access.
- Manage products and store inventory.
- Manage customer orders.
- Track order statuses.
- View sales and business analytics.
- Manage store operations.

### ⚙️ Backend Features
- REST API architecture.
- PostgreSQL database integration.
- Prisma ORM.
- Secure authentication and authorization.
- Database migrations.
- Redis integration.
- Background job processing.
- Cloudinary integration for media management.
- Server-side validation and error handling.

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | NextAuth.js |
| Payment Gateway | Razorpay |
| Image Management | Cloudinary |
| Caching / Queue | Redis |
| Background Jobs | Queue Worker |
| Deployment | Netlify |
| Version Control | Git & GitHub |

## 🏗️ Application Architecture

```text
BrewBites
│
├── Frontend
│   ├── Home Page
│   ├── Product Listing
│   ├── Product Details
│   ├── Shopping Cart
│   ├── Authentication
│   ├── Customer Profile
│   ├── Checkout
│   └── Admin Dashboard
│
├── Backend
│   ├── Authentication APIs
│   ├── Product APIs
│   ├── Cart APIs
│   ├── Order APIs
│   ├── Coupon APIs
│   ├── Payment APIs
│   └── Admin APIs
│
├── Database
│   └── PostgreSQL + Prisma
│
└── Services
    ├── Razorpay
    ├── Cloudinary
    └── Redis + Background Jobs
```

## 🚀 Getting Started

Follow these instructions to run BrewBites locally.

### 1. Clone the Repository

```bash
git clone https://github.com/sristigupta04/coffee-shop.git
```

### 2. Navigate to the Project

```bash
cd coffee-shop
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Add the required configuration:

```env
DATABASE_URL="your_postgresql_connection_url"
SHADOW_DATABASE_URL="your_shadow_database_url"

NEXTAUTH_SECRET="your_auth_secret"
NEXTAUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"

RAZORPAY_KEY_ID="your_razorpay_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"

NEXT_PUBLIC_RAZORPAY_KEY_ID="your_public_razorpay_key_id"

CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"

REDIS_URL="redis://localhost:6379"
```

**Important:** These are configuration placeholders. Check the application's actual environment-variable references before running it. Some integrations may be optional depending on your setup.

Never commit your `.env` file or expose private API keys.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Run Database Migrations

```bash
npx prisma migrate deploy
```

For local development when creating new migrations:

```bash
npx prisma migrate dev
```

### 7. Start Redis

Make sure Redis is running and its connection URL matches your environment configuration.

### 8. Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma Client and build Next.js application |
| `npm run lint` | Run lint checks |
| `npm run typecheck` | Check TypeScript types |
| `npm run worker` | Start background job worker |

## 💳 Payment Workflow

BrewBites integrates Razorpay to support online payments.

The general payment flow:

1. Customer adds products to the cart.
2. Customer proceeds to checkout.
3. Applicable coupon discounts are calculated.
4. Backend creates a payment order.
5. Customer completes payment through Razorpay.
6. Payment details are verified by the backend.
7. Order and payment statuses are updated.

## 🗄️ Database

BrewBites uses PostgreSQL with Prisma ORM.

The database manages application information such as:

- Users and authentication.
- Products and inventory.
- Shopping carts.
- Orders and order items.
- Coupons and discounts.
- Payment transactions.
- Customer profiles.

Prisma migrations are used to manage database schema changes.

## ☁️ Deployment

The application is deployed using Netlify.

**Live Application:** https://brewbitesship.netlify.app/

Deployment requirements:

1. Connect the GitHub repository to Netlify.
2. Configure the required environment variables.
3. Connect the production PostgreSQL database.
4. Configure Prisma Client generation.
5. Configure the production build command.
6. Deploy the application.
7. Verify production APIs and payment integration.

Build command:

```bash
npm run build
```

Ensure that production database connectivity and all required environment variables are configured before deployment.

## 🔐 Security Considerations

- Keep secret keys in environment variables.
- Never expose private payment credentials.
- Validate payment signatures on the server.
- Restrict admin routes to authorized administrators.
- Validate user input on the backend.
- Use secure authentication practices.
- Protect sensitive customer information.

## 🎯 Future Improvements

- Advanced order tracking.
- Customer reviews and ratings.
- Loyalty and rewards program.
- Email notifications.
- Advanced sales analytics.
- Improved product recommendations.
- Enhanced inventory management.
- Performance optimization.

## 👩‍💻 Developer

**Sristi Gupta**

MERN Stack & Full-Stack Developer

- GitHub: https://github.com/sristigupta04
- Portfolio: https://sristigupta04-portfolio.onrender.com/

## 📄 License

This project is developed as a personal full-stack development project. All rights reserved unless otherwise specified.

---

⭐ If you find this project interesting, feel free to explore the live application and GitHub repository.

**Built with ❤️ by Sristi Gupta | BrewBites – Coffee Shop**
