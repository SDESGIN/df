
import { existsSync, readFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';

const files = [
  'index.html',
  'app.js',
  'styles.css',
  'tutorial.js',
  'regras.html',
  'privacidade.html',
  'HOSPEDAR-PASSO-A-PASSO.html'
];

const required = [
  ...files,
  'netlify.toml',
  'netlify/functions/api.mjs',
  'netlify/database/migrations/20261208000100_initial.sql'
];

for (const f of required) {
  if (!existsSync(f)) throw Error('Faltando ' + f);
}

const html = readFileSync('index.html', 'utf8');

if (!html.includes('/tutorial.js') || !html.includes('/app.js')) {
  throw Error('Scripts ausentes no index.html');
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

for (const f of files) cpSync(f, 'dist/' + f);

cpSync('assets', 'dist/assets', { recursive: true });

console.log('Macalorant: dist/ gerado sem publicar código-fonte do servidor.');
