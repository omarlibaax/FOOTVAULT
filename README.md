# KICKZONE

The database is `kickzone_db` and the address is `/kickzone-shop`. Shops installed under the project's first name: see step 2.

Football and sports shop: React storefront and admin dashboard, PHP REST API, MySQL database.

**This is a university course demonstration.** It runs entirely on your own computer with XAMPP. It needs no paid
API, no billing account and no cloud service, and it never takes real money.

## What is real and what is simulated

| Feature | Status |
|---|---|
| Accounts, roles, products, stock, cart, orders, tracking, notifications, analytics | **Real.** Works on data in MySQL |
| Cash on Delivery | **Real order record.** The payment is recorded when an admin marks the order as delivered |
| EVC Plus Demo, Waafi Demo | **Simulated.** The tester chooses the result. Hormuud and Waafi are never contacted |
| Delivery steps | **Set by an admin by hand.** No courier or map service is connected |
| SMS and email | **Not included.** Customers get free in-app notifications instead |
| Stripe | **Turned off** by `demo_mode`. The code is kept as an example of a real integration |

## Run it with XAMPP

You need XAMPP (PHP 8+) and Node.js 18+.

1. **Start XAMPP.** Open the XAMPP Control Panel and start **Apache** and **MySQL**.

2. **Create the database.** Open http://localhost/phpmyadmin, choose **Import**, select
   `database/kickzone_db.sql` and press **Import**. This creates `kickzone_db` with 76 sample jerseys.
   To add the 2020 to 2026 jerseys to a shop you already use, import `database/add_jerseys_2020_2026.sql` instead.
   Then import `database/upgrade_sports_store.sql`, followed by `database/catalog_2026_27.sql`, in that order. They add
   boots, balls, socks, referee, training and fitness products. Last, import
   `database/upgrade_demo_orders.sql`, which adds demo payments, tracking history and notifications. These three can be run
   again and keep your orders and edits. Finally import `database/add_support_messages.sql`, for the Contact us page and the
   admin's Messages page. A shop that is already installed only needs this last file.
   Importing `kickzone_db.sql` again resets the shop: every order, customer and product change is lost.

   Already have a working shop and only need the new prices? Import `database/update_prices.sql` alone. Orders and accounts stay.
   Installed before 29 December 2026? Import `database/rename_to_kickzone.sql` first: it moves your data to `kickzone_db`,
   then `database/update_badges.sql`, so badges are worked out by the shop. Product photos you uploaded are in the old shop
   folder, `footvault-shop/uploads/products`: copy those that start with `jersey_` to `kickzone-shop/uploads/products`.

3. **Build the site and copy it to XAMPP.** In a terminal inside `KICKZONE/frontend`:

   ```powershell
   npm install
   ```
   ```powershell
   npm run deploy
   ```

4. **Open http://localhost/kickzone-shop**

`npm run deploy` copies the backend and the built site to `C:\xampp\htdocs\kickzone-shop`. Run it again after any
change. Uploaded images and your `config.local.php` in that folder are kept. If XAMPP is installed somewhere
else, set `XAMPP_HTDOCS` to its `htdocs` folder first.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@kickzone.test` | `Admin@12345` |
| Customer | `customer@kickzone.test` | `Customer@12345` |

**Change both before the shop goes online** (Account > Password). The admin dashboard is at `/kickzone-shop/admin`.

## Work on the code

```powershell
npm run dev
```

This opens the site at http://localhost:5174 and reloads as you edit `frontend/src`. API calls go to the copy in
XAMPP, so run `npm run deploy` once first.

To edit the PHP code without deploying each time, create `frontend/.env.local` containing
`VITE_API_TARGET=http://localhost:8001`, then run `npm run api` in a second terminal next to `npm run dev`.

## Settings

Defaults are in `backend/config/config.php` and match a fresh XAMPP (user `root`, no password). To change
something, copy `config.local.example.php` to `config.local.php` in the same folder and edit that file. Git
ignores it. Run `npm run deploy` afterwards.

- **Database:** `db_host`, `db_port`, `db_name`, `db_user`, `db_pass`
- **Shipping:** `shipping_districts` holds the fee for each district of Mogadishu, from 1.50 in Hodan, where the shop
  is, to 3.00 in the farthest ones. `free_shipping_over` (250.00) makes delivery free for large orders
- **Site address:** `app_url`, where customers return after paying online

- **Dark and light mode:** the sun or moon button in the header, the mobile menu or the admin menu. Dark is the default and the
  choice is remembered in that browser. The colors of both modes are at the top of `frontend/src/index.css`
- **Demo mode:** `demo_mode` (true). Keeps real payment services off, even if a key is present

## Demo payments

1. At checkout the customer picks **EVC Plus Demo** or **Waafi Demo**, both marked DEMO.
2. The order is saved as pending and its stock is reserved. A `payments` row is added with `is_demo = 1` and a reference
   such as `DEMO-EVC-1A2B3C4D5E6F`.
3. The demo page shows a simulated phone. The tester chooses **Approve**, **Decline** or **Not enough balance**.
   It never asks for a PIN.
4. An approved payment marks the order as paid and confirmed. A failed one is kept on record with its reason, and the
   customer can try again. The amount always comes from the order in the database, never from the browser.

An admin cannot move a demo order forward until it is paid.

## Order tracking

Pending, Confirmed, Processing, Packed, Shipped, Out for Delivery, Delivered.

- **Cash on Delivery:** the order waits at Pending until an admin presses **Approve order**. The number beside **Orders**
  in the admin menu counts the orders that wait.
- **EVC Plus Demo and Waafi Demo:** an approved payment confirms the order by itself. Until then it cannot move.
- After that, one button in the orders list or on the order page moves the order to its next step. Steps cannot be
  skipped. Delivering a cash order also records the payment.

Each change is stored in `order_status_history` with the time and the admin,
and the customer gets an in-app notification. An open order page checks for changes every 15 seconds and the bell every 20.
Orders only move forward. Cancelling puts the items back in stock.

## Showing the project

1. Sign in as the customer in one browser and as the admin in another (or a private window).
2. As the customer, buy a product with EVC Plus Demo. Choose **Not enough balance** first, then try again and approve.
3. As the admin, open the order and move it step by step, with a note on one of the steps.
4. Go back to the customer: the progress bar, the tracking history and the bell have changed.
5. Open the admin dashboard: sales, revenue, orders by status, payment methods and **Most bought products** include the order.

## Folders

```
KICKZONE/
  frontend/          React 18, Vite, Tailwind CSS, React Router, Axios, Lucide icons, Chart.js
    src/components/  Reusable parts (components/admin for the dashboard)
    src/pages/       Pages (account/ and admin/ inside)
    src/layouts/     Store, account and admin frames
    src/context/     Signed-in user, cart, messages
    src/hooks/       Loading data, forms, page titles
    src/services/    API calls and formatting
    scripts/         deploy.mjs
  backend/
    api/             One file per endpoint
    config/          Settings and database connection
    middleware/      Sessions, CSRF, access rights
    helpers/         Validation, cart pricing, orders, demo payments
    uploads/         Product images
  database/          kickzone_db.sql, add_jerseys_2020_2026.sql, upgrade_sports_store.sql, catalog_2026_27.sql,
                     upgrade_demo_orders.sql, add_support_messages.sql
```

## API

Every answer is JSON: `{ "success": true, "message": "", "data": {} }`, or
`{ "success": false, "message": "", "errors": { "field": "..." } }`.
Requests that change data need the `X-CSRF-Token` header with the token from `GET /api/auth/me.php`.

| Area | Endpoints under `/api` |
|---|---|
| Auth | `GET auth/me` · `POST auth/register, login, logout` · `PUT auth/update-profile, change-password` |
| Products | `GET products/index, show?id=, filters` · admin: `POST products/create, upload-image` · `PUT products/update, set-status` · `DELETE products/delete?id=` |
| Categories | `GET categories/index` · admin: `POST categories/create` · `PUT categories/update` · `DELETE categories/delete?id=` |
| Cart | `GET cart/index` · `POST cart/add, merge, quote` · `PUT cart/update` · `DELETE cart/remove` |
| Wishlist | `GET wishlist/index` · `POST wishlist/add` · `DELETE wishlist/remove?product_id=` |
| Reviews | `POST reviews/save` · `DELETE reviews/delete?id=` (only for products delivered to that customer) |
| Orders | `POST orders/create, track` · `GET orders/index, show?id=` · admin: `PUT orders/update-status` |
| Payments | `GET payments/methods` · `POST payments/demo` (simulated; `outcome` is `approve`, `decline` or `low_balance`) |
| Notifications | `GET notifications/index` · `PUT notifications/read` (`id` or `all: true`) |
| Help messages | `POST support/create` (guests too) · `GET support/index` (your own; admin: `scope=all`) · admin: `PUT support/update` (`reply` or `status`) |
| Customers (admin) | `GET customers/index, show?id=` · `PUT customers/update` |
| Dashboard (admin) | `GET admin/dashboard?days=30` |

The homepage shows every active product, one section per category. Sections are sorted by popularity: best sellers first, then the order of `POPULAR_TEAMS`
in `backend/helpers/products.php`.

All file names end in `.php`. `products/index` accepts `search`, `team` (club or national), `club`, `season`,
`size`, `category` (id or name), `brand`, `league`, `type`, `surface`, `min_price`, `max_price`, `sale`, `badge`, `featured`, `sort` (`newest`, `price_asc`,
`price_desc`, `popular`), `page` and `per_page`. Admins can add `scope=all` or `scope=draft`.

## Database additions

The tables follow the project brief, with these extras:

- `product_categories` lets a jersey be in several categories, such as Club Jerseys and Home Jerseys.
- `products` has `team_type`, `kit_type`, `hero_image` and `is_featured`.
- `products` also has `brand`, `product_type`, `model`, `surface`, `league`, `sku` and `status`.
- `product_sizes`, `cart_items` and `order_items` have a `color`, so stock is kept per color and size.
- `wishlist_items` and `product_reviews` hold saved products and customer reviews.
- `image_credits` names the author and licence of each openly licensed photo. The product page shows it. Keep these rows as long as the photo is used.
- `orders` stores the customer's contact details, district and city, country, subtotal and shipping fee. `user_id` is empty for guests.
- `order_status_history` keeps every status an order has had. `notifications` holds the in-app messages.
- `support_messages` holds the messages from the Contact us page, with the page and the error when the customer reports a problem.
- `payments` has `is_demo`, `payer_phone` and `failure_reason`. There is one row for each try.
- `users.is_active` lets an admin block an account.
- `auth_tokens` holds "remember me" sign-ins, and `login_attempts` slows down password guessing.

## Drafts

A product with `status = 'draft'` is hidden from customers. Products without a photo and the older sample
designs are drafts. **Admin > Products** has an Active and a Draft button on every row, so a product with a photo can be
shown or hidden without opening it. To sell one that has no photo, open **Admin > Products**, upload a photo you have permission to use,
check the price and stock, and change the status to Active.

## Before going live

- Change the test passwords, give MySQL a password, and set it in `config.local.php`.
- Serve the site over HTTPS. Cookies are then marked secure automatically.
- Replace the sample images. Selling jerseys
  with club names, crests and sponsor logos needs permission from their owners.
- The shop does not send emails. Customers see their order on screen, in their account, or through "Track an order".

## If something does not work

| Problem | Fix |
|---|---|
| "The shop cannot reach its database" | Start MySQL in XAMPP and import the SQL file. If MySQL has a password, set `db_pass`. |
| Pages other than the homepage show 404 | Turn on `mod_rewrite` and `AllowOverride All` in Apache (both are on by default in XAMPP). |
| Another folder than `/kickzone-shop` | Set `VITE_BASE_PATH=/your-folder/` in `frontend/.env.local`, build, then copy the files there yourself. |
