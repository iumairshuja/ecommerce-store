# 🛍️ E-Commerce Website – Technical Specification (Next.js Based)

## 1. Overview
A simple e-commerce web application built using **Next.js**.  
Users can browse products by category, add them to their cart, and complete checkout.  
The checkout page contains a form; clicking **“Checkout”** will trigger a **printable order summary**.

---

## 2. Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend Framework** | Next.js 14 (App Router) |
| **UI Styling** | Tailwind CSS |
| **State Management** | Context API or Zustand |
| **Auth** | NextAuth.js (JWT or Credentials Provider) |
| **Database** | MongoDB (via Mongoose) or PostgreSQL (via Prisma) |
| **API** | Next.js API Routes |
| **Deployment** | Vercel / AWS / Localhost (dev) |

---

## 3. Core Features

### 3.1 Authentication
- Implement **NextAuth.js** for login & registration.
- User data stored in database.
- Auth pages:
  - `/login` — existing user sign-in
  - `/register` — new user registration
- Authenticated users can persist cart data.

### 3.2 Product Listing
- Page: `/` or `/products`
- Displays:
  - Product image
  - Name
  - Price
  - Short description
  - “Add to Cart” button
- Data fetched from `/api/products`.
- Products can be filtered by **category** via query param (`/products?category=electronics`).

### 3.3 Categories
- Sidebar or navbar dropdown listing categories.
- Clicking a category filters products.

### 3.4 Shopping Cart
- Implemented via Context API or Zustand.
- Features:
  - Add/remove/update quantity
  - View total count and price
  - `/cart` page showing items list and total
- “Proceed to Checkout” button navigates to `/checkout`.

### 3.5 Checkout Page
- Page: `/checkout`
- Displays:
  - Summary of cart items
  - Checkout form with fields:
    - Full Name
    - Email
    - Address
    - Payment Method (dropdown)
- Button: **“Checkout”**
  - On click: triggers `window.print()` to print checkout summary.
  - Optional: clear cart after print.

### 3.6 Order Summary / Print
- Printable page layout includes:
  - Customer details
  - List of items with quantity & total
  - “Thank you for your order” message

---

## 4. API Endpoints

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/api/auth/register` | POST | Create user |
| `/api/auth/login` | POST | Authenticate user |
| `/api/products` | GET | Get all products |
| `/api/products/[id]` | GET | Get single product details |
| `/api/categories` | GET | Get category list |
| `/api/orders` | POST | Save order info after checkout |

---

## 5. Pages & Routes Structure

```
/ (Home - product listing)
/login
/register
/products
/products/[id]
/cart
/checkout
/api/... (API routes)
```
_______________


Here is a proposed 5-phase plan to develop the Next.js E-Commerce website based on your technical specification:

## E-Commerce Website Development Plan (5 Phases)

| Phase | Focus Area | Key Deliverables | Estimated Effort |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Setup & Core Structure** | Initialized Next.js project, Tailwind CSS setup, Basic routing, & Data Models. | Initial Setup |
| **Phase 2** | **Authentication & Product Data** | Fully functional User Auth (Login/Register), Mocked/Static Product Data display. | Backend/Auth Focus |
| **Phase 3** | **Shopping Cart Logic** | State management implementation, Full CRUD functionality for the cart, Cart UI. | State/Cart Focus |
| **Phase 4** | **Checkout & API Integration** | Checkout form, API endpoint for order submission, Cart clearing. | Checkout/API Focus |
| **Phase 5** | **Finalization & Print Functionality** | Deployable build, Printable Order Summary, Final testing, and refinement. | Polish/Deploy Focus |

---

### Phase 1: Setup & Core Structure (Foundation)

**Goal:** Establish the development environment, project structure, and foundational styling.

1.  **Project Initialization:**
    *   Create a new Next.js 14 project (App Router).
    *   Initialize **TypeScript (Recommended)** or JavaScript setup.
2.  **Styling & Layout:**
    *   Install and configure **Tailwind CSS**.
    *   Create base layouts (e.g., `layout.tsx`, `Navbar`, `Footer`).
3.  **Database & Schema Setup (Initial):**
    *   Set up **MongoDB** connection locally.
    *   Define initial Mongoose schemas for **User** and **Product**.
4.  **Routing Setup:**
    *   Implement the basic page routes: `/`, `/login`, `/register`, `/cart`, `/checkout`.

### Phase 2: Authentication & Product Data (Core Functionality)

**Goal:** Implement user sign-in/registration and display product data.

1.  **Authentication Implementation:**
    *   Integrate **NextAuth.js**.
    *   Implement `/api/auth/register` (POST) and `/api/auth/login` (POST logic via NextAuth).
    *   Build functional `/login` and `/register` pages.
2.  **API & Product Fetching:**
    *   Create API routes: `/api/products` (GET) and `/api/categories` (GET).
    *   I will populate the database with sample product data. Handle images properly.
3.  **Product Listing Page (`/` or `/products`):**
    *   Implement the UI to display products (image, name, price, description).
    *   Fetch data from `/api/products`.
    *   Implement basic category filtering via query params (static rendering/mocking the filter functionality initially).

### Phase 3: Shopping Cart Logic (State Management)

**Goal:** Implement robust state management for the cart functionality.

1.  **State Management Setup:**
    *   Choose and set up **Context API** or **Zustand**.
    *   Create the central Cart Store/Context.
2.  **Cart Operations:**
    *   Implement functions for **Add to Cart**, **Remove Item**, and **Update Quantity**.
    *   Implement logic to calculate **Total Price** and **Item Count**.
3.  **Persistence (Optional/Stretch):**
    *   Implement logic to persist the cart state to Local Storage or link it to the authenticated user's record in the database (as per spec).
4.  **Cart Page (`/cart`):**
    *   Build the `/cart` page displaying the list of items and totals.
    *   Add the **“Proceed to Checkout”** button linking to `/checkout`.

### Phase 4: Checkout & API Integration (Transaction Point)

**Goal:** Build the checkout process and connect it to the backend for order creation.

1.  **Checkout Page (`/checkout`):**
    *   Display the cart summary (read-only).
    *   Implement the checkout form with fields: Full Name, Email, Address, Payment Method (dropdown).
    *   Basic client-side validation for the form.
2.  **Order API Integration:**
    *   Create the `/api/orders` (POST) endpoint.
    *   On clicking **“Checkout”** (before printing):
        *   Collect form data + cart data.
        *   Send a POST request to `/api/orders` to save the order to the database.
3.  **Cart State Update:**
    *   After successful API submission, clear the cart state.

### Phase 5: Finalization & Print Functionality (Polish & Deployment Prep)

**Goal:** Implement the unique printing requirement and prepare for deployment.

1.  **Printable Order Summary Implementation:**
    *   Design the CSS for the printable view (using `@media print`).
    *   On clicking **“Checkout”** (after API call succeeds):
        *   Trigger **`window.print()`** to open the print dialog with the formatted summary.
        *   Ensure the summary includes customer details, item list, and a "Thank you" message.
2.  **Category Filtering (Final):**
    *   Finalize dynamic product filtering using the category query parameter, fetching from the API.
3.  **Testing & Refinement:**
    *   Thorough end-to-end testing (Auth -> Cart -> Checkout -> Print).
    *   Review code for adherence to spec (e.g., use of NextAuth, App Router structure).
4.  **Deployment Preparation:**
    *   Configure environment variables.
    *   Prepare for deployment on **Vercel** or chosen platform.
    