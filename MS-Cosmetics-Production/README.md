# MS Cosmetics E-commerce Platform

A modern, real-time e-commerce platform built with HTML, CSS, JavaScript, and Supabase.

## 🚀 Features

- **Real-time Product Management:** Update products instantly via the Admin Dashboard.
- **Automated Order Notifications:** Admin receives an email instantly when a new order is placed.
- **Newsletter with Verification:** Secure subscription system with email verification to prevent fake signups.
- **Dynamic Flash Sale:** Set countdown timers and special offers from the admin panel.
- **Responsive Design:** Fully optimized for mobile, tablet, and desktop.
- **Dark Mode Support:** Seamless theme switching.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+), Lucide Icons.
- **Backend:** Supabase (PostgreSQL, Realtime, Edge Functions).
- **Communication:** Gmail SMTP via Supabase Edge Functions.

## 📁 Project Structure

- `index.html`: Main storefront.
- `admin.html`: Secure admin dashboard.
- `cart.html`: Shopping cart and checkout page.
- `product.html`: Detailed product view.
- `verify.html`: Newsletter email verification handler.
- `script.js`: Core frontend logic.
- `admin.js`: Backend management logic.
- `supabase-config.js`: Supabase connection credentials.
- `functions/`: Source code for backend Edge Functions.

## ⚙️ Setup

This project uses **Supabase** for its backend. To host it yourself:
1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run the SQL migrations from the database setup.
3. Update `supabase-config.js` with your project URL and Anon Key.
4. Deploy the Edge Functions for email automation.

---
Built with ❤️ by MS Cosmetics Team.
