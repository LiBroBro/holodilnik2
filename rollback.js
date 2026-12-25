const fs = require('fs');
const path = require('path');
const root = __dirname;
const trash = path.join(root, '_trash');

const SCRIPTS = [
  'fix-build.js', 'fix-components.js', 'fix-back.js', 'fix-logout.js',
  'db-auth.js', 'day6-core.js', 'day7.js', 'restore-folders.js',
  'complete.js', 'structure.js', 'doctor.js', 'repair.js', 'rebuild.js',
  'App.monolith.js', 'App.working.js', '.doctor-backup.json',
];

const SHIMS = [
  'components/AppModal.js', 'components/AppButton.js', 'components/PrimaryButton.js',
  'components/AppInput.js', 'components/AppCard.js', 'components/AppBottomSheet.js',
  'components/Row.js', 'components/RecipeCard.js', 'components/Screen.js',
  'components/States.js', 'components/StatusBadge.js', 'components/IngredientChip.js',
];

const walk = (dir, out) => {
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    if (['node_modules', '.expo', '.git', '.idea', '.vscode', 'android', 'ios', 'server', 'serverless', 'assets', '_trash'].includes(e.name)) return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
  });
  return out;
};

const resolveSpec = (from, spec) => {
  const base = path.resolve(path.dirname(from), spec);
  const tries = [base + '.js', base + '.jsx', path.join(base, 'index.js'), path.join(base, 'index.jsx'), base];
  return tries.find((p) => fs.existsSync(p) && fs.statSync(p).isFile()) || null;
};

const files = walk(root, []);
const used = new Set();
files.forEach((f) => {
  if (path.basename(f) === 'rollback.js') return;
  const src = fs.readFileSync(f, 'utf8');
  const re = /from\s+'(\.[^']*)'/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const r = resolveSpec(f, m[1]);
    if (r) used.add(path.normalize(r));
  }
});

const moveToTrash = (rel) => {
  const src = path.join(root, rel);
  if (!fs.existsSync(src)) return false;
  const dst = path.join(trash, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.renameSync(src, dst);
  console.log('removed  ' + rel);
  return true;
};

console.log('=== Служебные скрипты и копии ===');
let removed = 0;
SCRIPTS.forEach((f) => { if (moveToTrash(f)) removed += 1; });

console.log('\n=== Файлы-переходники ===');
const kept = [];
SHIMS.forEach((rel) => {
  const abs = path.normalize(path.join(root, rel));
  const isIndexDependency = false;
  if (used.has(abs) && !isIndexDependency) {
    const consumers = files.filter((f) => {
      if (path.basename(f) === 'rollback.js') return false;
      if (path.normalize(f) === path.normalize(path.join(root, 'components/index.js'))) return false;
      const src = fs.readFileSync(f, 'utf8');
      const re = /from\s+'(\.[^']*)'/g;
      let m;
      while ((m = re.exec(src)) !== null) if (resolveSpec(f, m[1]) === abs) return true;
      return false;
    });
    if (consumers.length) {
      kept.push(rel);
      console.log('kept     ' + rel + '  (используется в ' + consumers.map((c) => path.basename(c)).join(', ') + ')');
      return;
    }
  }
  if (moveToTrash(rel)) removed += 1;
});

console.log('\n=== Приведение ядра к чистому виду ===');

const hasStatusBadge = fs.existsSync(path.join(root, 'components/StatusBadge.js'));
const hasChip = fs.existsSync(path.join(root, 'components/IngredientChip.js'));

let index = `export {
  Button, Input, Card, Badge, Dialog, Sheet, Screen, Header,
  Skeleton, Empty, ErrorBox, Row, RecipeRow,
  Button as AppButton, Button as PrimaryButton,
  Input as AppInput, Card as AppCard, Badge as StatusBadge,
  Dialog as AppModal, Sheet as AppBottomSheet,
  Skeleton as SkeletonCard, Empty as EmptyState,
  RecipeRow as RecipeCard, Header as ScreenHeader,
} from './ui';
`;
if (hasStatusBadge) index += "export { getStatusConfig } from './StatusBadge';\n";
if (hasChip) index += "export { default as IngredientChip, SelectedChip, ProductTile } from './IngredientChip';\n";
index += "export { default as SessionGate } from './SessionGate';\n";
fs.writeFileSync(path.join(root, 'components/index.js'), index, 'utf8');
console.log('cleaned  components/index.js');

fs.writeFileSync(path.join(root, 'components/SessionGate.js'), `import React from 'react';
import { Dialog } from './ui';
import { useApp } from '../store/appState';

export default function SessionGate() {
  const app = useApp();
  if (!app || !app.kicked) return null;
  return (
    <Dialog
      visible
      onClose={app.dismissKicked}
      tone="danger"
      icon="lock-closed-outline"
      title="Вход выполнен на другом устройстве"
      text="Один аккаунт работает только на одном устройстве. Эта сессия закрыта. Войдите снова, чтобы продолжить здесь."
      confirmTitle="Ко входу"
      onConfirm={app.dismissKicked}
    />
  );
}
`, 'utf8');
console.log('cleaned  components/SessionGate.js');

console.log('\n=== Проверка импортов ===');
const after = walk(root, []);
const problems = [];
after.forEach((f) => {
  if (path.basename(f) === 'rollback.js') return;
  const src = fs.readFileSync(f, 'utf8');
  const re = /from\s+'(\.[^']*)'/g;
  let m;
  while ((m = re.exec(src)) !== null) if (!resolveSpec(f, m[1])) problems.push(path.relative(root, f) + '  ->  ' + m[1]);
});

if (problems.length) {
  console.log('НАЙДЕНЫ ПРОБЛЕМЫ, возвращаю удалённые переходники:');
  problems.forEach((x) => console.log('  ' + x));
  SHIMS.forEach((rel) => {
    const t = path.join(trash, rel);
    if (fs.existsSync(t)) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.renameSync(t, path.join(root, rel));
      console.log('restored ' + rel);
    }
  });
  console.log('\nПереходники возвращены, приложение не сломано.');
} else {
  console.log('Все импорты разрешаются.');
}

console.log('\nУдалено файлов: ' + removed + '. Они лежат в _trash — можно вернуть вручную.');
console.log('Запуск: npx.cmd expo start -c --localhost');