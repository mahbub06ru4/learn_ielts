// Builds the site and publishes it to <repo root>/docs/ (GitHub Pages: main branch, /docs folder, custom domain ielts.skilldev.org).
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const app = resolve(import.meta.dirname, '..');
const target = resolve(app, '../../docs');
if (!target.endsWith('/docs') || target === app) throw new Error('Refusing to deploy: unexpected target ' + target);
execSync('npm run build', { cwd: app, stdio: 'inherit' });
const dist = resolve(app, 'dist');
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
if (!html.includes('src="/assets/')) throw new Error('Built index.html does not reference /assets/ (wrong base?)');
// keep the project documentation (*.md) that lives in docs/; replace only the previous build output
if (existsSync(target)) for (const f of readdirSync(target)) if (!f.endsWith('.md')) rmSync(resolve(target, f), { recursive: true, force: true });
cpSync(dist, target, { recursive: true });
writeFileSync(resolve(target, '.nojekyll'), '');
writeFileSync(resolve(target, 'CNAME'), 'ielts.skilldev.org\n');
console.log('Published to', target);
