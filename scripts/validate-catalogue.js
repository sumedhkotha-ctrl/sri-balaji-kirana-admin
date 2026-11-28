const fs = require('fs');

const content = fs.readFileSync('sri_balaji_kirana_300_product_catalogue.csv', 'utf8');
const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
console.log('Total lines (including header):', lines.length);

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

const header = parseCSVLine(lines[0]);
console.log('Header columns:', header);

const categories = new Map();
const skus = new Set();
let duplicates = 0;

for (let i = 1; i < lines.length; i++) {
  const row = parseCSVLine(lines[i]);
  const sku = row[0];
  const cat = row[1];
  categories.set(cat, (categories.get(cat) || 0) + 1);
  if (skus.has(sku)) {
    duplicates++;
    console.log('Duplicate SKU:', sku);
  }
  skus.add(sku);
}

console.log('Unique SKUs:', skus.size);
console.log('Duplicates:', duplicates);
console.log('Categories distribution:');
for (const [k, v] of categories.entries()) {
  console.log(` - ${k}: ${v} SKUs`);
}
