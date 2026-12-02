-- AAVIRA Demonstration Seed Data
-- Run in Supabase SQL Editor after running migrations 0001, 0002, and 0003.
-- Note: Sample products and imagery are strictly for demonstration purposes.

-- 1. Initial Categories (10 required categories)
insert into public.categories (name, slug, description, image_url, is_active, display_order)
values
  ('Sarees', 'sarees', 'Handwoven organza, tissue, and Chanderi silk sarees with delicate zari borders.', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80', true, 1),
  ('Lehengas', 'lehengas', 'Sculptural festive lehengas crafted in raw silk, tulle, and artisanal resham.', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80', true, 2),
  ('Kurta Sets', 'kurta-sets', 'Effortless Chanderi and mulberry kurta sets tailored for intimate gatherings.', 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80', true, 3),
  ('Dresses', 'dresses', 'Fluid resort and evening dresses infused with subtle Indian textile craft.', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80', true, 4),
  ('Gowns', 'gowns', 'Floor-grazing draped gowns with hand-beaded bodices and sheer capes.', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80', true, 5),
  ('Co-ord Sets', 'co-ord-sets', 'Modern tailored separates in breathable linen-silk and muted botanical motifs.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80', true, 6),
  ('Tops', 'tops', 'Architectural blouses, embroidered camisoles, and silk wrap tops.', 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80', true, 7),
  ('Skirts', 'skirts', 'Pleated tissue, crushed silk, and flared festive skirts.', 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80', true, 8),
  ('Jumpsuits', 'jumpsuits', 'Draped crepe and organza-cape jumpsuits balancing ease and poise.', 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80', true, 9),
  ('Ethnic Wear', 'ethnic-wear', 'Anarkalis, shararas, and heirloom festive ensembles.', 'https://images.unsplash.com/photo-1583391733981-8b53087f1e7d?auto=format&fit=crop&w=900&q=80', true, 10)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  display_order = excluded.display_order;

-- 2. Collections
insert into public.collections (name, slug, description, hero_image_url, is_active, is_featured, display_order)
values
  ('Udaipur Dusk', 'udaipur-dusk', 'Warm champagne tissue, dusk rose embroidery, and twilight silhouettes inspired by lakefront courtyards.', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80', true, true, 1),
  ('Ivory Looms', 'ivory-looms', 'Unbleached Chanderi, handspun khadi silk, and tonal threadwork celebrating quiet minimalism.', 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1200&q=80', true, true, 2),
  ('Rosewood Festive', 'rosewood-festive', 'Sculptural lehengas and draped sarees in antique rose, espresso, and brushed gold.', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1200&q=80', true, true, 3),
  ('Atelier Resort', 'atelier-resort', 'Breezy linen-silk co-ords, draped jumpsuits, and sunlit silhouettes for destination celebrations.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80', true, false, 4)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  hero_image_url = excluded.hero_image_url,
  is_featured = excluded.is_featured,
  display_order = excluded.display_order;

-- 3. Sample Demonstration Products
with
  cat as (select id, slug from public.categories),
  col as (select id, slug from public.collections)
insert into public.products (
  name, slug, description, price_inr, sale_price_inr,
  category_id, collection_id, sku, stock_quantity,
  is_featured, is_new_arrival, is_published
)
values
  (
    'Meher Ivory Organza Saree',
    'meher-ivory-organza-saree',
    'Demonstration garment: Handwoven silk organza saree in warm ivory finished with tonal champagne zardozi scalloping and a raw silk blouse piece.',
    28500, null,
    (select id from cat where slug = 'sarees'),
    (select id from col where slug = 'ivory-looms'),
    'AAV-SAR-001', 12, true, true, true
  ),
  (
    'Noor Dusk Rose Tissue Saree',
    'noor-dusk-rose-tissue-saree',
    'Demonstration garment: Luminous crushed tissue saree in muted dusk rose with fine antique gota edging for evening receptions.',
    34000, 31500,
    (select id from cat where slug = 'sarees'),
    (select id from col where slug = 'udaipur-dusk'),
    'AAV-SAR-002', 8, true, true, true
  ),
  (
    'Ruhani Champagne Raw Silk Lehenga',
    'ruhani-champagne-raw-silk-lehenga',
    'Demonstration garment: Hand-embroidered raw silk lehenga set featuring geometric jaal work, structured blouse, and sheer organza dupatta.',
    68000, null,
    (select id from cat where slug = 'lehengas'),
    (select id from col where slug = 'rosewood-festive'),
    'AAV-LEH-001', 5, true, true, true
  ),
  (
    'Tara Chanderi Kurta Set',
    'tara-chanderi-kurta-set',
    'Demonstration garment: Relaxed straight-cut Chanderi kurta paired with wide-leg silk-cotton palazzos and a hand-finished organza dupatta.',
    18900, null,
    (select id from cat where slug = 'kurta-sets'),
    (select id from col where slug = 'ivory-looms'),
    'AAV-KUR-001', 16, true, true, true
  ),
  (
    'Saira Rose-Embroidered Anarkali Set',
    'saira-rose-embroidered-anarkali-set',
    'Demonstration garment: Floor-length kalidar anarkali in warm cream silk blend accented with muted rose resham embroidery.',
    26500, 23900,
    (select id from cat where slug = 'ethnic-wear'),
    (select id from col where slug = 'rosewood-festive'),
    'AAV-ETH-001', 9, false, true, true
  ),
  (
    'Alizeh Draped Satin Gown',
    'alizeh-draped-satin-gown',
    'Demonstration garment: Fluid bias-cut mulberry satin gown in warm espresso with a hand-embellished shoulder cape.',
    42000, null,
    (select id from cat where slug = 'gowns'),
    (select id from col where slug = 'udaipur-dusk'),
    'AAV-GWN-001', 6, true, false, true
  ),
  (
    'Vanya Linen-Silk Co-ord Set',
    'vanya-linen-silk-coord-set',
    'Demonstration garment: Relaxed asymmetric tunic and tailored wide trousers woven in breathable cream linen-silk.',
    14800, null,
    (select id from cat where slug = 'co-ord-sets'),
    (select id from col where slug = 'atelier-resort'),
    'AAV-CRD-001', 18, false, true, true
  ),
  (
    'Ira Pleated Midi Dress',
    'ira-pleated-midi-dress',
    'Demonstration garment: Sunlit ivory silk-organza midi dress with micro-pleated bodice and detachable waist tie.',
    16500, null,
    (select id from cat where slug = 'dresses'),
    (select id from col where slug = 'atelier-resort'),
    'AAV-DRS-001', 14, true, false, true
  ),
  (
    'Kavya Embroidered Silk Wrap Top',
    'kavya-embroidered-silk-wrap-top',
    'Demonstration garment: Architectural wrap blouse in champagne tussar silk with delicate pearl-and-thread cuffs.',
    8900, null,
    (select id from cat where slug = 'tops'),
    (select id from col where slug = 'ivory-looms'),
    'AAV-TOP-001', 20, false, false, true
  ),
  (
    'Zoya Crushed Tissue Skirt',
    'zoya-crushed-tissue-skirt',
    'Demonstration garment: High-waisted flared skirt in hand-crushed champagne tissue designed to pair with structured tops.',
    13500, 11900,
    (select id from cat where slug = 'skirts'),
    (select id from col where slug = 'udaipur-dusk'),
    'AAV-SKT-001', 11, false, false, true
  ),
  (
    'Niharika Cape Jumpsuit',
    'niharika-cape-jumpsuit',
    'Demonstration garment: Tailored ivory crepe jumpsuit layered with a translucent floral-embroidered organza cape.',
    22500, null,
    (select id from cat where slug = 'jumpsuits'),
    (select id from col where slug = 'atelier-resort'),
    'AAV-JMP-001', 10, true, true, true
  ),
  (
    'Atelier Archive Draft Silhouette',
    'atelier-archive-draft-silhouette',
    'Unpublished draft record used to verify that unpublished products remain hidden from public queries via RLS.',
    19000, null,
    (select id from cat where slug = 'dresses'),
    (select id from col where slug = 'udaipur-dusk'),
    'AAV-DRF-999', 3, false, false, false
  )
on conflict (slug) do nothing;

-- 4. Sample Product Images
insert into public.product_images (product_id, storage_path, public_url, alt_text, is_primary, display_order)
select p.id, 'seed/' || p.slug || '-1.jpg',
  case
    when p.slug like '%saree%' then 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%lehenga%' then 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%kurta%' then 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%gown%' then 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%coord%' then 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%dress%' then 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%top%' then 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%skirt%' then 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80'
    when p.slug like '%jumpsuit%' then 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80'
    else 'https://images.unsplash.com/photo-1583391733981-8b53087f1e7d?auto=format&fit=crop&w=900&q=80'
  end,
  p.name, true, 0
from public.products p
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id
);

-- 5. Sample Product Variants (Sizes & Colours)
insert into public.product_variants (product_id, size, colour, colour_hex, stock_quantity, sku)
select p.id, s.size, c.colour, c.colour_hex, 4, p.sku || '-' || s.size || '-' || c.code
from public.products p
cross join (values ('XS'), ('S'), ('M'), ('L')) as s(size)
cross join (
  values
    ('Warm Ivory', '#F3EDE3', 'IVR'),
    ('Dusk Rose', '#B57A7A', 'DRS')
) as c(colour, colour_hex, code)
on conflict (product_id, size, colour) do nothing;
