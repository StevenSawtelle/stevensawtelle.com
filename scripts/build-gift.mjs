// Builds the encrypted data for a hidden gift page such as /courtney.
//
//   npm run build-gift courtney
//
// Reads gifts/<name>/: <name>.puz, photo.(jpg|png|webp), secret.json.
// Writes src/data/<name>.json and public/<name>.bin, which hold the clues
// in the clear and everything else encrypted:
//   - the follow-up question and its hints unlock with the solved grid
//   - the gift text and photo unlock with the solved grid + the answer
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { deriveKey, encrypt, normalize, toBase64 } from '../src/lib/secret.js';

const name = process.argv[2];
if (!/^[a-z-]+$/.test(name ?? '')) throw new Error('Usage: npm run build-gift <name>');

const src = new URL(`../gifts/${name}/`, import.meta.url);
const puz = readFileSync(new URL(`${name}.puz`, src));
const photoFile = readdirSync(src).find((file) => /^photo\.(jpe?g|png|webp)$/i.test(file));
if (!photoFile) throw new Error(`No photo in gifts/${name}/`);
const secret = JSON.parse(readFileSync(new URL('secret.json', src), 'utf8'));

// .puz layout: width/height/clue count in the header, then the solution grid,
// the player's grid, and NUL-separated title, author, copyright and clues.
const width = puz[0x2c];
const height = puz[0x2d];
const clueCount = puz.readUInt16LE(0x2e);
if (puz.readUInt16LE(0x32) !== 0) throw new Error('The .puz solution is scrambled; export it unlocked.');
const size = width * height;
const solution = puz.toString('latin1', 0x34, 0x34 + size);
const encoding = puz[0x18] === 0x32 ? 'utf-8' : 'windows-1252'; // "2.x" files are UTF-8
const strings = new TextDecoder(encoding).decode(puz.subarray(0x34 + size * 2)).split('\0');
const clues = strings.slice(3, 3 + clueCount);

const salt = crypto.getRandomValues(new Uint8Array(16));
const letters = normalize(solution);
const gridKey = await deriveKey(letters, salt);
const giftKey = await deriveKey(`${letters}|${normalize(secret.answer)}`, salt);
const json = (value) => new TextEncoder().encode(JSON.stringify(value));

const photo = await sharp(readFileSync(new URL(photoFile, src)))
  .rotate()
  .resize({ width: 1200, withoutEnlargement: true })
  .webp({ quality: 80 })
  .toBuffer();

const data = {
  width,
  // "#" is a black square, "." a letter. The letters themselves aren't stored.
  pattern: [...solution].map((c) => (c === '.' ? '#' : '.')).join(''),
  clues,
  salt: toBase64(salt),
  question: toBase64(await encrypt(gridKey, json({ text: secret.question, hints: secret.hints }))),
  gift: toBase64(await encrypt(giftKey, json({ text: secret.gift, link: secret.link, photoAlt: secret.photoAlt }))),
};
writeFileSync(new URL(`../src/data/${name}.json`, import.meta.url), JSON.stringify(data, null, 2) + '\n');
writeFileSync(new URL(`../public/${name}.bin`, import.meta.url), await encrypt(giftKey, photo));
console.log(`${width}x${height}, ${clues.length} clues, photo ${Math.round(photo.length / 1024)} KB`);
