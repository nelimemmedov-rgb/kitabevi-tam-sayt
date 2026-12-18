import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const covers = [
  { file: 'ali-ve-nino', title: ['Əli və', 'Nino'], author: 'Qurban Səid', colors: ['#263c35', '#101f1b'], accent: '#e8b66b', art: 'city' },
  { file: '1984', title: ['1984'], author: 'Corc Oruell', colors: ['#293b50', '#111b2b'], accent: '#e66559', art: 'eye' },
  { file: 'cinayet-ve-ceza', title: ['Cinayət və', 'Cəza'], author: 'Fyodor Dostoyevski', colors: ['#55352e', '#241b20'], accent: '#e9bd80', art: 'arch' },
  { file: 'kurk-mantolu-madonna', title: ['Kürk Mantolu', 'Madonna'], author: 'Sabahattin Ali', colors: ['#55404d', '#261c2a'], accent: '#e3b6aa', art: 'portrait' },
  { file: 'zamanin-qisa-tarixi', title: ['Zamanın Qısa', 'Tarixi'], author: 'Stiven Hokinq', colors: ['#1e304d', '#111827'], accent: '#83d2dc', art: 'blackhole' },
  { file: 'kosmos', title: ['Kosmos'], author: 'Karl Saqan', colors: ['#263b68', '#10152b'], accent: '#f0cf7a', art: 'planets' },
  { file: 'gen-sexsi-tarix', title: ['Gen: Şəxsi', 'Tarix'], author: 'Siddhartha Mukerci', colors: ['#344f55', '#152729'], accent: '#c6e0c7', art: 'dna' },
  { file: 'atomik-verdisler', title: ['Atomik', 'Vərdişlər'], author: 'Ceyms Klir', colors: ['#46533e', '#1c2b25'], accent: '#e7ca73', art: 'sprout' },
  { file: 'suretli-ve-yavas-dusunme', title: ['Sürətli və', 'Yavaş Düşünmə'], author: 'Daniel Kaneman', colors: ['#514438', '#24222a'], accent: '#e5ae6e', art: 'brain' },
  { file: 'insanin-mena-axtarisi', title: ['İnsanın Məna', 'Axtarışı'], author: 'Viktor Frankl', colors: ['#424656', '#1d2530'], accent: '#f2c878', art: 'candle' },
  { file: 'temiz-kod', title: ['Təmiz Kod'], author: 'Robert C. Martin', colors: ['#243c43', '#132428'], accent: '#9ed7bd', art: 'code' },
  { file: 'alqoritmlere-giris', title: ['Alqoritmlərə', 'Giriş'], author: 'Aditya Bhargava', colors: ['#4a3d5d', '#211d35'], accent: '#edc47a', art: 'graph' },
  { file: 'sapiens', title: ['Sapiens'], author: 'Yuval Noah Harari', colors: ['#79513a', '#30243a'], accent: '#f0c87b', art: 'sapiens' },
  { file: 'azerbaycan-tarixi', title: ['Azərbaycan', 'Tarixi'], author: 'Süleyman Əliyarlı', colors: ['#245064', '#152b3d'], accent: '#f0a866', art: 'flame' },
];

const artFor = (art, accent) => {
  const stroke = `stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
  const fill = `fill="${accent}"`;
  const noFill = 'fill="none"';
  const arts = {
    city: `<path d="M95 400V300h70v100m12 0V250h92v150m10 0V282h83v118m15 0V320h97v80" fill="#17251f" opacity=".8"/><path d="M108 325h12m20 0h12m41-36h15m24 0h15m-54 42h15m24 0h15m62-25h13m21 0h13m-44 38h13m21 0h13" ${stroke} opacity=".8"/><circle cx="230" cy="318" r="19" ${fill}/><path d="M208 383q22-53 44 0m49-72c13-18 34-18 46 0v49h-46z" fill="#e6d4b9" opacity=".8"/>`,
    eye: `<path d="M100 320q200-190 400 0-200 190-400 0z" ${noFill} ${stroke}/><circle cx="300" cy="320" r="70" ${noFill} ${stroke}/><circle cx="300" cy="320" r="26" ${fill}/><path d="M105 235h390M105 275h390M105 365h390M105 405h390" stroke="#d9e0e7" stroke-width="2" opacity=".18"/>`,
    arch: `<path d="M170 410V285q0-130 130-130t130 130v125" ${noFill} ${stroke}/><path d="M205 410V290q0-95 95-95t95 95v120" fill="#140f17" opacity=".45"/><circle cx="300" cy="268" r="30" ${fill}/><path d="M238 410q7-85 62-85t62 85" fill="#e7d5ba" opacity=".85"/><path d="M80 410h440" ${stroke} opacity=".6"/>`,
    portrait: `<path d="M300 135c-100 0-144 75-144 174 0 105 60 147 144 147s144-42 144-147c0-99-44-174-144-174z" fill="#e9b9a5"/><path d="M157 304q8-174 143-174 96 0 139 96-53-31-101-22-79 13-111 70-25 43-70 46z" fill="#342532"/><path d="M272 275q31-22 61 0m-55 54q19 15 37 0m-10-42q-8 42 9 53" ${noFill} stroke="#6f4845" stroke-width="5" stroke-linecap="round"/><path d="M225 440q20-80 75-80t75 80" fill="#f0d5b7" opacity=".9"/>`,
    blackhole: `<circle cx="300" cy="315" r="105" fill="#101623"/><ellipse cx="300" cy="315" rx="205" ry="72" transform="rotate(-20 300 315)" ${noFill} ${stroke}/><ellipse cx="300" cy="315" rx="160" ry="47" transform="rotate(19 300 315)" ${noFill} stroke="#d68c7f" stroke-width="4"/><circle cx="300" cy="315" r="24" fill="#070b12"/><circle cx="120" cy="210" r="4" ${fill}/><circle cx="460" cy="385" r="5" ${fill}/><circle cx="455" cy="205" r="3" ${fill}/>` ,
    planets: `<circle cx="300" cy="315" r="85" fill="#e9a75f"/><path d="M225 340q65-48 150 0m-130 30q55-32 112 0" ${noFill} stroke="#b86d58" stroke-width="12" opacity=".65"/><circle cx="130" cy="245" r="30" fill="#e8d7a4"/><circle cx="455" cy="245" r="47" fill="#b97663"/><ellipse cx="455" cy="245" rx="76" ry="17" transform="rotate(-20 455 245)" ${noFill} ${stroke}/><circle cx="180" cy="410" r="10" ${fill}/><circle cx="390" cy="145" r="7" ${fill}/><circle cx="100" cy="355" r="5" ${fill}/>` ,
    dna: `<path d="M205 150c185 80 185 250 0 330m190-330c-185 80-185 250 0 330" ${noFill} ${stroke}/><path d="M240 175h120m-148 45h176m-183 45h190m-177 45h154m-125 45h96m-69 45h42" ${noFill} stroke="#f0dca9" stroke-width="4" opacity=".8"/><circle cx="205" cy="150" r="12" ${fill}/><circle cx="395" cy="480" r="12" ${fill}/>` ,
    sprout: `<path d="M300 440V245m0 110q-100-105-147-36 45 80 147 56m0-73q81-110 153-60-38 95-153 95" ${noFill} ${stroke}/><path d="M300 438q-120 15-160 56h320q-40-41-160-56z" fill="#c89b55"/><circle cx="300" cy="220" r="42" fill="#e8c96f" opacity=".8"/><path d="M115 170l-14-18m387 25 14-17m-28 222 18 10" ${noFill} ${stroke}/>` ,
    brain: `<path d="M290 180q-44-66-95-11-42-10-51 43-45 31-12 78-38 47 8 78-11 59 50 68 18 55 78 30 27 42 63 4V196q-17-34-41-16z" fill="#e8b480"/><path d="M310 180q44-66 95-11 42-10 51 43 45 31 12 78 38 47-8 78 11 59-50 68-18 55-78 30-27 42-63 4V196q17-34 41-16z" fill="#b8d3cb"/><path d="M300 170v310m-67-205h42m-61 66h61m84-66h-42m61 66h-61" ${noFill} stroke="#35434b" stroke-width="4"/>`,
    candle: `<path d="M300 192c-55 58-49 103 0 117 49-14 55-59 0-117z" fill="#f4d17b"/><path d="M278 310h44v124h-44z" fill="#e8d8b8"/><path d="M265 430h70l23 37H242z" fill="#c2a878"/><circle cx="130" cy="220" r="4" ${fill}/><circle cx="460" cy="270" r="4" ${fill}/><circle cx="180" cy="375" r="5" ${fill}/><path d="M100 475q45-27 90 0t90 0 90 0 90 0" ${noFill} ${stroke} opacity=".7"/>`,
    code: `<rect x="115" y="185" width="370" height="250" rx="20" fill="#13262c" stroke="#aed7c4" stroke-width="4"/><circle cx="147" cy="217" r="7" fill="#e67d68"/><circle cx="173" cy="217" r="7" fill="#efca71"/><circle cx="199" cy="217" r="7" fill="#9ac99e"/><path d="m220 282-42 32 42 32m160-64 42 32-42 32m-44-74-30 84" ${noFill} ${stroke}/><path d="M160 380h104" ${noFill} stroke="#8fc6b0" stroke-width="5"/>`,
    graph: `<path d="M145 390 235 220l125 135 95-180m-320 45 140 135 165-10m-240-105 255 170" ${noFill} stroke="#cabfe6" stroke-width="4" opacity=".75"/><circle cx="145" cy="390" r="22" ${fill}/><circle cx="235" cy="220" r="28" ${fill}/><circle cx="360" cy="355" r="24" ${fill}/><circle cx="455" cy="175" r="19" ${fill}/><circle cx="140" cy="265" r="16" ${fill}/><circle cx="250" cy="400" r="14" ${fill}/><circle cx="455" cy="390" r="20" ${fill}/>` ,
    sapiens: `<circle cx="420" cy="190" r="72" fill="#f0d39b" opacity=".9"/><path d="M95 430h410" ${noFill} ${stroke}/><path d="M150 425q4-115 64-115t64 115m-79-113q2-75 37-75t36 75m34 113q3-151 76-151t76 151m-88-150q2-93 42-93t42 93" fill="#211f32"/><path d="M105 460h390" ${noFill} stroke="#e0b878" stroke-width="3" opacity=".6"/>`,
    flame: `<path d="M300 130q-15 88 46 116 52-80 78-133 56 101 39 178-20 102-163 151-145-49-163-151-17-82 40-178 26 53 78 133 62-28 45-116z" fill="#ef9d5d"/><path d="M300 270q-51 58-37 104 11 38 37 52 26-14 37-52 14-46-37-104z" fill="#ffe3a3"/><path d="M86 466q57-34 114 0t114 0 114 0 86 0" ${noFill} stroke="#a4d4db" stroke-width="5" opacity=".8"/><circle cx="135" cy="205" r="5" fill="#c8e9eb"/><circle cx="463" cy="230" r="4" fill="#c8e9eb"/>`,
  };
  return arts[art];
};

const xmlEscape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/book-covers');
await mkdir(folder, { recursive: true });

for (const cover of covers) {
  const titleLines = cover.title
    .map((line, index) => `<text x="58" y="${540 + index * 56}" fill="#fff8ea" font-family="Georgia,serif" font-size="${line.length > 17 ? 37 : 48}" font-weight="700">${xmlEscape(line)}</text>`)
    .join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${xmlEscape(cover.title.join(' '))} kitabının üz qabığı">
<defs><linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${cover.colors[0]}"/><stop offset="1" stop-color="${cover.colors[1]}"/></linearGradient><radialGradient id="glow"><stop stop-color="${cover.accent}" stop-opacity=".3"/><stop offset="1" stop-color="${cover.accent}" stop-opacity="0"/></radialGradient><pattern id="grain" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="3" cy="8" r="1" fill="#fff" opacity=".12"/><circle cx="23" cy="27" r="1" fill="#fff" opacity=".1"/></pattern></defs>
<rect width="600" height="800" fill="url(#paper)"/><circle cx="300" cy="310" r="250" fill="url(#glow)"/><rect width="600" height="800" fill="url(#grain)"/><path d="M0 505h600" stroke="${cover.accent}" stroke-opacity=".3"/><rect x="24" y="24" width="552" height="752" rx="4" fill="none" stroke="${cover.accent}" stroke-opacity=".5" stroke-width="2"/><text x="58" y="76" fill="${cover.accent}" font-family="Arial,sans-serif" font-size="17" letter-spacing="4">KITABEVİ · SEÇİLMİŞ ƏSƏR</text>
${artFor(cover.art, cover.accent)}
<path d="M58 520h72" stroke="${cover.accent}" stroke-width="4" stroke-linecap="round"/>${titleLines}
<text x="58" y="720" fill="#f4e9d7" fill-opacity=".82" font-family="Arial,sans-serif" font-size="20" letter-spacing="1.3">${xmlEscape(cover.author)}</text><text x="542" y="720" text-anchor="end" fill="${cover.accent}" font-family="Arial,sans-serif" font-size="16" letter-spacing="2">NƏŞR</text>
</svg>`;
  await writeFile(path.join(folder, `${cover.file}.svg`), svg, 'utf8');
}

console.log(`Created ${covers.length} original book cover illustrations in ${folder}`);
