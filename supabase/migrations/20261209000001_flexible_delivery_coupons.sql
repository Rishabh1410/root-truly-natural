-- Flexible Delivery & Quantity-Based Coupons Support
-- Adds target scope ('order' vs 'shipping'), min_quantity, condition_logic ('all'|'any'),
-- and apply_to_express flag to public.coupons.

ALTER TABLE public.coupons
  ADD COLUMN IF NOT EXISTS discount_target text NOT NULL DEFAULT 'order'
    CHECK (discount_target IN ('order', 'shipping')),
  ADD COLUMN IF NOT EXISTS min_quantity integer NOT NULL DEFAULT 0
    CHECK (min_quantity >= 0),
  ADD COLUMN IF NOT EXISTS condition_logic text NOT NULL DEFAULT 'all'
    CHECK (condition_logic IN ('all', 'any')),
  ADD COLUMN IF NOT EXISTS apply_to_express boolean NOT NULL DEFAULT false;

-- Seed a default flexible Free Delivery coupon (free shipping on Rs 599+ OR 2+ items)
INSERT INTO public.coupons (
  code,
  discount_type,
  discount_value,
  discount_target,
  min_order_amount,
  min_quantity,
  condition_logic,
  apply_to_express,
  start_date,
  end_date,
  max_uses,
  uses_count,
  is_active
)
SELECT
  'FREEDEL',
  'percentage',
  100,
  'shipping',
  599,
  2,
  'any',
  false,
  now(),
  now() + interval '365 days',
  500,
  0,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.coupons WHERE upper(code) = 'FREEDEL' AND deleted_at IS NULL
);
