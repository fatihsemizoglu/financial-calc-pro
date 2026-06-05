-- Add cigarette cost calculator
-- This calculator allows users to calculate the cost of smoking based on packet price and cigarette count

-- First, check if the calculator already exists
SELECT * FROM calculations WHERE slug = 'sigara-maliyeti-hesaplama';

-- Insert the cigarette cost calculator if it doesn't exist
INSERT INTO calculations (
  id,
  category_id,
  title,
  slug,
  description,
  calculation_type,
  formula,
  fields,
  explanation,
  example_data,
  featured,
  order_index,
  custom_html,
  meta_title,
  meta_description,
  keywords,
  badge,
  main_image,
  created_at,
  updated_at
) 
SELECT 
  UUID(),
  c.id,
  'Sigara Maliyeti Hesaplama',
  'sigara-maliyeti-hesaplama',
  'Sigara paketinin fiyatı ve içindeki sigara sayısını girerek sigara maliyetinizi hesaplayın. Günlük, aylık ve yıllık harcamalarınızı görün.',
  'custom_html',
  NULL,
  NULL,
  'Bu hesaplayıcı, sigara paketi başına maliyeti ve her bir sigaranın fiyatını hesaplamanıza yardımcı olur. Ayrıca günlük tüketim miktarınızı girerek aylık ve yıllık harcamalarınızı da görebilirsiniz.',
  NULL,
  false,
  0,
  '<iframe src="/calculators/sigara-maliyeti.html" style="width: 100%; border: none; min-height: 500px;" title="Sigara Maliyeti Hesaplama"></iframe>',
  'Sigara Maliyeti Hesaplama |Sigara Maliyeti Hesaplayın',
  'Sigara paketi fiyatı ve sigara sayısı ile sigara maliyetinizi hesaplayın. Günlük, aylık ve yıllık harcamalarınızı görün.',
  'sigara maliyeti hesaplama, sigara fiyatı hesapla, sigara harcaması hesaplama, günlük sigara maliyeti',
  'new',
  NULL,
  NOW(),
  NOW()
FROM categories c
WHERE c.slug = 'finansal-hesaplamalar'
AND NOT EXISTS (SELECT 1 FROM calculations WHERE slug = 'sigara-maliyeti-hesaplama');

-- If category doesn't exist, create a general category first
INSERT INTO categories (id, name, slug, description, icon, color, order_index, created_at, updated_at)
SELECT UUID(), 'Finansal Hesaplamalar', 'finansal-hesaplamalar', 'Günlük hayatta ihtiyaç duyabileceğiniz finansal hesaplamalar', 'calculator', '#3498db', 1, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'finansal-hesaplamalar');
