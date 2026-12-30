const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, 'seed.js');
const outputDir = path.join(__dirname, '..', 'public', 'images', 'products');
const seed = fs.readFileSync(seedPath, 'utf8');
const entryPattern = /  \{\n    name: '([^']*)',\n    slug: '([^']*)',\n    sku: '([^']*)'([\s\S]*?)\n  \},/g;
const escapeXml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[char]));

const themes = [
  { key: /rainbow|khối|xếp hình|nông trại|khu vườn|hoa|toán học/i, icon: 'flower', accent: '#b79565' },
  { key: /xe|cần cẩu|máy xúc|f1|porsche|ô tô|địa hình/i, icon: 'gear', accent: '#8d765d' },
  { key: /tàu|thuyền|titanic/i, icon: 'anchor', accent: '#8d765d' },
  { key: /tháp|cầu|lâu đài|cung điện|đấu trường|kiến trúc|nhà phố|phố cổ/i, icon: 'arch', accent: '#a48866' },
  { key: /robot|stem|máy bay|phi thuyền|apollo|khí tượng|đồng hồ|piano/i, icon: 'gear', accent: '#8b806f' },
  { key: /kìm|nhíp|keo|đèn led|mica|bút|sơn|công cụ/i, icon: 'tools', accent: '#958268' }
];

function ornament(icon, x, y, accent) {
  if (icon === 'flower') return `<g transform="translate(${x} ${y})" fill="none" stroke="${accent}" stroke-width="2"><path d="M0 32C5 16 3 6 0 0M1 19c-9-8-12-8-16-7 4 7 7 9 16 10M2 12c8-7 12-8 16-6-3 7-8 9-16 11"/><circle cx="0" cy="-3" r="5"/><circle cx="0" cy="-11" r="4"/><circle cx="7" cy="-5" r="4"/><circle cx="-7" cy="-5" r="4"/></g>`;
  if (icon === 'gear') return `<g transform="translate(${x} ${y})" fill="none" stroke="${accent}" stroke-width="2"><circle r="19"/><circle r="7"/><path d="M0-27v8m0 38v8m27-27h-8m-38 0h-8m27-27-5 6m27 27-6 5m0-38-6 6m-27 27-6 5"/></g>`;
  if (icon === 'anchor') return `<g transform="translate(${x} ${y})" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"><circle cy="-19" r="5"/><path d="M0-14v40M-17 3c0 13 8 21 17 21S17 16 17 3M-23 9l6-6 6 6M23 9l-6-6-6 6"/></g>`;
  if (icon === 'arch') return `<g transform="translate(${x} ${y})" fill="none" stroke="${accent}" stroke-width="2"><path d="M-24 27V-4a24 24 0 0 1 48 0v31M-31 27h62M-17 27V-4a17 17 0 0 1 34 0v31"/></g>`;
  if (icon === 'tools') return `<g transform="translate(${x} ${y})" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"><path d="M-13-20a13 13 0 0 0 17 17L18 11a6 6 0 0 1-8 8L-4 5a13 13 0 0 0-17-17l9 9 7-2 2-7z"/></g>`;
  return '';
}

function makeSvg(product, sourceImage, theme) {
  const [name, slug, sku] = product;
  const safeName = escapeXml(name);
  const safeFile = escapeXml(sourceImage);
  const title = `${safeName} - phong cách vintage trên nền trắng`;
  const icon = theme.icon;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 720 720" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title><desc id="desc">Ảnh sản phẩm ${safeName} trong khung trưng bày vintage màu trắng với họa tiết phụ phù hợp.</desc>
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="12" stdDeviation="15" flood-color="#655744" flood-opacity=".13"/></filter>
    <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#f5f1e9"/></linearGradient>
    <clipPath id="photo"><rect x="121" y="91" width="478" height="478" rx="4"/></clipPath>
  </defs>
  <rect width="720" height="720" fill="#faf9f6"/><path d="M32 0v720M688 0v720" stroke="#eee9df"/>
  <rect x="50" y="35" width="620" height="650" rx="5" fill="url(#paper)" stroke="#e8dfd1"/>
  <rect x="61" y="46" width="598" height="628" rx="3" fill="none" stroke="#c9b99e" stroke-width="1.3"/>
  <g fill="${theme.accent}" opacity=".72"><circle cx="77" cy="61" r="2.5"/><circle cx="643" cy="61" r="2.5"/><circle cx="77" cy="659" r="2.5"/><circle cx="643" cy="659" r="2.5"/></g>
  <text x="360" y="77" text-anchor="middle" font-family="Georgia,serif" font-size="12" letter-spacing="3" fill="#897a65">BÌNH STORE · OBJETS DE COLLECTION</text>
  <rect x="105" y="75" width="510" height="510" rx="6" fill="#fff" filter="url(#shadow)"/>
  <rect x="121" y="91" width="478" height="478" fill="#fff" stroke="#ede7dc"/>
  <image x="121" y="91" width="478" height="478" preserveAspectRatio="xMidYMid meet" clip-path="url(#photo)" href="${safeFile}" xlink:href="${safeFile}"/>
  ${ornament(icon, 93, 180, theme.accent)}${ornament(icon, 626, 478, theme.accent)}
  <g fill="none" stroke="#bca98d" stroke-width="1.2" opacity=".72"><path d="M79 533c14-18 19-37 17-55m0 20c-10-7-16-6-22-3m22-5c8-9 16-10 22-8"/><path d="M637 151c-12 15-16 29-14 43m0-17c8 7 14 6 19 3m-19 4c-7 8-14 9-20 7"/></g>
  <text x="360" y="615" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#514638">${safeName}</text>
  <path d="M246 635h75m78 0h75" stroke="#c7b89f"/><path d="m357 631 5 4-5 4-5-4z" fill="#b59d7a"/>
  <text x="360" y="658" text-anchor="middle" font-family="Georgia,serif" font-size="10" letter-spacing="2.5" fill="#8f806c">ATELIER · ${escapeXml(sku)}</text>
</svg>`;
}

fs.mkdirSync(outputDir, { recursive: true });
let count = 0;
for (const match of seed.matchAll(entryPattern)) {
  const [, name, slug, sku, body] = match;
  const imageMatch = body.match(/images:\s*\[\s*'([^']+)'/);
  if (!imageMatch) throw new Error(`No primary image found for ${sku}`);
  const sourceFile = path.basename(imageMatch[1]);
  const sourcePath = path.join(outputDir, sourceFile);
  if (!fs.existsSync(sourcePath)) throw new Error(`Missing source image for ${sku}: ${sourceFile}`);
  const theme = themes.find(item => item.key.test(name)) || themes.find(item => item.key.test(slug)) || themes[4];
  fs.writeFileSync(path.join(outputDir, `vintage-${sku.toLowerCase()}.svg`), makeSvg([name, slug, sku], sourceFile, theme));
  count++;
}
if (!count) throw new Error('No products were found in scripts/seed.js');
console.log(`Created ${count} vintage product compositions in ${outputDir}`);
