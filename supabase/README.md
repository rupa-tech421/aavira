# AAVIRA Supabase Setup

## 1. Create a Supabase Project
Create a project at [supabase.com](https://supabase.com), then copy `.env.example` to `.env` in the repository root:

```bash
cp .env.example .env
```

Fill in:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never place your `service_role` key in `.env` or any frontend file.

## 2. Run Migrations
Execute the SQL files in order inside the Supabase SQL Editor (or via `supabase db push` if linked with Supabase CLI):

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_policies.sql`
3. `supabase/migrations/0003_storage_bucket.sql`

## 3. Load Demonstration Seed Data (Optional)
Run `supabase/seed.sql` in the SQL Editor to populate the 10 initial categories, 4 collections, and sample demonstration products/variants.

## 4. Create Your First Administrator Account
1. Register a normal account through the `/register` page on the website (all signups default to `customer` role).
2. In the Supabase Dashboard SQL Editor (which runs with privileged database access), promote that specific user to `admin`:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

Database RLS policies and triggers prevent regular users from modifying their own `role`.
