-- Sri Balaji Kirana - Initial Store Settings, Categories & Sample Grocery Seed Data
-- Note: Run after 001_initial_schema.sql. Safe to re-run (uses ON CONFLICT DO NOTHING).

-- 1. Default Store Settings Singleton
insert into public.store_settings (
  singleton_key,
  shop_name,
  tagline,
  description,
  logo_url,
  balaji_image_url,
  whatsapp_number,
  contact_number,
  email,
  address,
  opening_time,
  closing_time,
  opening_hours_label,
  is_online,
  offline_message,
  announcement_text,
  announcement_active
) values (
  true,
  'Sri Balaji Kirana and General Store',
  'Your trusted neighborhood grocery store, serving Bhudevi Hills, Jagadgirigutta with everyday essentials.',
  'Sri Balaji Kirana and General Store has been serving customers around Bhudevi Hills, Jagadgirigutta with everyday groceries, snacks, beverages, household essentials, and more.',
  '/images/sri-balaji-devotional.jpg',
  '/images/sri-balaji-devotional.jpg',
  '919390128224',
  '+91 93901 28224',
  'orders@sribalajikirana.in',
  'Bhudevi Hills, Jagadgirigutta, Hyderabad, Telangana',
  '07:00',
  '22:00',
  '7:00 AM – 10:00 PM',
  true,
  'Sorry! We are currently not accepting online orders. Please visit us later. Thank you for choosing Sri Balaji Kirana.',
  'Fresh Sona Masoori Rice, Farm Toor Dal & Pure Cow Ghee available today — Order directly via WhatsApp!',
  true
) on conflict (singleton_key) do nothing;

-- 2. Initial 14 Suggested Kirana Categories (Fully editable/deletable/reorderable in Admin)
insert into public.categories (name, slug, description, image_url, display_order, is_active) values
  ('Rice and Rice Products', 'rice-and-rice-products', 'Aged Sona Masoori, Basmati, Kolam, Idli Rava & Poha.', '/images/cat-rice.jpg', 1, true),
  ('Dals and Pulses', 'dals-and-pulses', 'Unpolished Toor Dal, Moong Dal, Chana Dal, Urad Dal & Rajma.', '/images/cat-dals.jpg', 2, true),
  ('Atta and Flour', 'atta-and-flour', 'Chakki fresh whole wheat atta, besan, maida & millet flours.', '/images/cat-atta.jpg', 3, true),
  ('Cooking Oil and Ghee', 'cooking-oil-and-ghee', 'Cold-pressed groundnut oil, sunflower oil & pure cow ghee.', '/images/cat-oils.jpg', 4, true),
  ('Sugar and Salt', 'sugar-and-salt', 'Refined sugar, organic jaggery, iodized & rock salt.', '/images/cat-staples.jpg', 5, true),
  ('Spices and Masalas', 'spices-and-masalas', 'Turmeric, Guntur chilli, cumin, coriander & whole garam spices.', '/images/cat-spices.jpg', 6, true),
  ('Snacks and Biscuits', 'snacks-and-biscuits', 'Evening tea-time biscuits, namkeen, mixtures & roasted snacks.', '/images/cat-snacks.jpg', 7, true),
  ('Chocolates and Sweets', 'chocolates-and-sweets', 'Family chocolates, traditional chikki, mysore pak & mithai.', '/images/cat-sweets.jpg', 8, true),
  ('Dairy Products', 'dairy-products', 'Farm fresh milk, curd, paneer, butter & buttermilk.', '/images/cat-dairy.jpg', 9, true),
  ('Beverages', 'beverages', 'Filter coffee, Assam leaf tea, health drinks & fruit juices.', '/images/cat-beverages.jpg', 10, true),
  ('Personal Care', 'personal-care', 'Herbal soaps, hair oils, toothpaste & daily grooming.', '/images/cat-personal-care.jpg', 11, true),
  ('Household Essentials', 'household-essentials', 'Pooja samagri, camphor, agarbatti, batteries & foil wraps.', '/images/cat-household.jpg', 12, true),
  ('Cleaning Products', 'cleaning-products', 'Detergent powders, dishwash liquids, floor & glass cleaners.', '/images/cat-cleaning.jpg', 13, true),
  ('Dry Fruits', 'dry-fruits', 'California almonds, cashews, raisins, pistachios & dates.', '/images/cat-dry-fruits.jpg', 14, true)
on conflict (slug) do nothing;

-- 3. Sample Kirana Products (Prices in INR, realistic Indian units and stock levels)
with cat as (select id, slug from public.categories)
insert into public.products (
  category_id, name, slug, description, image_url, price, compare_at_price, unit, stock_quantity, min_stock_level, is_available, is_featured, is_special_offer
)
select * from (values
  ((select id from cat where slug = 'rice-and-rice-products'), 'Kurnool Sona Masoori Rice', 'kurnool-sona-masoori-rice-5kg', '12-month aged, lightweight aromatic Sona Masoori rice ideal for everyday meals.', '/images/cat-rice.jpg', 310.00, 345.00, '5 kg', 42, 8, true, true, true),
  ((select id from cat where slug = 'rice-and-rice-products'), 'Royal Basmati Rice', 'royal-basmati-rice-1kg', 'Extra-long slender grain aged basmati for biryani and pulao.', '/images/cat-rice.jpg', 145.00, 165.00, '1 kg', 30, 6, true, true, false),
  ((select id from cat where slug = 'rice-and-rice-products'), 'Thick Poha (Avalakki)', 'thick-poha-500g', 'Clean, dust-free flattened rice flakes for quick breakfast.', '/images/cat-rice.jpg', 38.00, null, '500 g', 28, 5, true, false, false),
  ((select id from cat where slug = 'dals-and-pulses'), 'Unpolished Toor Dal', 'unpolished-toor-dal-1kg', 'Naturally sweet farm-sourced Arhar/Toor dal without oil or artificial polish.', '/images/cat-dals.jpg', 168.00, 185.00, '1 kg', 36, 10, true, true, true),
  ((select id from cat where slug = 'dals-and-pulses'), 'Yellow Moong Dal', 'yellow-moong-dal-1kg', 'Split and skinned moong lentils, easy to digest and quick cooking.', '/images/cat-dals.jpg', 135.00, null, '1 kg', 24, 6, true, false, false),
  ((select id from cat where slug = 'dals-and-pulses'), 'Whole Black Urad Dal', 'whole-black-urad-dal-1kg', 'Premium black urad whole for idli batter, dosa, and dal makhani.', '/images/cat-dals.jpg', 152.00, null, '1 kg', 18, 5, true, false, false),
  ((select id from cat where slug = 'atta-and-flour'), 'Chakki Fresh Whole Wheat Atta', 'chakki-fresh-wheat-atta-5kg', 'Stone-ground MP Sharbati wheat flour for soft, fluffy rotis.', '/images/cat-atta.jpg', 245.00, 270.00, '5 kg', 25, 6, true, true, true),
  ((select id from cat where slug = 'atta-and-flour'), 'Fine Chana Besan', 'fine-chana-besan-500g', '100% pure chana dal gram flour for pakoras, laddoo, and kadhi.', '/images/cat-atta.jpg', 58.00, null, '500 g', 30, 6, true, false, false),
  ((select id from cat where slug = 'cooking-oil-and-ghee'), 'Cold-Pressed Groundnut Oil', 'cold-pressed-groundnut-oil-1l', 'Traditional wood-pressed virgin peanut oil rich in natural aroma.', '/images/cat-oils.jpg', 215.00, 235.00, '1 litre', 22, 5, true, true, true),
  ((select id from cat where slug = 'cooking-oil-and-ghee'), 'Pure A2 Cow Ghee', 'pure-a2-cow-ghee-500ml', 'Granular Bilona-style aromatic cow ghee for daily cooking and pooja.', '/images/cat-oils.jpg', 365.00, 395.00, '500 ml', 14, 4, true, true, false),
  ((select id from cat where slug = 'sugar-and-salt'), 'Sulphur-Free Cane Sugar', 'cane-sugar-1kg', 'Clean white crystal sugar with consistent sweetness.', '/images/cat-staples.jpg', 52.00, null, '1 kg', 50, 10, true, false, false),
  ((select id from cat where slug = 'sugar-and-salt'), 'Organic Kolhapur Jaggery', 'organic-jaggery-1kg', 'Chemical-free golden jaggery blocks rich in iron.', '/images/cat-staples.jpg', 78.00, 88.00, '1 kg', 20, 5, true, false, false),
  ((select id from cat where slug = 'spices-and-masalas'), 'Salem Pure Turmeric Powder', 'salem-turmeric-powder-200g', 'High-curcumin vibrant yellow haldi ground from whole Salem fingers.', '/images/cat-spices.jpg', 62.00, null, '200 g', 35, 8, true, true, false),
  ((select id from cat where slug = 'spices-and-masalas'), 'Guntur Red Chilli Powder', 'guntur-chilli-powder-200g', 'Bold colour and balanced spice from sun-dried Guntur chillies.', '/images/cat-spices.jpg', 85.00, 95.00, '200 g', 30, 6, true, false, true),
  ((select id from cat where slug = 'spices-and-masalas'), 'Whole Green Cardamom (Elaichi)', 'green-cardamom-50g', 'Bold 8mm aromatic Idukki cardamom pods.', '/images/cat-spices.jpg', 165.00, null, '50 g', 4, 5, true, false, false),
  ((select id from cat where slug = 'snacks-and-biscuits'), 'Traditional Butter Jeera Biscuits', 'butter-jeera-biscuits-250g', 'Crisp bakery-style cumin cookies ideal for evening chai.', '/images/cat-snacks.jpg', 65.00, null, 'packet', 28, 6, true, false, false),
  ((select id from cat where slug = 'chocolates-and-sweets'), 'Peanut Jaggery Chikki', 'peanut-jaggery-chikki-200g', 'Crunchy roasted peanut brittle made with pure jaggery.', '/images/cat-sweets.jpg', 55.00, null, 'packet', 25, 5, true, false, false),
  ((select id from cat where slug = 'dairy-products'), 'Fresh Malai Paneer', 'fresh-malai-paneer-200g', 'Soft, creamy homestyle cottage cheese prepared fresh daily.', '/images/cat-dairy.jpg', 92.00, null, '200 g', 15, 5, true, true, false),
  ((select id from cat where slug = 'beverages'), 'South Indian Filter Coffee Powder', 'filter-coffee-powder-250g', '80:20 Arabica coffee and chicory blend for rich decoction.', '/images/cat-beverages.jpg', 145.00, 160.00, '250 g', 19, 5, true, true, true),
  ((select id from cat where slug = 'personal-care'), 'Sandalwood & Turmeric Bath Soap', 'sandalwood-turmeric-soap-pack', 'Ayurvedic natural bathing bar pack of 3.', '/images/cat-personal-care.jpg', 110.00, null, 'packet', 22, 5, true, false, false),
  ((select id from cat where slug = 'household-essentials'), 'Pure Bhimseni Camphor & Agarbatti Combo', 'camphor-agarbatti-combo', 'Aromatic pooja pack with natural loban agarbatti and camphor.', '/images/cat-household.jpg', 95.00, 110.00, 'packet', 18, 5, true, false, false),
  ((select id from cat where slug = 'cleaning-products'), 'Lemon Power Dishwash Gel', 'lemon-dishwash-gel-500ml', 'Concentrated grease-cutting utensil cleaner gentle on hands.', '/images/cat-cleaning.jpg', 105.00, null, '500 ml', 20, 5, true, false, false),
  ((select id from cat where slug = 'dry-fruits'), 'California Almonds (Badam)', 'california-almonds-250g', 'Crunchy, uniform whole almonds packed fresh.', '/images/cat-dry-fruits.jpg', 235.00, 265.00, '250 g', 16, 4, true, true, true),
  ((select id from cat where slug = 'dry-fruits'), 'W240 Whole Cashews (Kaju)', 'whole-cashews-w240-250g', 'Premium creamy jumbo Goan cashews.', '/images/cat-dry-fruits.jpg', 260.00, 290.00, '250 g', 3, 5, true, false, false)
) as v(category_id, name, slug, description, image_url, price, compare_at_price, unit, stock_quantity, min_stock_level, is_available, is_featured, is_special_offer)
on conflict (slug) do nothing;
