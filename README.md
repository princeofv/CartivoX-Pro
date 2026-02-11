# 🛒 CartivoX Pro

**Blazing Fast. Beautifully Animated. Built to Scale.**

A premium, production-ready e-commerce web application built with Next.js 15, TypeScript, and modern web technologies. Designed to be ThemeForest-quality with stunning animations, dark/light mode, Razorpay payments, and a full admin dashboard.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

### 🏪 Storefront
- **Beautiful Homepage** with hero section, featured products, categories, and CTA
- **Product Listing** with search, filters, sorting, and pagination
- **Product Detail** pages with image galleries, ratings, and related products
- **Categories** browsing with product counts
- **Shopping Cart** with slide-out drawer, quantity management, and coupon support
- **Checkout Flow** with address selection, order summary, and Razorpay payment

### 👤 User Dashboard
- **Order History** with detailed order view
- **Address Management** with add/edit/delete
- **Profile Settings** with name and phone update

### 🔐 Admin Dashboard
- **Dashboard** with revenue, orders, products, and customers stats
- **Product Management** — full CRUD with images, categories, pricing
- **Category Management** — create, edit, delete categories
- **Order Management** — view all orders, update status
- **Coupon Management** — create and manage discount codes
- **User Management** — view all registered users

### 🎨 UI/UX
- **Dark/Light Mode** with system preference detection
- **Framer Motion Animations** — page transitions, scroll reveals, hover effects, stagger animations
- **Fully Responsive** — mobile-first with bottom navigation on mobile
- **Glassmorphism & Gradients** — premium visual effects
- **Loading Skeletons** — smooth loading states

### 🔧 Technical
- **Next.js 15 App Router** with Server Components & Server Actions
- **TypeScript** with strict mode, no `any` types
- **Prisma ORM** with MongoDB Atlas
- **JWT Authentication** with cookie-based sessions
- **Razorpay Integration** with order creation, payment verification, and webhooks
- **Zustand** for client state (cart, UI)
- **TanStack Query** for server state
- **Zod** validation schemas
- **React Hook Form** for form handling

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd cartivox-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your values:
   ```env
   DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/cartivox?retryWrites=true&w=majority"
   JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
   RAZORPAY_KEY_ID="your_razorpay_key_id"
   RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
   RAZORPAY_WEBHOOK_SECRET="your_webhook_secret"
   NEXT_PUBLIC_RAZORPAY_KEY_ID="your_razorpay_key_id"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```
   > **Note:** Get your MongoDB connection string from [MongoDB Atlas](https://cloud.mongodb.com/)

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed the database**
   ```bash
   npm run db:seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open** [http://localhost:3000](http://localhost:3000)

---

## 📋 Demo Credentials

| Role     | Email                  | Password     |
|----------|------------------------|--------------|
| Admin    | admin@cartivox.com     | admin123     |
| Customer | customer@cartivox.com  | customer123  |

**Test Coupon Codes:** `WELCOME10` (10% off), `FLAT200` (₹200 off), `SUMMER25` (25% off)

---

## 📁 Project Structure

```
├── app/
│   ├── (admin)/          # Admin dashboard layout & pages
│   │   └── admin/        # Dashboard, products, categories, orders, coupons, users
│   ├── (auth)/           # Login & Register pages
│   ├── (store)/          # Storefront layout & pages
│   │   ├── account/      # User dashboard (orders, addresses, profile)
│   │   ├── categories/   # Category listing
│   │   ├── checkout/     # Checkout, success, failed pages
│   │   └── products/     # Product listing & detail
│   └── api/              # API routes
│       ├── admin/        # Admin CRUD endpoints
│       ├── auth/         # Auth endpoints
│       ├── addresses/    # Address CRUD
│       ├── categories/   # Category listing
│       ├── coupons/      # Coupon validation
│       ├── orders/       # Order creation & verification
│       ├── products/     # Product listing & detail
│       └── webhook/      # Razorpay webhooks
├── components/
│   ├── animations/       # Framer Motion components
│   ├── layout/           # Header, Footer, Cart, Mobile Nav
│   └── ui/               # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/                  # Core utilities
│   ├── actions.ts        # Server actions
│   ├── auth.ts           # JWT authentication
│   ├── prisma.ts         # Database client
│   ├── razorpay.ts       # Payment integration
│   ├── utils.ts          # Helper functions
│   └── validations.ts    # Zod schemas
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── store/                # Zustand stores
├── types/                # TypeScript interfaces
└── public/               # Static assets
```

---

## 🛠️ Available Scripts

| Command             | Description                    |
|---------------------|--------------------------------|
| `npm run dev`       | Start development server       |
| `npm run build`     | Build for production           |
| `npm run start`     | Start production server        |
| `npm run lint`      | Lint the codebase              |
| `npm run format`    | Format code with Prettier      |
| `npm run db:push`   | Push schema to database        |
| `npm run db:seed`   | Seed the database              |
| `npm run db:studio` | Open Prisma Studio             |
| `npm run db:reset`  | Reset database                 |

---

## 💳 Payment Integration (Razorpay)

1. Create a [Razorpay account](https://razorpay.com)
2. Get your API keys from the Razorpay Dashboard
3. Add keys to `.env` file
4. For webhooks, set the endpoint to `https://yourdomain.com/api/webhook/razorpay`

---

## 🌐 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

### Environment Variables for Production
- Use a MongoDB Atlas production cluster
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET` (32+ characters)
- Configure Razorpay production keys
- Whitelist Vercel's IP ranges in MongoDB Atlas Network Access

---

## 📄 License

This project is licensed under the MIT License.

---

## 🙏 Credits

Built with ❤️ using:
- [Next.js](https://nextjs.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Prisma](https://prisma.io)
- [Framer Motion](https://framer.com/motion)
- [Razorpay](https://razorpay.com)
- [Zustand](https://zustand-demo.pmnd.rs)
- [Lucide Icons](https://lucide.dev)
- [Unsplash](https://unsplash.com) (demo images)
