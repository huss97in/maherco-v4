
-- 1. Create Tables

-- Clients Table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Projects Table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  total_value NUMERIC NOT NULL DEFAULT 0,
  amount_paid NUMERIC NOT NULL DEFAULT 0,
  status TEXT CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'ON_HOLD')) DEFAULT 'IN_PROGRESS',
  is_archived BOOLEAN DEFAULT FALSE,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Laborers Table
CREATE TABLE laborers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  designation TEXT,
  daily_rate NUMERIC NOT NULL DEFAULT 0,
  balance NUMERIC NOT NULL DEFAULT 0,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Transactions Table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  category TEXT CHECK (category IN ('INCOME', 'EXPENSE', 'WAGE', 'ADVANCE', 'BONUS', 'DEDUCTION')),
  amount NUMERIC NOT NULL,
  entity_id UUID, -- Can be project_id or laborer_id
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Users/Profiles Table (Supabase Auth will handle emails/passwords, this stores roles)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('ADMIN', 'VIEWER')) DEFAULT 'VIEWER',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE laborers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 3. Create Basic Policies (Allow all for now, or refine based on role)
-- Note: Replace 'authenticated' with proper policies for production
CREATE POLICY "Enable all for authenticated users" ON clients FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON projects FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON laborers FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for authenticated users" ON transactions FOR ALL TO authenticated USING (true);
CREATE POLICY "Enable all for profile owners" ON profiles FOR ALL TO authenticated USING (auth.uid() = id);
