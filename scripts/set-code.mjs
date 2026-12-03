import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const rawInput = process.argv.slice(2).join(' ');
const normalized = rawInput
  .normalize('NFC')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/\s+/g, ' ');

if (!normalized) {
  console.error('Использование: npm run set-code -- "новое кодовое слово"');
  process.exit(1);
}

const hash = createHash('sha256').update(normalized, 'utf8').digest('hex');
const configPath = resolve(process.cwd(), 'src/config/gift.ts');
const content = await readFile(configPath, 'utf8');

const pattern = /(accessCodeHash:\s*\n?\s*['"])[a-f0-9]{64}(['"])/i;
if (!pattern.test(content)) {
  console.error('Не удалось найти поле accessCodeHash в src/config/gift.ts');
  process.exit(1);
}

const updated = content.replace(pattern, `$1${hash}$2`);
await writeFile(configPath, updated, 'utf8');

console.log(`Готово! Кодовое слово обновлено.`);
console.log(`Нормализованное значение: "${normalized}"`);
console.log(`SHA-256: ${hash}`);
console.log('Не забудь закоммитить и запушить изменения: git add . && git commit -m "Update passcode" && git push');
