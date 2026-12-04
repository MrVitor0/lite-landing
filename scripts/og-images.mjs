// Gera public/og/<slug>.jpg (1200x630), um por hook, e os icones do site.
// Uso: pnpm og   (Node >= 22.6, Chrome/Edge e ffmpeg; internet para a fonte Fredoka)
// Chrome em outro lugar? CHROME_PATH=/caminho/do/chrome
//
// O texto vem de src/content/hooks.ts e site.ts; a ilustracao, de design/raw (ver artFor).
// Os icones (PWA, favicon.ico, apple-icon) saem de src/app/icon.svg.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const { HOOKS } = await import(pathToFileURL(join(ROOT, "src/content/hooks.ts")).href);

const { OFFER, SITE } = await import(pathToFileURL(join(ROOT, "src/content/site.ts")).href);

/** Mesmas cores de src/app/globals.css (@theme). Trocou a marca? Troque aqui tambem. */
const C = { brand: "#4f46e5", accent: "#facc15", ink: "#16151d", inkSoft: "#4a4856", surface: "#fbfaf7", paper: "#f3f1ea" };
/** Fonte dos titulos (Google Fonts), a mesma de layout.tsx. */
const FONT = "Plus Jakarta Sans";

/** Ilustracao da direita: design/raw/og-<slug>.png, senao a imagem do topo do hook, senao so texto. */
function artFor(hook) {
  return [`design/raw/og-${hook.slug}.png`, `design/raw/${hook.heroImage}.png`].find((p) => existsSync(join(ROOT, p)));
}

/** Frase de apoio por hook (opcional); padrao: o tagline do site. */
const SUB = {};

const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error("Chrome nao encontrado; defina CHROME_PATH");

const tmp = mkdtempSync(join(tmpdir(), "lite-landing-og-"));
const url = (p) => pathToFileURL(join(ROOT, p)).href;
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);

function shot(html, out, w, h) {
  const page = join(tmp, "page.html");
  writeFileSync(page, html);
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      "--force-device-scale-factor=1",
      "--default-background-color=00000000",
      "--virtual-time-budget=8000",
      `--user-data-dir=${join(tmp, "profile")}`,
      `--window-size=${w},${h}`,
      `--screenshot=${out}`,
      pathToFileURL(page).href,
    ],
    { stdio: "ignore" },
  );
}

const ogHtml = (hook, art) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=${FONT.replace(/ /g, "+")}:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${C.surface};font-family:'${FONT}',sans-serif;color:${C.ink};overflow:hidden;position:relative}
.l{position:absolute;left:64px;top:48px;width:${art ? 580 : 1072}px;height:486px;display:flex;flex-direction:column}
.logo{display:flex;align-items:center;gap:14px;font-weight:800;font-size:40px}
.t{flex:1;display:flex;align-items:center;min-height:0}
h1{line-height:1.08;font-weight:800;letter-spacing:-1.5px;text-wrap:balance}
h1 span{background:linear-gradient(transparent 58%,${C.accent} 58%,${C.accent} 92%,transparent 92%);-webkit-box-decoration-break:clone}
p{font-size:29px;font-weight:500;color:${C.inkSoft}}
.bg,.fr{position:absolute;left:674px;top:34px;width:474px;height:474px;border-radius:48px}
.bg{background:${C.brand};transform:translate(12px,12px) rotate(4deg)}
.fr{border:3px solid ${C.ink};overflow:hidden;background:${C.paper};transform:rotate(-1.5deg)}
.fr img{width:100%;height:100%;object-fit:cover}
.tick{position:absolute;left:0;right:0;bottom:0;height:68px;background:${C.brand};display:flex;align-items:center;justify-content:space-between;padding:0 64px;color:#fff;font-size:27px;font-weight:600}
.tick i{font-style:normal;background:${C.accent};color:${C.ink};border-radius:99px;padding:4px 22px}
</style></head><body>
<div class="l"><div class="logo"><img src="${url("src/app/icon.svg")}" width="56" height="56"><span>${SITE.name}</span></div>
<div class="t"><h1>${hook.headline.before} <span>${hook.headline.highlight}</span>${hook.headline.after ?? ""}</h1></div>
<p>${SUB[hook.slug] ?? SITE.tagline}</p></div>
${art ? `<div class="bg"></div><div class="fr"><img src="${url(art)}"></div>` : ""}
<div class="tick"><span>${OFFER.guarantee}</span><i>${OFFER.price}</i></div>
<script>document.fonts.load("800 80px '${FONT}'").then(()=>{const h=document.querySelector("h1"),t=document.querySelector(".t"),w=${art ? 580 : 1072};
let s=88;do{h.style.fontSize=s+"px";s-=2}while(s>40&&(h.offsetHeight>t.clientHeight-30||h.scrollWidth>w))})</script>
</body></html>`;

const iconHtml = (bg, px, size) =>
  `<!doctype html><style>*{margin:0}html,body{background:${bg}}body{width:${size}px;height:${size}px;display:grid;place-items:center}</style><img src="${url("src/app/icon.svg")}" width="${px}" height="${px}">`;

/** ICO com PNGs embutidos. */
function ico(files) {
  const imgs = files.map(([size, f]) => [size, readFileSync(f)]);
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(imgs.length, 4);
  let offset = head.length;
  imgs.forEach(([size, data], i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(size, o);
    head.writeUInt8(size, o + 1);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(data.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...imgs.map(([, d]) => d)]);
}

try {
  mkdirSync(join(ROOT, "public/og"), { recursive: true });
  mkdirSync(join(ROOT, "public/icons"), { recursive: true });

  for (const hook of HOOKS) {
    const art = artFor(hook);
    const png = join(tmp, "og.png");
    shot(ogHtml(hook, art), png, 1200, 630);
    ffmpeg("-i", png, "-q:v", "3", "-pix_fmt", "yuvj420p", join(ROOT, `public/og/${hook.slug}.jpg`));
  }

  const any = join(ROOT, "public/icons/icon-512.png");
  shot(iconHtml("transparent", 500, 512), any, 512, 512);
  // maskable: simbolo dentro da area segura (80%)
  shot(iconHtml(C.accent, 330, 512), join(ROOT, "public/icons/icon-maskable-512.png"), 512, 512);
  ffmpeg("-i", any, "-vf", "scale=192:-1:flags=lanczos", join(ROOT, "public/icons/icon-192.png"));
  shot(iconHtml(C.surface, 150, 180), join(ROOT, "src/app/apple-icon.png"), 180, 180);
  const favs = [16, 32, 48].map((s) => {
    const f = join(tmp, `${s}.png`);
    ffmpeg("-i", any, "-vf", `scale=${s}:-1:flags=lanczos`, "-pix_fmt", "rgba", f);
    return [s, f];
  });
  writeFileSync(join(ROOT, "src/app/favicon.ico"), ico(favs));
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
