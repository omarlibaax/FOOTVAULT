# FOOTVAULT

Football jersey shop: React storefront and admin dashboard, PHP REST API, MySQL database.

## Run it with XAMPP

You need XAMPP (PHP 8+) and Node.js 18+.

1. **Start XAMPP.** Open the XAMPP Control Panel and start **Apache** and **MySQL**.

2. **Create the database.** Open http://localhost/phpmyadmin, choose **Import**, select
   `database/footvault_db.sql` and press **Import**. This creates `footvault_db` with 76 sample jerseys.
   To add the 2020 to 2026 jerseys to a shop you already use, import `database/add_jerseys_2020_2026.sql` instead.
   Importing `footvault_db.sql` again resets the shop: every order, customer and product change is lost.

3. **Build the site and copy it to XAMPP.** In a terminal inside `FOOTVAULT/frontend`:

   ```powershell
   npm install
   ```
   ```powershell
   npm run deploy
   ```

4. **Open http://localhost/footvault**

`npm run deploy` copies the backend and the built site to `C:\xampp\htdocs\footvault`. Run it again after any
change. Uploaded images and your `config.local.php` in that folder are kept. If XAMPP is installed somewhere
else, set `XAMPP_HTDOCS` to its `htdocs` folder first.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@footvault.test` | `Admin@12345` |
| Customer | `customer@footvault.test` | `Customer@12345` |

**Change both before the shop goes online** (Account > Password). The admin dashboard is at `/footvault/admin`.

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
- **Shipping:** `shipping_fee` (9.99), `free_shipping_over` (250.00)
- **Site address:** `app_url`, where customers return after paying online

### Online payment (Stripe)

Only Cash on Delivery is offered until Stripe is set up. To turn it on:

1. Put your key in `stripe_secret_key`. Use a test key (`sk_test_...`) first.
2. In Stripe, add a webhook to `https://your-site/api/payments/webhook.php` with the events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `checkout.session.expired`.
   Put its signing secret in `stripe_webhook_secret`.

An order is marked as paid only after the server confirms it with Stripe, or receives a signed webhook with the
right amount. Refunds are made in Stripe; "Mark as refunded" in the dashboard only records them.

## Folders

```
FOOTVAULT/
  frontend/          React 18, Vite, Tailwind CSS, React Router, Axios, Lucide icons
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
    helpers/         Validation, cart pricing, orders, Stripe
    uploads/         Product images
  database/          footvault_db.sql, add_jerseys_2020_2026.sql
```

## API

Every answer is JSON: `{ "success": true, "message": "", "data": {} }`, or
`{ "success": false, "message": "", "errors": { "field": "..." } }`.
Requests that change data need the `X-CSRF-Token` header with the token from `GET /api/auth/me.php`.

| Area | Endpoints under `/api` |
|---|---|
| Auth | `GET auth/me` · `POST auth/register, login, logout` · `PUT auth/update-profile, change-password` |
| Products | `GET products/index, show?id=, filters` · admin: `POST products/create, upload-image` · `PUT products/update` · `DELETE products/delete?id=` |
| Categories | `GET categories/index` · admin: `POST categories/create` · `PUT categories/update` · `DELETE categories/delete?id=` |
| Cart | `GET cart/index` · `POST cart/add, merge, quote` · `PUT cart/update` · `DELETE cart/remove` |
| Orders | `POST orders/create, track` · `GET orders/index, show?id=` · admin: `PUT orders/update-status` |
| Payments | `GET payments/methods` · `POST payments/start, verify, webhook` |
| Customers (admin) | `GET customers/index, show?id=` · `PUT customers/update` |
| Dashboard (admin) | `GET admin/dashboard?days=30` |

All file names end in `.php`. `products/index` accepts `search`, `team` (club or national), `club`, `season`,
`size`, `category`, `min_price`, `max_price`, `sale`, `badge`, `featured`, `sort`, `page` and `per_page`.

## Database additions

The tables follow the project brief, with these extras:

- `product_categories` lets a jersey be in several categories, such as Club Jerseys and Home Jerseys.
- `products` has `team_type`, `kit_type`, `hero_image` and `is_featured`.
- `orders` stores the customer's contact details, city, country, subtotal and shipping fee. `user_id` is empty for guests.
- `users.is_active` lets an admin block an account.
- `auth_tokens` holds "remember me" sign-ins, and `login_attempts` slows down password guessing.

## Before going live

- Change the test passwords, give MySQL a password, and set it in `config.local.php`.
- Serve the site over HTTPS. Cookies are then marked secure automatically.
- Replace the sample images. Five come from the design reference and the rest are illustrations. Selling jerseys
  with club names, crests and sponsor logos needs permission from their owners.
- The shop does not send emails. Customers see their order on screen, in their account, or through "Track an order".

## If something does not work

| Problem | Fix |
|---|---|
| "The shop cannot reach its database" | Start MySQL in XAMPP and import the SQL file. If MySQL has a password, set `db_pass`. |
| Pages other than the homepage show 404 | Turn on `mod_rewrite` and `AllowOverride All` in Apache (both are on by default in XAMPP). |
| Another folder than `/footvault` | Set `VITE_BASE_PATH=/your-folder/` in `frontend/.env.local`, build, then copy the files there yourself. |
