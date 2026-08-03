const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const required = [
  'index.html', 'styles.css', 'app.js', 'robots.txt', '404.html', 'data/menu.js',
  'assets/nutrivitta-logo.jpg', 'assets/motion-hand-scene.png',
];
const fail = (message) => { throw new Error(message); };
const exists = (relative) => fs.existsSync(path.join(root, relative));

required.forEach((relative) => { if (!exists(relative)) fail(`Arquivo público ausente: ${relative}`); });

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const menu = fs.readFileSync(path.join(root, 'data/menu.js'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
const publicText = `${html}\n${app}\n${menu}`.toLowerCase();

if (!/<meta name="robots" content="noindex, nofollow">/i.test(html)) fail('Staging sem noindex/nofollow.');
if (!/^User-agent: \*\s*Disallow: \/\s*$/m.test(robots)) fail('robots.txt não bloqueia staging.');
const rejectedBrand = String.fromCharCode(106, 97, 98, 111, 116, 97, 115, 116, 111, 114, 101);
const rejectedStem = String.fromCharCode(106, 97, 98, 111, 116, 97);
if (publicText.includes(rejectedBrand) || publicText.includes(rejectedStem)) fail('Resíduo de marca não relacionada no workspace público.');
const localPathMarker = String.fromCharCode(67, 58, 92, 85, 115, 101, 114, 115, 92);
if (`${html}\n${app}\n${menu}`.includes(localPathMarker) || /output\/|raw\/|\.codex|\.agents/.test(`${html}\n${app}\n${menu}`)) fail('Caminho local exposto no workspace público.');
if (!html.includes('data-menu-addons') || !app.includes('renderMenuAddons')) fail('Complementos não estão centralizados na fonte de dados.');
if (!html.includes('wa.me/5563991027116')) fail('WhatsApp oficial ausente.');
if (!html.includes('instagram.com/nutri.vittaalimentacaosaudavel')) fail('Instagram oficial ausente.');

const videoFiles = fs.readdirSync(path.join(root, 'assets/videos')).filter((file) => file.toLowerCase().endsWith('.mp4'));
if (videoFiles.length !== 6) fail(`Esperados 6 vídeos reais; encontrados ${videoFiles.length}.`);

const localReferences = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
localReferences.filter((reference) => !/^(?:https?:|#|mailto:|tel:|data:)/.test(reference)).forEach((reference) => {
  if (!exists(reference)) fail(`Referência pública quebrada: ${reference}`);
});

console.log(`QA público PASS — ${videoFiles.length} vídeos, ${required.length} arquivos essenciais, staging protegido.`);
