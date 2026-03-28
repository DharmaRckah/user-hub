# MERN Assignment (MySQL + Redis + JWT + Google Login)

This project implements the assignment requirements with:

- Node.js + Express backend
- MySQL + Sequelize
- Redis caching (user list cache)
- JWT access/refresh token auth
- Email verification + forgot/reset password
- Multer image upload
- Express-validator request validation
- RBAC (admin-only delete)
- React + Vite frontend
- React Hook Form validation
- Pagination + search
- Profile image preview upload
- Route lazy-loading + responsive UI
- Google social login

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` values:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
- `CLIENT_URL` (usually `http://localhost:5173`)
- `REDIS_URL` (usually `redis://127.0.0.1:6379`)
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`
- `GOOGLE_CLIENT_ID`

Run backend:

```bash
npm run dev
```

## 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Update `frontend/.env` values:

- `VITE_API_BASE_URL=http://localhost:5000/api/v1`
- `VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com`

Run frontend:

```bash
npm run dev
```

## 3. Google Auth Setup (What You Need To Configure)

1. Open Google Cloud Console and create/select a project.
2. Go to `APIs & Services > OAuth consent screen` and configure app details.
3. Go to `APIs & Services > Credentials > Create Credentials > OAuth client ID`.
4. Choose `Web application`.
5. Add Authorized JavaScript origins:
   - `http://localhost:5173`
6. Copy the generated Client ID.
7. Set the same client ID in both:
   - `backend/.env` -> `GOOGLE_CLIENT_ID`
   - `frontend/.env` -> `VITE_GOOGLE_CLIENT_ID`

No Google client secret is required for this ID-token based frontend login flow.
