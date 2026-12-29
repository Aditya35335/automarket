# AutoMarket — Future Car Marketplace & 3D Showroom

A full-stack luxury & exotic vehicle marketplace featuring a neon cyberpunk glassmorphic UI, interactive 3D showroom (`<model-viewer>`), role-based Buyer / Seller / Admin flows, AI Showroom Concierge, AI Vehicle Spec Scanner, Cart & Wishlist management, and an Express + MySQL backend with automatic standalone demo fallback.

## Features
- **Marketplace Home & Featured Exotics (`index.html`):** 20 pre-seeded luxury/EV listings with INR formatting, horsepower/top-speed metrics, and animated specification modals.
- **Interactive 3D Showroom (`showroom.html`):** Interactive rotatable 3D car model (`models/car.glb`) powered by Google `<model-viewer>`.
- **Role-Based Auth & Profile Switcher (`login.html`, `signup.html`, `js/auth.js`):** Buyer, Seller, and Admin roles with one-click demo login buttons and dynamic navigation.
- **Buyer Cart & Wishlist (`cart.html`, `wishlist.html`):** Add/remove vehicles, live subtotal + 0.5% processing fee calculation, wishlist-to-cart transfer, and order reservation confirmation.
- **Seller Listing & AI Scan (`sell.html`):** Upload vehicle photos and auto-fill specs using local smart AI detection (or optional OpenAI GPT-4o Vision API key).
- **Seller Command Center (`dashboard.html`):** Live inventory count, average horsepower, total inventory volume in ₹ Cr, and inventory analytics snapshot.
- **AI Showroom Concierge (`chat.html`):** Answers speed, horsepower, budget, EV, and brand queries against live inventory offline (or via optional OpenAI API key).
- **Express + MySQL Backend (`server.js`, `database.sql`):** Runs immediately in Standalone Demo Mode without MySQL, or connects to MySQL when configured.

## Quickstart
```bash
npm install
npm start
```
Open `http://localhost:3000` in your browser.

### Optional MySQL Setup
1. Import `database.sql` into MySQL (`automarket` database).
2. Copy `.env.example` to `.env` and update `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `SESSION_SECRET`.
3. Restart with `npm start`.

## Demo Credentials
- **Buyer:** `buyer@automarket.demo` / `Buyer@123`
- **Seller:** `seller@automarket.demo` / `Seller@123`
- **Admin:** `admin@automarket.demo` / `Admin@123`
