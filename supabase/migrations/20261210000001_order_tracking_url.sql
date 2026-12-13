-- Add optional courier tracking URL column on orders so Admin can save a clickable tracking link.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tracking_url text;
