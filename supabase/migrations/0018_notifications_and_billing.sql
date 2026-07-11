-- Migration 0018: Notifications and Billing Schemas, Tables, RLS, and RPC functions

CREATE SCHEMA IF NOT EXISTS notifications;
CREATE SCHEMA IF NOT EXISTS billing;

-- =========================================================================
-- notifications schema tables
-- =========================================================================

CREATE TABLE IF NOT EXISTS notifications.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    deep_link text NOT NULL,
    read boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
);

CREATE TABLE IF NOT EXISTS notifications.preferences (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email_enabled boolean NOT NULL DEFAULT true,
    push_enabled boolean NOT NULL DEFAULT true,
    in_app_enabled boolean NOT NULL DEFAULT true,
    daily_cap integer NOT NULL DEFAULT 5,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications.delivery_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id uuid REFERENCES notifications.notifications(id) ON DELETE SET NULL,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    channel text NOT NULL,
    status text NOT NULL,
    error_message text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- billing schema tables
-- =========================================================================

CREATE TABLE IF NOT EXISTS billing.subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    stripe_customer_id text,
    stripe_subscription_id text,
    plan_id text NOT NULL DEFAULT 'free',
    status text NOT NULL DEFAULT 'active',
    current_period_start timestamptz,
    current_period_end timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS billing.entitlements (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_id text NOT NULL DEFAULT 'free',
    features jsonb NOT NULL DEFAULT '{}',
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS billing.invoices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    stripe_invoice_id text UNIQUE,
    amount_due integer NOT NULL,
    amount_paid integer NOT NULL,
    currency text NOT NULL,
    status text NOT NULL,
    hosted_invoice_url text,
    invoice_pdf text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- Row Level Security (RLS) Configuration
-- =========================================================================

ALTER TABLE notifications.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications.delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing.invoices ENABLE ROW LEVEL SECURITY;

-- 1. Notifications: User can read and update (mark read) their own notifications
CREATE POLICY notifications_select_policy ON notifications.notifications
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY notifications_update_policy ON notifications.notifications
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 2. Preferences: User can read, insert, and update their own preferences
CREATE POLICY preferences_all_policy ON notifications.preferences
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 3. Delivery Logs: User can select their own delivery logs (read-only)
CREATE POLICY delivery_logs_select_policy ON notifications.delivery_logs
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- 4. Subscriptions: User can read their own subscriptions (read-only)
CREATE POLICY subscriptions_select_policy ON billing.subscriptions
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- 5. Entitlements: User can read their own entitlements (read-only)
CREATE POLICY entitlements_select_policy ON billing.entitlements
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- 6. Invoices: User can read their own invoices (read-only)
CREATE POLICY invoices_select_policy ON billing.invoices
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- =========================================================================
-- Append-Only Triggers Configuration (Immutability Enforcement)
-- =========================================================================

CREATE TRIGGER block_mutations_delivery_logs
    BEFORE UPDATE OR DELETE ON notifications.delivery_logs
    FOR EACH ROW
    EXECUTE FUNCTION enforce_append_only();

-- =========================================================================
-- Schema Modifications & Bootstrapping
-- =========================================================================

-- Add deletion scheduled field to identity profiles
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS deletion_scheduled_at timestamptz DEFAULT NULL;

-- Trigger function to bootstrap user metadata when a profile is created
CREATE OR REPLACE FUNCTION public.bootstrap_user_metadata()
RETURNS trigger AS $$
BEGIN
    -- Bootstrap notification preferences
    INSERT INTO notifications.preferences (user_id, email_enabled, push_enabled, in_app_enabled, daily_cap)
    VALUES (new.id, true, true, true, 5)
    ON CONFLICT (user_id) DO NOTHING;

    -- Bootstrap billing subscription
    INSERT INTO billing.subscriptions (user_id, plan_id, status)
    VALUES (new.id, 'free', 'active')
    ON CONFLICT (user_id) DO NOTHING;

    -- Bootstrap billing entitlements
    INSERT INTO billing.entitlements (user_id, plan_id, features)
    VALUES (
        new.id, 
        'free', 
        '{"byow_allowed": false, "roadmap_regen_cooldown_hours": 168, "unlimited_projects": false}'::jsonb
    )
    ON CONFLICT (user_id) DO NOTHING;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on profiles table
CREATE OR REPLACE TRIGGER on_profile_created_bootstrap
  AFTER INSERT ON identity.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.bootstrap_user_metadata();

-- Retroactively bootstrap existing profiles
INSERT INTO notifications.preferences (user_id)
SELECT id FROM identity.profiles
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO billing.subscriptions (user_id, plan_id, status)
SELECT id, 'free', 'active' FROM identity.profiles
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO billing.entitlements (user_id, plan_id, features)
SELECT id, 'free', '{"byow_allowed": false, "roadmap_regen_cooldown_hours": 168, "unlimited_projects": false}'::jsonb FROM identity.profiles
ON CONFLICT (user_id) DO NOTHING;

-- =========================================================================
-- Helper RPC functions
-- =========================================================================

-- SECURITY DEFINER RPC to send an in-app notification securely
CREATE OR REPLACE FUNCTION public.send_in_app_notification(
    p_user_id uuid,
    p_type text,
    p_title text,
    p_body text,
    p_deep_link text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, notifications, identity
AS $$
DECLARE
    v_pref record;
    v_sent_today integer;
    v_notif_id uuid;
BEGIN
    -- 1. Check preferences
    SELECT * INTO v_pref FROM notifications.preferences WHERE user_id = p_user_id;
    IF NOT FOUND THEN
        -- If no preferences, default to enabled with cap of 5
        v_pref := ROW(p_user_id, true, true, true, 5, now(), now());
    END IF;

    -- If in-app is disabled, reject early
    IF NOT v_pref.in_app_enabled THEN
        INSERT INTO notifications.delivery_logs (user_id, channel, status, error_message)
        VALUES (p_user_id, 'in_app', 'ignored', 'In-app notifications disabled by user preference');
        RETURN NULL;
    END IF;

    -- 2. Check daily cap
    SELECT COUNT(*) INTO v_sent_today
    FROM notifications.notifications
    WHERE user_id = p_user_id AND created_at >= date_trunc('day', now());

    IF v_sent_today >= v_pref.daily_cap THEN
        INSERT INTO notifications.delivery_logs (user_id, channel, status, error_message)
        VALUES (p_user_id, 'in_app', 'capped', 'Daily notification cap of ' || v_pref.daily_cap || ' reached');
        RETURN NULL;
    END IF;

    -- 3. Insert notification
    INSERT INTO notifications.notifications (user_id, type, title, body, deep_link)
    VALUES (p_user_id, p_type, p_title, p_body, p_deep_link)
    RETURNING id INTO v_notif_id;

    -- 4. Log delivery success
    INSERT INTO notifications.delivery_logs (notification_id, user_id, channel, status)
    VALUES (v_notif_id, p_user_id, 'in_app', 'delivered');

    RETURN v_notif_id;
END;
$$;
