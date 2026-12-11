// Run once from the frontend root: node scripts/apply-fixes.mjs
import { readFileSync, writeFileSync } from 'node:fs';

function patch(file, edits) {
  let code = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  for (const [label, find, replacement] of edits) {
    const next = code.replace(find, () => replacement);
    console.log(next === code ? `SKIPPED (not found): ${file} - ${label}` : `OK: ${file} - ${label}`);
    code = next;
  }
  writeFileSync(file, code);
}

const find = 'recipes.find((r) => r.id === id))';
patch('src/pages/Home.jsx', [['skip missing recipes', find, `${find}\n    .filter(Boolean)`]]);

patch('src/pages/AdminDashboard.jsx', [
  ['import RecipeManager', "import { useApp }", "import RecipeManager from '../components/RecipeManager.jsx';\nimport { useApp }"],
  ['remove Users tab', /\n\s*\['users', 'Users', 'users'\],/, ''],
  ['remove user count', /\n.*registered users<\/span><\/div>/, ''],
  ['remove reset button', /\n\s*actions=\{<button[\s\S]*?Reset demo data<\/button>\}/, ''],
  ['recipe management', /\{tab === 'recipes' && \([\s\S]*?(?=\{tab === 'users' &&)/, "{tab === 'recipes' && <RecipeManager />}\n\n      "],
]);

patch('src/pages/MerchantDashboard.jsx', [
  ['remove Feedback tab', ", ['feedback', `Feedback (${reviews.length})`, 'message']", ''],
]);