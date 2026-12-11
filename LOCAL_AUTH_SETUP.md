# TABENAVI local database + email/password login setup

This project now supports local email/password registration and login. It does not require the managed TABENAVI OAuth service for local development.

## 1. Install dependencies

Open PowerShell in the project folder and run:

```powershell
npm install
```

## 2. Create a MySQL database

Start MySQL, then run this in MySQL Workbench or the MySQL command line:

```sql
CREATE DATABASE tabenavi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Use a MySQL account that has permission to create and modify tables in this database.

## 3. Create your local `.env`

In PowerShell, from the project folder:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Open `.env` and update `DATABASE_URL` with your own MySQL username and password. For example:

```dotenv
DATABASE_URL=mysql://root:YOUR_MYSQL_PASSWORD@127.0.0.1:3306/tabenavi
```

Replace `YOUR_MYSQL_PASSWORD`; do not copy that example value literally. If your password contains URL-special characters, URL-encode them. Do not share or commit `.env`.

The `tabenavi_OAUTH_*` variables can remain empty for local email/password login. The local development JWT secret fallback is only for development; set a long, random `tabenavi_JWT_SECRET` before production deployment.

## 4. Create/update the database tables

```powershell
npm run db:push
```

This generates/applies the Drizzle migration for the current schema, including the password hash field and unique email index.

## 5. Add the sample restaurant/menu data

```powershell
npm run db:seed
```

The restaurant and menu content in this project is illustrative demo content. It is not verified live restaurant/business data.

## 6. Start the website

```powershell
npm run dev
```

Open `http://localhost:3000`, then use:
- `http://localhost:3000/signup` to create an account
- `http://localhost:3000/login` to log in
- `http://localhost:3000/profile` to view/edit your profile
- `http://localhost:3000/reservations` to view your reservations

Passwords are hashed with Node.js `scrypt`; the raw password is not stored in MySQL. Sessions use an HTTP-only cookie. Login and registration have basic in-process rate limits.

## Important limitations

- Password reset is not enabled because no email delivery provider is configured.
- This is a local-development configuration. Before deploying publicly, configure a strong `tabenavi_JWT_SECRET`, HTTPS, trusted proxy settings if applicable, and production database credentials.
- The existing managed OAuth integration can still be used if real project credentials are supplied, but local login does not depend on those credentials.
