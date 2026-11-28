const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const secMatch = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);
const url = urlMatch ? urlMatch[1].trim() : '';
const sec = secMatch ? secMatch[1].trim() : '';

const { createClient } = require('@supabase/supabase-js');
const sb = createClient(url, sec);

function parseCSVLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur);
  return result.map(v => v.trim());
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

async function runImport() {
  console.log('--- Starting 300 SKU Catalogue Import ---');

  // 1. Fetch Categories
  const { data: categories, error: catErr } = await sb.from('categories').select('id, name, slug');
  if (catErr || !categories) {
    console.error('Failed to load categories:', catErr);
    process.exit(1);
  }

  const categoryMap = new Map();
  for (const c of categories) {
    categoryMap.set(c.name.toLowerCase().trim(), c.id);
  }

  // 2. Read CSV
  const csvContent = fs.readFileSync('sri_balaji_kirana_300_product_catalogue.csv', 'utf8');
  const lines = csvContent.split(/\r?\n/).filter(l => l.trim().length > 0);

  let imported = 0;
  let updated = 0;
  let failed = 0;
  let skipped = 0;
  let imageMissingCount = 0;
  const failureDetails = [];

  // Fetch all existing products to check for existing slugs/SKUs
  const { data: existingProducts, error: exErr } = await sb.from('products').select('id, name, slug');
  const existingBySlug = new Map();
  if (existingProducts) {
    for (const p of existingProducts) {
      existingBySlug.set(p.slug, p);
    }
  }

  console.log(`Found ${existingBySlug.size} existing products in database.`);

  // Process rows
  for (let i = 1; i < lines.length; i++) {
    const row = parseCSVLine(lines[i]);
    if (row.length < 6) {
      skipped++;
      continue;
    }

    const sku = row[0];
    const categoryName = row[1];
    const brand = row[2];
    const productName = row[3];
    const packSize = row[4];
    const unitPriceInr = parseFloat(row[5]) || 0;
    const searchVal = row[8] || '';
    const imageUrl = row[9] || null;
    const description = row[10] || '';

    if (!imageUrl) {
      imageMissingCount++;
    }

    const catId = categoryMap.get(categoryName.toLowerCase().trim());
    if (!catId) {
      failed++;
      failureDetails.push({ sku, error: `Category not found: ${categoryName}` });
      continue;
    }

    // Slug format: [sku]-[brand]-[product-name]-[pack-size] (guaranteed unique & idempotent)
    const productSlug = slugify(`${sku}-${brand}-${productName}-${packSize}`);
    const displayName = `${brand} - ${productName}`;

    // Meta metadata stored clearly in description for full admin traceability
    const fullDescription = `${description}\n[SKU: ${sku}] [Brand: ${brand}] [Suggested Retail: ₹${unitPriceInr}] [Search: ${searchVal}] [Verification: Pending Owner Approval]`;

    const productPayload = {
      category_id: catId,
      name: displayName,
      slug: productSlug,
      description: fullDescription,
      unit: packSize,
      price: unitPriceInr, // Indicative price; storefront only displays verified products
      compare_at_price: null,
      stock_quantity: 0, // Set to 0 until confirmed by owner
      min_stock_level: 5,
      is_available: false, // Hidden from customer storefront until approved
      is_featured: false,
      is_special_offer: false,
      image_url: imageUrl || null
    };

    try {
      const existing = existingBySlug.get(productSlug);
      if (existing) {
        const { error: updErr } = await sb
          .from('products')
          .update(productPayload)
          .eq('id', existing.id);

        if (updErr) {
          failed++;
          failureDetails.push({ sku, error: updErr.message });
        } else {
          updated++;
        }
      } else {
        const { data: insData, error: insErr } = await sb
          .from('products')
          .insert(productPayload)
          .select('id, slug');

        if (insErr) {
          failed++;
          failureDetails.push({ sku, error: insErr.message });
        } else {
          imported++;
          if (insData && insData[0]) {
            existingBySlug.set(insData[0].slug, insData[0]);
          }
        }
      }
    } catch (err) {
      failed++;
      failureDetails.push({ sku, error: err.message });
    }

    if (i % 50 === 0) {
      console.log(`Processed ${i}/300 SKUs... (Imported: ${imported}, Updated: ${updated}, Failed: ${failed})`);
    }
  }

  console.log('\n=============================================');
  console.log('   CATALOGUE IMPORT SUMMARY REPORT');
  console.log('=============================================');
  console.log(`Total SKUs in File:        300`);
  console.log(`New SKUs Inserted:         ${imported}`);
  console.log(`Existing SKUs Updated:      ${updated}`);
  console.log(`Skipped Rows:              ${skipped}`);
  console.log(`Failed Rows:               ${failed}`);
  console.log(`Unverified Images:         ${imageMissingCount} (neutral category fallback used)`);
  console.log('=============================================');

  if (failureDetails.length > 0) {
    console.log('First 5 Failures:', failureDetails.slice(0, 5));
  }
}

runImport();
