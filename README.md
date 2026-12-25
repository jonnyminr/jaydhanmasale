# Jaydhan Masale — Artisanal Indian Spices E-Commerce

A full-stack e-commerce storefront for **Jaydhan Masale**, built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma + Neon PostgreSQL**, **Auth.js** (Mobile OTP + Google Sign-In + separate Admin login), **next-intl** (English, हिन्दी, मराठी), **Razorpay**, and **Cloudinary**.

### Key Features
- **Multilingual Storefront**: Instant switching between **English**, **हिन्दी**, and **मराठी** without changing URLs.
- **Stone-Ground Spice Catalog (`/shop`, `/products/[slug]`)**: Category filters, search, weight packs (`100g`, `1kg`), live stock, and India Post pincode delivery estimator.
- **Create Your Own Masala (`/create-your-masala`)**: Customers pick 2–10 ingredients, balance exact gram ratios (`100g` or `1kg`), save recipes, and order freshly milled custom blends.
- **Unified Customer Auth**: One **Log in or sign up** modal supporting **Continue with Google** and **Mobile +91 6-digit OTP** (no customer passwords), plus automatic mobile verification & account merging at checkout.
- **Cart, Checkout & India Post Orders (`/cart`, `/checkout`, `/orders`)**: Weight-slab shipping calculation, Razorpay Checkout + webhooks, order status timeline (`Paid → Blending → Packed → Shipped → Delivered`), and printable GST invoices.
- **Admin Dashboard (`/admin`, `/admin/ingredients`, `/admin/blends`)**: Separate admin login at `/admin-login`, ingredient inventory & multilingual catalog with Cloudinary image uploads, blend production queue, printable production job sheets, and FSSAI pouch labels.

---

## Beginner's Guide: Software to Install First (Do This Once!)

If you have never worked with Node.js or JavaScript projects before, follow these 3 simple steps in order before trying to run any commands.

### 1. Install Node.js (Required)
**What is Node.js?** It is the engine that runs the website on your computer. Installing Node.js also automatically installs **`npm`** (the tool that downloads code libraries and starts the server with `npm run dev`).

- **Download**: Go to [https://nodejs.org](https://nodejs.org)
- Click the big green **LTS (Long Term Support)** button (Node.js **20.x** or **22.x**). *Do not pick "Current" if you are unsure — LTS is the safest version.*
- Open the downloaded installer and click **Next → Accept → Next → Install** (keep all default checkboxes selected, especially *"Add to PATH"*).
- **Important**: After installation finishes, **close any open terminal or VS Code window and open a fresh one** so your computer recognizes the new `node` and `npm` commands.

**Check if it worked:**
Open **PowerShell** (on Windows, press the Windows key, type `PowerShell`, press Enter) or **Terminal** (on Mac) and type:
```bash
node -v
npm -v
```
You should see version numbers like `v20.18.0` and `10.8.2`.
> If it says `'node' is not recognized`, restart your computer once and try again.

### 2. Install VS Code (Recommended Code Editor)
- Download **Visual Studio Code** from [https://code.visualstudio.com](https://code.visualstudio.com).
- Open VS Code, click **File → Open Folder...**, and select the `jaydhanmasale` folder.
- To open the terminal inside VS Code, press **`Ctrl + ~`** (or click **Terminal → New Terminal** in the top menu).

### 3. Install Git (If Downloading Code via Git)
- Download Git from [https://git-scm.com/downloads](https://git-scm.com/downloads) and install with default options.
- *(If your teammate sent you a `.zip` folder and you already extracted it, you can skip Git for now.)*

---

## How to Run the Website on Your Computer

Once Node.js is installed, open the terminal inside the `jaydhanmasale` project folder and follow these steps:

### Step 1: Download all required project libraries
Run this command once (or whenever someone installs a new package):
```bash
npm install
```
Wait 1–2 minutes until it finishes and creates a `node_modules` folder. *(You might see minor warning lines — that is normal as long as there are no `ERR!` red lines at the bottom.)*

### Step 2: Set up your `.env` secrets file
The project uses a hidden file named `.env` to store database passwords and API keys. `.env` is never uploaded to GitHub, so ask your team lead for the `.env` values or copy `.env.example`:

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Mac / Linux:**
  ```bash
  cp .env.example .env
  ```

Open `.env` in VS Code and fill in the required keys (see [Environment Variables Explained](#environment-variables-explained) below).

> **Important:** At minimum, you **must** have `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `NEXTAUTH_SECRET` filled in to start and log into the website locally.

### Step 3: Set up the Database Connection
Run these commands to connect Prisma to PostgreSQL:

```bash
npx prisma generate
```

If you are connecting to a brand-new empty Neon database (not an already-populated team DB), also push the tables and load sample spices:
```bash
npx prisma db push
npm run db:seed
```

> **WARNING FOR ALL TEAMMATES:**
> Because our Neon database uses `prisma db push`, **NEVER** run `npx prisma migrate dev`, `npx prisma migrate reset`, or `npx prisma db push --force-reset`. Always ask before accepting any prompt that mentions dropping tables or data loss.

### Step 4: Start the Website (`npm run dev`)
```bash
npm run dev
```
Wait until the terminal displays:
```text
✓ Ready in ...
- Local: http://localhost:3000
```
Now open Chrome/Edge and visit **[http://localhost:3000](http://localhost:3000)**!

- Leave that terminal window open while you work.
- Whenever you save a code edit, the browser refreshes automatically.
- To **stop** the server, click inside the terminal and press **`Ctrl + C`**.

---

## How to Log In During Local Testing

### Customer Login (OTP or Google)
1. Click **Log in** on the site (`http://localhost:3000`).
2. **Mobile OTP**:
   - Enter any valid 10-digit Indian mobile number starting with `6–9` (for example, seeded customer `9820012345` or your own number).
   - Click **Send OTP**.
   - Look at your **VS Code terminal** (the window running `npm run dev`)! You will see a log line like:
     ```text
     [DEV OTP] Phone +91 9820012345 -> OTP 482913
     ```
   - Type those 6 digits into the OTP boxes on screen. *(If it is a new number, it will ask "What should we call you?" and create your customer account automatically.)*
3. **Google Login**: Click **Continue with Google** (works once `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are filled in `.env`).

### Admin Login (Store Owner Panel)
Admins use a **separate login page** (not the customer popup):
- Go to **[http://localhost:3000/admin-login](http://localhost:3000/admin-login)** (visiting `/admin` while logged out also sends you there).
- Seeded development admin account (`prisma/seed.ts`):
  - **Username**: `admin`
  - **Password**: `admin`
- Once logged in, you can access `/admin`, `/admin/ingredients`, and `/admin/blends`.

> **Security Reminder**: **Change these demo credentials and enforce a strong password policy before going live.**

---

## Troubleshooting Common Beginner Errors

| Problem you see | Why it happens & how to fix it |
|---|---|
| `'node' is not recognized` or `'npm' is not recognized` | Node.js is not installed yet, or you opened VS Code *before* installing Node.js. Install Node.js LTS from [nodejs.org](https://nodejs.org), then **close and reopen VS Code** (or restart your PC). |
| `MissingSecret: Please define a secret` | `NEXTAUTH_SECRET` in `.env` is missing or empty. Generate a random secret in terminal: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and paste it as `NEXTAUTH_SECRET="..."` in `.env`. |
| `Error: P1001: Can't reach database server` | Your internet is disconnected, or `DATABASE_URL` in `.env` is empty/wrong. Check your Neon connection string in `.env`. |
| `Port 3000 is already in use` | Another terminal is already running `npm run dev`. Close the old terminal (or press `Ctrl + C` in it) and try again. |
| Changes to `.env` aren't working | Stop the server (`Ctrl + C`) and run `npm run dev` again. Next.js only reads `.env` changes when restarted. |
| Prisma Client errors after pulling new code | Run `npx prisma generate` and restart `npm run dev`. |

---

## Environment Variables Explained

See [.env.example](.env.example) for the template.

| Variable | What it is for | Required locally? |
|---|---|---|
| `DATABASE_URL` / `DATABASE_URL_UNPOOLED` | Connection strings for your Neon PostgreSQL database | **Yes** |
| `NEXTAUTH_SECRET` | Secret string used to encrypt 30-day login session cookies & OTP HMACs | **Yes** |
| `NEXTAUTH_URL` | Website URL (`http://localhost:3000` locally; your live domain in production) | **Yes** |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Enables **Continue with Google** login | Only for Google sign-in |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay payment popup & server order creation (`rzp_test_*` in dev) | Only for testing payments |
| `RAZORPAY_WEBHOOK_SECRET` | Verifies Razorpay server webhook events (`/api/webhooks/razorpay`) | For webhook sync / prod |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Enables drag-and-drop image upload in `/admin/ingredients` | Only for image uploads |
| `NEON_*` | Populated by `neon deploy` for Neon Auth / Realtime / AI Gateway | Optional in dev |

---

## External Service Setup

### 1. Google OAuth Redirect URIs
In **Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs**, add these exact **Authorized redirect URIs**:
- Local dev: `http://localhost:3000/api/auth/callback/google`
- Production: `https://jaydhanmasale.onrender.com/api/auth/callback/google`

### 2. Razorpay Test Keys
1. Sign in to [https://dashboard.razorpay.com](https://dashboard.razorpay.com) and switch the top toggle to **Test Mode**.
2. Go to **Account & Settings → API Keys → Generate Test Key**.
3. Put the Key ID into both `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and the Key Secret into `RAZORPAY_KEY_SECRET` in `.env`.
4. Under **Webhooks**, point `/api/webhooks/razorpay` to your deployed URL for `payment.captured` and `payment.failed`, and save the secret as `RAZORPAY_WEBHOOK_SECRET`.

---

## Useful Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local development website at `http://localhost:3000` |
| `npm run build` | Checks everything and builds the production version of the app |
| `npm run typecheck` | Runs TypeScript (`tsc --noEmit`) to check for code type errors |
| `npm run lint` | Runs ESLint to catch code issues |
| `npx prisma studio` | Opens a visual browser viewer for your database tables |
| `npm run db:seed` | Safely seeds/updates sample spices, ingredients, and dev accounts |

---

## Folder Structure

```text
messages/                # UI text translations: en.json, hi.json, mr.json
prisma/
  schema.prisma          # Database models (Users, Products, CustomBlends, Ingredients, Orders, Payments)
  seed.ts                # Non-destructive upsert seed for spices, 20 ingredients, and dev accounts
public/
  images/spices/         # Spice images and brand artwork
src/
  auth.config.ts         # Edge-compatible Auth.js config (30-day JWT cookies)
  auth.ts                # Auth.js providers (Google, Phone OTP, Admin Credentials) & callbacks
  middleware.ts          # Protects customer routes (/?login=1) and /admin (/admin-login)
  app/
    admin/               # Admin dashboard, /admin/ingredients, /admin/blends
    admin-login/         # Separate admin username + password login page
    api/                 # REST API route handlers (checkout, webhooks, blends, admin, auth)
    create-your-masala/  # Custom masala builder page
    orders/              # Customer order tracking & printable GST invoice
    policies/            # Shipping, Refunds (incl. custom blends), Privacy, Terms
    shop/ & products/    # Product catalog & detail pages
  components/
    auth/                # AuthGate, LoginModal (Google + 6-digit OTP + Name prompt), OtpDigitInput
    admin/               # AdminShell, Ingredients CRUD, Blend queue & printable sheets/labels
    blend/               # Custom masala builder client & donut chart
    landing/             # Public landing sections (hero, featured, custom blend banner, FAQ, footer)
  config/
    site.ts              # Central brand name, FSSAI license placeholder, address & store details
  server/
    services/            # Business logic services (auth, blends, catalog, checkout, admin)
```

---

## Deployment (Render / Vercel + Neon) & Pre-Launch Checklist

1. Push your repository to GitHub (confirm `.env` is ignored and never committed).
2. Connect the repo to **Render** or **Vercel**, add all environment variables from `.env.example`, and ensure `NEXTAUTH_URL` matches your live HTTPS URL.
3. **Before going live**:
   - Change the seeded `admin` password (and remove or secure temporary dev accounts).
   - Set a unique 32+ character random `NEXTAUTH_SECRET`.
   - Update your real **14-digit FSSAI license number**, GSTIN, address, and support contact info in [src/config/site.ts](src/config/site.ts) and the `StoreSetting` database row.
   - Connect a live SMS provider for mobile OTPs and add live `RAZORPAY_KEY_*` keys + webhook secret.
   - Review all policy pages (`/policies/refunds`, `/policies/shipping`, `/policies/privacy`, `/policies/terms`) and verify custom blend ingredient prices and translations.
