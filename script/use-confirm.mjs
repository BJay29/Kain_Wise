// Run once from the frontend root: node script/use-confirm.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/pages/MerchantDashboard.jsx';
let code = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
if (code.includes('ConfirmDialog')) {
  console.log('OK (already applied)');
  process.exit(0);
}

function replace(find, replacement) {
  const next = code.replace(find, () => replacement);
  if (next === code) {
    console.log(`SKIPPED (not found): ${find}. File was not changed.`);
    process.exit(1);
  }
  code = next;
}

const useAppImport = "import { useApp } from '../context/AppContext.jsx';";
replace(useAppImport, `${useAppImport}\nimport ConfirmDialog from '../components/ConfirmDialog.jsx';`);

const editing = 'const [editing, setEditing] = useState(null);';
replace(editing, `${editing}\n  const [removing, setRemoving] = useState(null);`);

replace(/onClick=\{\(\) => \{ if \(confirm\([\s\S]*?'info'\); \} \}\}/, 'onClick={() => setRemoving(i)}');

const modal = '<Modal open={!!editing}';
replace(modal, `<ConfirmDialog open={!!removing} title="Remove menu item"
        message={\`Remove "\${removing?.name}" from your menu?\`} confirmLabel="Remove"
        onCancel={() => setRemoving(null)}
        onConfirm={() => { deleteMenuItem(removing.id); toast('Menu item removed', 'info'); setRemoving(null); }} />

      ${modal}`);

writeFileSync(file, code);
console.log('OK: MerchantDashboard.jsx updated');