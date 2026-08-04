const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const fail = (message) => { throw new Error(`M3.3 performance QA: ${message}`); };
const exists = (relative) => fs.existsSync(path.join(root, relative));

const optimizedAssets = [
  'assets/hero-food.webp',
  'assets/hero-food-900.webp',
  'assets/hero-food-1200.webp',
  'assets/experience-prep.webp',
  'assets/menu-variety.webp',
  'assets/meal-prep.webp',
  'assets/motion-hand-scene-branded.webp',
  'assets/review-lifestyle.webp',
  'assets/cta-food-branded.webp',
];
optimizedAssets.forEach((asset) => { if (!exists(asset)) fail(`asset otimizado ausente: ${asset}`); });

if (!html.includes('href="assets/hero-food-1200.webp"')) fail('preload do hero não aponta para WebP responsivo.');
if (!/imagesrcset="assets\/hero-food-900\.webp 900w, assets\/hero-food-1200\.webp 1200w, assets\/hero-food\.webp 1672w"/.test(html)) {
  fail('preload do hero sem srcset responsivo.');
}
if (!/<picture class="hero__picture">[\s\S]*?type="image\/webp"[\s\S]*?hero-food\.png/.test(html)) {
  fail('hero sem picture WebP com fallback PNG.');
}
if (!html.includes('Role para saborear')) fail('SIGN-01: assinatura de scroll M3.3 ausente.');
if (!/<div class="hero__scroll-signature" aria-hidden="true">/.test(html)) fail('SIGN-05: assinatura de scroll deve ser não interativa e decorativa.');
if (/Role para descobrir a Nutrivitta|Descubra a Nutrivitta/i.test(html)) fail('microcopy anterior de descoberta ainda existe.');
if (/Role para entrar|Role para descer|\bExplorar\b/i.test(html)) fail('microcopy genérica de scroll ainda existe.');
if (!css.includes('.hero__scroll-signature') || !css.includes('@media (max-width: 580px)')) fail('tratamento responsivo da assinatura de scroll ausente.');
if (/<a[^>]*hero__scroll-signature|href="#cardapio"[^>]*hero__scroll-signature/.test(html)) fail('SIGN-01/SIGN-03: assinatura não pode ser clicável.');
if (!css.includes('.hero__scroll-signature::before') || !css.includes('pointer-events: none') || !css.includes('@keyframes hero-scroll-cue') || !css.includes('@keyframes hero-scroll-arrow')) fail('SIGN-01/SIGN-05: tratamento editorial não interativo/animação ausente.');
if (!/<a class="button button--forest contextual-whatsapp"[^>]*data-whatsapp-context="hero"/.test(html) || !/<a class="button button--quiet" href="#cardapio">Ver cardápio/.test(html)) fail('SIGN-03: CTAs comerciais da Hero não foram preservados.');

['experience-prep', 'menu-variety', 'meal-prep', 'review-lifestyle', 'cta-food'].forEach((stem) => {
  const fallback = stem === 'cta-food' ? 'cta-food-branded.png' : `${stem}.png`;
  const optimized = stem === 'cta-food' ? 'cta-food-branded.webp' : `${stem}.webp`;
  const pattern = new RegExp(`<picture[^>]*data-optimized="${stem}"[\\s\\S]*?assets\\/${optimized}[\\s\\S]*?assets\\/${fallback}`);
  if (!pattern.test(html)) fail(`imagem ${stem} sem WebP + fallback preservado.`);
});

if (!/background:\s*url\("assets\/motion-hand-scene-branded\.png"\)[\s\S]*?background-image:\s*image-set\(/.test(css)) {
  fail('cena do telefone sem fallback CSS + WebP.');
}
if (!html.includes('poster="assets/motion-hand-scene-branded.webp"')) fail('poster do vídeo não usa a cena Nutrivitta otimizada.');
if (!exists('assets/motion-hand-scene.png')) fail('PNG original da cena do telefone não foi preservado.');
if ((html.match(/<video\b/g) || []).length !== 1) fail('arquitetura exige exatamente um player de vídeo.');
if (!/<video[^>]+preload="none"/.test(html)) fail('player perdeu preload="none".');
if ((html.match(/data-video-src="assets\/videos\/routine-\d+\.mp4"/g) || []).length !== 6) fail('os seis vídeos reais não estão preservados.');
if (/data-motion-video[^>]+src=/.test(html)) fail('vídeo não pode iniciar com MP4 no HTML.');
if (!app.includes('motionVideo.src = source')) fail('carregamento sob demanda do vídeo foi removido.');
if (!html.includes('data-motion-sound')) fail('controle de som do player ausente.');
if (!app.includes('motionVideo.muted = !motionSoundEnabled')) fail('estado de áudio não é aplicado ao vídeo ativo.');
if (!app.includes("setAttribute('aria-label', motionSoundEnabled")) fail('controle de som sem acessibilidade dinâmica.');

const instagramSection = html.match(/<section class="section instagram"[\s\S]*?<\/section>/)?.[0] || '';
if (/<video\b/i.test(instagramSection)) fail('a seção fotográfica não pode conter vídeo.');
if (!html.includes('data-photo-carousel')) fail('carrossel editorial de fotografias ausente.');
if ((html.match(/data-photo-src=/g) || []).length !== 6) fail('carrossel deve ter seis fotografias curadas.');
if (!app.includes('data-photo-carousel')) fail('comportamento do carrossel não foi implementado.');
if (!html.includes('data-photo-next') || !html.includes('data-photo-prev')) fail('setas do carrossel ausentes.');
if (!html.includes('data-photo-sound')) fail('marcador de QA de áudio ausente.');

if (html.includes('whatsapp-float')) fail('CTA flutuante antigo de WhatsApp ainda existe.');
if (!html.includes('data-back-to-top')) fail('botão flutuante de voltar ao topo ausente.');
if (!app.includes('data-back-to-top') || !app.includes('scrollTo')) fail('comportamento de voltar ao topo ausente.');
if ((html.match(/data-whatsapp-context=/g) || []).length < 9) fail('CTAs contextuais de WhatsApp não cobrem os blocos principais.');
if (!/data-whatsapp-context="hero"[\s\S]*?wa\.me\/5563991027116/.test(html)) fail('CTA contextual do hero ausente.');
if (!/data-whatsapp-context="instagram"[\s\S]*?wa\.me\/5563991027116/.test(html)) fail('CTA contextual da seção fotográfica ausente.');
if (!/data-whatsapp-context="final"[\s\S]*?wa\.me\/5563991027116/.test(html)) fail('CTA contextual final ausente.');
if (!/<meta name="robots" content="noindex, nofollow">/i.test(html)) fail('noindex/nofollow não pode regredir no staging.');
if (/<link[^>]+rel="canonical"/i.test(html)) fail('canonical não autorizado foi introduzido no staging.');

console.log(`M3.3 performance QA PASS — ${optimizedAssets.length} assets otimizados, assinatura editorial, hero responsivo, 1 player, 6 vídeos sob demanda.`);
