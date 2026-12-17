# Supabase Integration Setup Guide

## 1. Environment Variables

Copy `.env.example` to `.env` at `vicevault-ai/.env` (never commit `.env`):

```powershell
Copy-Item .env.example .env
```

Fill in your Supabase credentials:
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public client keys — safe for browser)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (server-side backend only — **never** expose the service-role key in `frontend/` or any `VITE_*` variable)

## 2. Database Schema & Row Level Security (RLS)

Run the SQL migration in `supabase/migrations/20261217000001_init_profiles_and_rls.sql` in your Supabase project's **SQL Editor** (or apply via Supabase CLI / MCP).

It creates:
- `public.profiles`, `public.projects`, and `public.clips`
- Strict Row Level Security (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`) with `(select auth.uid())` ownership policies for `authenticated` users only
- `private.handle_new_user()` trigger to auto-provision a profile row on registration

## 3. Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**, add:
- Site URL: `http://localhost:5173`
- Additional Redirect URLs:
  - `http://localhost:5173/reset-password`
  - `http://localhost:5173/login`
