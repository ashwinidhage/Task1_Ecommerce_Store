# Task 1: Simple E-Commerce Store (AlphaStore)

A modern, attractive, full-stack E-commerce Web Application built to fulfill **TASK 1** of the Alpha Tech Internship module.

---

## ✨ Features Implemented
1. **Product Listings & Grid:**
   - Pre-populated database with rich electronics, fashion, and accessories.
   - Dynamic search filtering and category tab navigation.
   - Star ratings, review counts, and badges.

2. **Dedicated Product Details Page:**
   - Full product breakdown, key specs list, image showcase, and instant Add-to-Cart.

3. **Interactive Shopping Cart:**
   - Quantity controls (+ / - / Delete).
   - Real-time subtotal and shipping cost calculations.
   - Cart badge persistence in `localStorage`.

4. **Order Processing:**
   - Complete checkout system creating order tracking IDs stored in JSON persistence.

5. **User Registration & Login Pages:**
   - Separate `login.html` and `register.html` pages with backend validation.

6. **REST API Backend (Express.js):**
   - Endpoints for products, user authentication, orders, and search.

---

## 🚀 How to Run Locally

1. Extract the `.zip` folder.
2. Open the project folder in **VS Code**.
3. Open Terminal (`Ctrl + ~`) and run:
   ```bash
   npm install
   npm start
   ```
4. Visit `http://localhost:3000` in your web browser.

---

## 📂 Project Directory Structure

```text
Task1_Ecommerce_Store/
├── package.json
├── server.js
├── README.md
├── data/
│   └── database.json
└── public/
    ├── index.html
    ├── product-details.html
    ├── cart.html
    ├── login.html
    ├── register.html
    ├── css/
    │   └── style.css
    └── js/
        ├── app.js
        └── auth.js
```
