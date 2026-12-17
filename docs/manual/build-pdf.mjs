// Turns manual-es.html and manual-en.html into PDFs with headless Chrome (or Edge).
// Run from the repo root, after build-manual.mjs:  node docs/manual/build-pdf.mjs
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BROWSERS = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const browser = BROWSERS.find((path) => path && existsSync(path));
if (!browser) throw new Error('Chrome or Edge not found. Set CHROME_PATH to its executable.');

for (const code of ['es', 'en']) {
    const input = fileURLToPath(new URL(`./manual-${code}.html`, import.meta.url));
    const output = fileURLToPath(new URL(`./manual-${code}.pdf`, import.meta.url));
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${output}`, `file:///${input.replace(/\\/g, '/')}`], { stdio: 'ignore' });
    console.log(`Wrote manual-${code}.pdf`);
}
