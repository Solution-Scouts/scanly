// Replaces the "dopabeans" restaurant menu + colors with the snapshot in server/seed/dopabeans-menu.json.
// Usage: npm run import:dopa
const { db } = require('../server/db');
const { mapDopaMenu, importMenu } = require('../server/importers/dopa');
const snapshot = require('../server/seed/dopabeans-menu.json');

const rest = db.prepare("SELECT id FROM restaurants WHERE slug = 'dopabeans'").get();
if (!rest) {
  console.error('Restaurant "dopabeans" not found.');
  process.exit(1);
}
const result = importMenu(db, rest.id, mapDopaMenu(snapshot));
console.log(`Imported ${result.products} products in ${result.categories} categories into Dopa Beans.`);
