const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const secMatch = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);
const url = urlMatch ? urlMatch[1].trim() : '';
const sec = secMatch ? secMatch[1].trim() : '';

const { createClient } = require('@supabase/supabase-js');
const sb = createClient(url, sec);

const PRODUCTS_30 = [
  // 1. Rice & Grains
  {
    sku: 'SBK-ESS-001',
    categoryName: 'Rice & Grains',
    brand: 'India Gate',
    name: 'Dubar Basmati Rice',
    packSize: '1 kg',
    price: 110,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/243336_7-india-gate-basmati-rice-classic.jpg',
    description: 'India Gate Dubar Basmati Rice (1 kg). Naturally aged slender basmati grains, non-sticky and aromatic for everyday meals.'
  },
  {
    sku: 'SBK-ESS-002',
    categoryName: 'Rice & Grains',
    brand: 'Fortune',
    name: 'Sona Masoori Rice',
    packSize: '5 kg',
    price: 310,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40329450_1-fortune-sona-masoori-supreme-rice.jpg',
    description: 'Fortune Sona Masoori Rice (5 kg). Premium quality aged, lightweight medium grains for soft and wholesome daily cooking.'
  },
  {
    sku: 'SBK-ESS-003',
    categoryName: 'Rice & Grains',
    brand: 'Tata Sampann',
    name: 'Poha',
    packSize: '500 g',
    price: 45,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40203853_6-tata-sampann-white-poha-thin.jpg',
    description: 'Tata Sampann Poha (500 g). High in dietary fibre and protein, clean flattened rice flakes perfect for healthy breakfast.'
  },

  // 2. Atta & Flours
  {
    sku: 'SBK-ESS-004',
    categoryName: 'Atta & Flours',
    brand: 'Aashirvaad',
    name: 'Shudh Chakki Atta',
    packSize: '5 kg',
    price: 250,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40127506_11-aashirvaad-shudh-chakki-atta.jpg',
    description: 'Aashirvaad Shudh Chakki Atta (5 kg). 100% whole wheat flour ground to perfection for rotis that stay soft and fluffy.'
  },
  {
    sku: 'SBK-ESS-005',
    categoryName: 'Atta & Flours',
    brand: 'Pillsbury',
    name: 'Chakki Fresh Atta',
    packSize: '5 kg',
    price: 265,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/124656_6-pillsbury-atta-chakki-fresh.jpg',
    description: 'Pillsbury Chakki Fresh Atta (5 kg). High-quality whole wheat grains ensuring extra soft rotis rich in natural dietary fiber.'
  },
  {
    sku: 'SBK-ESS-006',
    categoryName: 'Atta & Flours',
    brand: 'Tata Sampann',
    name: 'Besan',
    packSize: '500 g',
    price: 85,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/30002289_7-tata-sampann-100-chana-dal-fine-besan.jpg',
    description: 'Tata Sampann 100% Chana Dal Fine Besan (500 g). Pure unadulterated gram flour rich in protein for pakodas and sweets.'
  },

  // 3. Pulses & Dals
  {
    sku: 'SBK-ESS-007',
    categoryName: 'Pulses & Dals',
    brand: 'Tata Sampann',
    name: 'Toor Dal',
    packSize: '1 kg',
    price: 180,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40000291_17-tata-sampann-unpolished-toor-dalarhar-dal.jpg',
    description: 'Tata Sampann Unpolished Toor Dal (1 kg). Pure yellow arhar dal with no artificial polish, preserving natural protein and authentic taste.'
  },
  {
    sku: 'SBK-ESS-008',
    categoryName: 'Pulses & Dals',
    brand: 'Tata Sampann',
    name: 'Moong Dal',
    packSize: '1 kg',
    price: 145,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/30007756_9-tata-sampann-unpolished-moong-dal-split.jpg',
    description: 'Tata Sampann Unpolished Moong Dal Split (1 kg). Light, quick-cooking yellow lentils rich in digestible protein.'
  },
  {
    sku: 'SBK-ESS-009',
    categoryName: 'Pulses & Dals',
    brand: 'Tata Sampann',
    name: 'Chana Dal',
    packSize: '1 kg',
    price: 120,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40000290_13-tata-sampann-unpolished-chana-dal.jpg',
    description: 'Tata Sampann Unpolished Chana Dal (1 kg). Naturally nutritious whole split Bengal gram for nutritious curries and tadkas.'
  },

  // 4. Ghee & Edible Oils
  {
    sku: 'SBK-ESS-010',
    categoryName: 'Ghee & Edible Oils',
    brand: 'Amul',
    name: 'Pure Ghee',
    packSize: '1 L',
    price: 650,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/191057_10-amul-amul-pure-ghee-1-l.jpg',
    description: 'Amul Pure Ghee (1 L). Traditional granular pure cow and dairy ghee with rich aroma and golden texture for cooking and pooja.'
  },
  {
    sku: 'SBK-ESS-011',
    categoryName: 'Ghee & Edible Oils',
    brand: 'Fortune',
    name: 'Sunlite Sunflower Oil',
    packSize: '1 L',
    price: 160,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40080946_10-fortune-sunflower-oil.jpg',
    description: 'Fortune Sunlite Refined Sunflower Oil (1 L). Light, fortified with Vitamin A & D for heart-healthy everyday frying and cooking.'
  },
  {
    sku: 'SBK-ESS-012',
    categoryName: 'Ghee & Edible Oils',
    brand: 'Gold Winner',
    name: 'Refined Sunflower Oil',
    packSize: '1 L',
    price: 175,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/274141_13-gold-winner-refined-sunflower-oil.jpg',
    description: 'Gold Winner Refined Sunflower Oil (1 L). Enriched with Vitamin D & E, ensuring non-sticky and light meals for the family.'
  },

  // 5. Masala & Spices
  {
    sku: 'SBK-ESS-013',
    categoryName: 'Masala & Spices',
    brand: 'Everest',
    name: 'Turmeric Powder',
    packSize: '100 g',
    price: 35,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40129028_4-everest-powder-turmeric.jpg',
    description: 'Everest Turmeric Powder (100 g). Rich golden haldi powder sourced from select farm turmeric fingers with high curcumin.'
  },
  {
    sku: 'SBK-ESS-014',
    categoryName: 'Masala & Spices',
    brand: 'Aachi',
    name: 'Chilli Powder',
    packSize: '200 g',
    price: 75,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/100285629_5-aachi-powder-chilly.jpg',
    description: 'Aachi Chilli Powder (200 g). Authentic South Indian red chilli powder ground for spicy punch and vibrant natural color.'
  },
  {
    sku: 'SBK-ESS-015',
    categoryName: 'Masala & Spices',
    brand: 'MDH',
    name: 'Garam Masala',
    packSize: '100 g',
    price: 85,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/100004473_4-mdh-masala-garam.jpg',
    description: 'MDH Garam Masala (100 g). Traditional blend of roasted aromatic whole spices for elevating gravies, curries, and biryanis.'
  },

  // 6. Dry Fruits & Nuts
  {
    sku: 'SBK-ESS-016',
    categoryName: 'Dry Fruits & Nuts',
    brand: 'Happilo',
    name: 'Premium Almonds',
    packSize: '200 g',
    price: 220,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40087191_8-happilo-premium-natural-californian-almonds.jpg',
    description: 'Happilo Premium 100% Natural Californian Almonds (200 g). Crunchy, unpolished nuts packed with Vitamin E and healthy fats.'
  },
  {
    sku: 'SBK-ESS-017',
    categoryName: 'Dry Fruits & Nuts',
    brand: 'Farmley',
    name: 'Cashews',
    packSize: '200 g',
    price: 240,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40280380_4-farmley-black-pepper-cashew-roasted-flavoured-rich-in-protein-crunchy.jpg',
    description: 'Farmley Premium Whole Cashews (200 g). Sweet, creamy, whole grade W320 kaju nuts ideal for snacking and desserts.'
  },
  {
    sku: 'SBK-ESS-018',
    categoryName: 'Dry Fruits & Nuts',
    brand: 'Nutraj',
    name: 'Black Raisins',
    packSize: '200 g',
    price: 110,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40329356_1-nutraj-black-raisin.jpg',
    description: 'Nutraj Black Raisins (200 g). Seedless, sun-dried sweet kishmish loaded with iron, antioxidants, and dietary fiber.'
  },

  // 7. Snacks & Biscuits
  {
    sku: 'SBK-ESS-019',
    categoryName: 'Snacks & Biscuits',
    brand: 'Parle',
    name: 'Parle-G Biscuits',
    packSize: '800 g',
    price: 80,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/102102_5-parle-gluco-biscuits-parle-g.jpg',
    description: 'Parle-G Original Gluco Biscuits (800 g Family Pack). The iconic milk and wheat glucose biscuit loved with chai across India.'
  },
  {
    sku: 'SBK-ESS-020',
    categoryName: 'Snacks & Biscuits',
    brand: 'Britannia',
    name: 'Good Day Cashew',
    packSize: '200 g',
    price: 40,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/263526_24-britannia-good-day-cashew-cookies.jpg',
    description: 'Britannia Good Day Cashew Cookies (200 g). Rich butter cookies sprinkled with crunchy cashew nut chunks for teatime smiles.'
  },
  {
    sku: 'SBK-ESS-021',
    categoryName: 'Snacks & Biscuits',
    brand: "Haldiram's",
    name: 'Aloo Bhujia',
    packSize: '200 g',
    price: 55,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/263128_5-haldirams-namkeen-aloo-bhujia.jpg',
    description: "Haldiram's Aloo Bhujia (200 g). Classic spicy and tangy potato and gram flour sev namkeen for crunchy evening snacks."
  },

  // 8. Beverages
  {
    sku: 'SBK-ESS-022',
    categoryName: 'Beverages',
    brand: 'Tata Tea',
    name: 'Gold Tea',
    packSize: '250 g',
    price: 150,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/263642_23-tata-tea-gold-tea.jpg',
    description: 'Tata Tea Gold Leaf Tea (250 g). Exquisite blend of Assam CTC tea with gently rolled long leaves for rich aroma and brisk taste.'
  },
  {
    sku: 'SBK-ESS-023',
    categoryName: 'Beverages',
    brand: 'Nescafé',
    name: 'Classic Coffee',
    packSize: '100 g',
    price: 350,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40119483_1-nescafe-coffee-classic.jpg',
    description: 'Nescafé Classic Instant Coffee (100 g). 100% pure coffee granules delivering a rich roasted aroma and energizing bold taste.'
  },
  {
    sku: 'SBK-ESS-024',
    categoryName: 'Beverages',
    brand: 'Real',
    name: 'Mixed Fruit Juice',
    packSize: '1 L',
    price: 120,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/229922_17-real-fruit-power-juice-mixed.jpg',
    description: 'Réal Fruit Power Mixed Fruit Juice (1 L). Rich goodness of 9 delicious fruits packed with Vitamin C and zero added preservatives.'
  },

  // 9. Household Essentials
  {
    sku: 'SBK-ESS-025',
    categoryName: 'Household Essentials',
    brand: 'Surf Excel',
    name: 'Easy Wash Detergent',
    packSize: '1 kg',
    price: 125,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/40101707_15-surf-excel-easy-wash-detergent-powder.jpg',
    description: 'Surf Excel Easy Wash Detergent Powder (1 kg). Superior stain-removing technology that cleans tough collars and cuffs easily.'
  },
  {
    sku: 'SBK-ESS-026',
    categoryName: 'Household Essentials',
    brand: 'Vim',
    name: 'Dishwash Bar',
    packSize: '300 g',
    price: 30,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/100006807_1-vim-dishwash-bar-lemon.jpg',
    description: 'Vim Dishwash Bar with Lemon Power (300 g). Degreases stubborn oils and leaves cookware sparkling clean without white residue.'
  },
  {
    sku: 'SBK-ESS-027',
    categoryName: 'Household Essentials',
    brand: 'Harpic',
    name: 'Power Plus Toilet Cleaner',
    packSize: '500 ml',
    price: 110,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/263754_23-harpic-power-plus-disinfectant-toilet-cleaner-liquid-original.jpg',
    description: 'Harpic Power Plus Disinfectant Toilet Cleaner (500 ml). 10x max clean formula kills 99.9% germs and removes yellowish stains.'
  },

  // 10. Personal Care
  {
    sku: 'SBK-ESS-028',
    categoryName: 'Personal Care',
    brand: 'Dove',
    name: 'Cream Beauty Bathing Soap',
    packSize: '100 g',
    price: 60,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/1200008101_3-dove-cream-beauty-bathing-bar.jpg',
    description: 'Dove Cream Beauty Bathing Bar (100 g). Formulated with 1/4 moisturizing cream for soft, smooth and glowing skin.'
  },
  {
    sku: 'SBK-ESS-029',
    categoryName: 'Personal Care',
    brand: 'Colgate',
    name: 'Strong Teeth Toothpaste',
    packSize: '150 g',
    price: 95,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/20005547_25-colgate-strong-teeth-anticavity-toothpaste-with-amino-shakti-formula-provides-fresher-breath.jpg',
    description: 'Colgate Strong Teeth Anticavity Toothpaste (150 g). Calcium boost and Amino Shakti formula strengthens teeth and fights cavities.'
  },
  {
    sku: 'SBK-ESS-030',
    categoryName: 'Personal Care',
    brand: 'Lifebuoy',
    name: 'Total Soap',
    packSize: '100 g',
    price: 35,
    imageUrl: 'https://www.bbassets.com/media/uploads/p/l/276960_6-lifebuoy-soap-bar-total-10.jpg',
    description: 'Lifebuoy Total 10 Antibacterial Soap Bar (100 g). Silver Shield formula gives 100% stronger germ protection for family hygiene.'
  }
];

async function syncExact30Products() {
  console.log('--- Syncing Exact 30 Sri Balaji Kirana Products ---');

  // 1. Get Categories
  const { data: categories, error: catErr } = await sb.from('categories').select('id, name, slug');
  if (catErr || !categories) {
    console.error('Error fetching categories:', catErr);
    process.exit(1);
  }

  const categoryMap = new Map();
  categories.forEach(c => categoryMap.set(c.name.trim().toLowerCase(), c.id));

  // 2. Clear out all old inventory logs and other products
  console.log('Cleaning old products to keep ONLY the exact 30 essentials...');
  const { error: delLogsErr } = await sb.from('inventory_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delLogsErr) console.warn('Note on inventory_logs delete:', delLogsErr.message);

  const { error: delOrderItemsErr } = await sb.from('order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delOrderItemsErr) console.warn('Note on order_items delete:', delOrderItemsErr.message);

  const { error: delProdErr } = await sb.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delProdErr) {
    console.error('Failed to clear old products:', delProdErr);
  } else {
    console.log('All previous products successfully cleaned.');
  }

  // 3. Insert the 30 products into Supabase
  let insertedCount = 0;
  for (const item of PRODUCTS_30) {
    const catId = categoryMap.get(item.categoryName.trim().toLowerCase());
    if (!catId) {
      console.error(`Category not found for: ${item.categoryName}`);
      continue;
    }

    const slug = `${item.brand}-${item.name}-${item.packSize}-${item.sku}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const displayName = `${item.brand} - ${item.name}`;
    const fullDesc = `${item.description}\n[SKU: ${item.sku}] [Brand: ${item.brand}] [Verification: Owner Verified]`;

    // Try downloading image and mirroring to Supabase Storage if possible, or use authorized CDN
    let finalImageUrl = item.imageUrl;
    try {
      const resp = await fetch(item.imageUrl);
      if (resp.ok) {
        const buffer = await resp.arrayBuffer();
        const storagePath = `products/${item.sku}.jpg`;
        const { data: uploadData, error: upErr } = await sb.storage
          .from('store-assets')
          .upload(storagePath, Buffer.from(buffer), {
            contentType: 'image/jpeg',
            upsert: true
          });
        if (!upErr && uploadData) {
          const { data: pubData } = sb.storage.from('store-assets').getPublicUrl(storagePath);
          if (pubData && pubData.publicUrl) {
            finalImageUrl = pubData.publicUrl;
          }
        }
      }
    } catch (e) {
      console.warn(`Could not mirror ${item.sku} to Storage, keeping direct high-res CDN URL.`);
    }

    const payload = {
      category_id: catId,
      name: displayName,
      slug: slug,
      description: fullDesc,
      unit: item.packSize,
      price: item.price,
      compare_at_price: Math.round(item.price * 1.1), // Indicative regular MRP
      stock_quantity: 25, // Available & in-stock
      min_stock_level: 5,
      is_available: true,
      is_featured: false,
      is_special_offer: false,
      image_url: finalImageUrl
    };

    const { data: inserted, error: insErr } = await sb.from('products').insert(payload).select('id');
    if (insErr) {
      console.error(`Error inserting ${item.sku}:`, insErr.message);
    } else {
      insertedCount++;
    }
  }

  console.log(`\n========================================`);
  console.log(`Successfully created exactly ${insertedCount} products across 10 categories!`);
  console.log(`========================================`);
}

syncExact30Products();
