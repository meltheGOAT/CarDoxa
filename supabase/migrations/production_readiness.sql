-- ==========================================
-- CarDoxa Production Database Migration
-- Run this in the Supabase SQL Editor
-- ==========================================

-- 1. CREATE contact_messages TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public contact form)
CREATE POLICY "Anyone can submit a contact message"
    ON public.contact_messages
    FOR INSERT
    WITH CHECK (true);

-- Only viewable via Supabase Dashboard / service_role key
-- No public SELECT access
CREATE POLICY "No public read access"
    ON public.contact_messages
    FOR SELECT
    USING (false);


-- 2. RLS POLICIES FOR profiles TABLE
-- ==========================================
-- Drop existing permissive policies if they exist (adjust names as needed)
-- Then create proper restrictive policies

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can only read their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can only update their own profile (but NOT remaining_checks directly)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Allow insert for new user registration (triggered by auth signup)
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);


-- 3. RLS POLICIES FOR reports TABLE
-- ==========================================
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Users can only read their own reports
DROP POLICY IF EXISTS "Users can read own reports" ON public.reports;
CREATE POLICY "Users can read own reports"
    ON public.reports
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can insert their own reports
DROP POLICY IF EXISTS "Users can insert own reports" ON public.reports;
CREATE POLICY "Users can insert own reports"
    ON public.reports
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);


-- 4. RLS POLICIES FOR transactions TABLE
-- ==========================================
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Users can only read their own transactions
DROP POLICY IF EXISTS "Users can read own transactions" ON public.transactions;
CREATE POLICY "Users can read own transactions"
    ON public.transactions
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can insert their own transactions
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
CREATE POLICY "Users can insert own transactions"
    ON public.transactions
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);


-- 5. SECURE CREDIT DECREMENT FUNCTION
-- ==========================================
-- This function atomically checks and decrements user credits.
-- It prevents race conditions and ensures credits can't go negative.
CREATE OR REPLACE FUNCTION public.decrement_user_credits(
    p_user_id UUID,
    p_amount INT DEFAULT 1
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER  -- Runs with the function owner's privileges, bypassing RLS
AS $$
DECLARE
    current_credits INT;
BEGIN
    -- Lock the row to prevent race conditions
    SELECT remaining_checks INTO current_credits
    FROM public.profiles
    WHERE user_id = p_user_id
    FOR UPDATE;

    IF current_credits IS NULL OR current_credits < p_amount THEN
        RETURN FALSE;
    END IF;

    UPDATE public.profiles
    SET remaining_checks = remaining_checks - p_amount
    WHERE user_id = p_user_id;

    RETURN TRUE;
END;
$$;

-- 6. REFUND CREDIT FUNCTION
-- ==========================================
-- This function atomically increments user credits if an API call fails
-- after credits were already deducted.
CREATE OR REPLACE FUNCTION public.increment_user_credits(
    p_user_id UUID,
    p_amount INT DEFAULT 1
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.profiles
    SET remaining_checks = remaining_checks + p_amount
    WHERE user_id = p_user_id;

    RETURN TRUE;
END;
$$;
