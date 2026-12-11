// Run once from the frontend root. Brings back the Users and Feedback tabs.
import { readFileSync, writeFileSync } from 'node:fs';

function addAfter(file, anchor, text) {
  const code = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (code.includes(text)) return console.log(`OK (already there): ${file}`);
  if (!code.includes(anchor)) return console.log(`SKIPPED (not found): ${file}`);
  writeFileSync(file, code.replace(anchor, () => anchor + text));
  console.log(`OK: ${file}`);
}

addAfter('src/pages/AdminDashboard.jsx', "['recipes', 'Recipes', 'pot'],", "\n  ['users', 'Users', 'users'],");
addAfter('src/pages/MerchantDashboard.jsx', "['profile', 'Store profile', 'store']", ", ['feedback', `Feedback (${reviews.length})`, 'message']");