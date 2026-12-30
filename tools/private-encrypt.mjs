#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'static', 'private', 'data.enc.json');
const ITERATIONS = 250000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};

function stripQuotes(value) {
  const s = value.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseFrontMatter(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 4);
  if (end === -1) return { data: {}, body: text };

  const data = {};
  let currentKey = null;
  for (const line of text.slice(4, end).split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match) {
      const key = match[1];
      const value = match[2].trim();
      currentKey = key;
      if (value === '') {
        data[key] = [];
      } else if (value.startsWith('[') && value.endsWith(']')) {
        data[key] = value.slice(1, -1).split(',').map((s) => stripQuotes(s)).filter(Boolean);
      } else {
        data[key] = stripQuotes(value);
      }
    } else if (currentKey) {
      const item = line.match(/^\s*-\s+(.*)$/);
      if (item) {
        if (!Array.isArray(data[currentKey])) data[currentKey] = [];
        data[currentKey].push(stripQuotes(item[1]));
      }
    }
  }
  return { data, body: text.slice(end + 4).replace(/^\n/, '') };
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name.toLowerCase() === 'node_modules') continue;
    if (entry.isDirectory() && entry.name.toLowerCase() === 'templates') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function toList(value) {
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (!value) return [];
  return String(value).split(',').map((s) => s.trim()).filter(Boolean);
}

function resolveImage(src, noteDir, sourceDir, filesByBasename) {
  const clean = src.replace(/^<|>$/g, '').trim();
  if (!clean || /^(https?:|data:|mailto:|#)/i.test(clean)) return null;
  const decoded = decodeURIComponent(clean).replace(/^[/\\]+/, '');
  const candidates = [
    path.resolve(noteDir, decoded),
    path.resolve(sourceDir, decoded),
    filesByBasename.get(path.basename(decoded))
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function imageDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = IMAGE_TYPES[ext];
  if (!mime) return null;
  const stat = fs.statSync(filePath);
  if (stat.size > MAX_IMAGE_BYTES) return null;
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function embedImages(body, noteDir, sourceDir, filesByBasename) {
  let result = body.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
    (match, alt, src) => {
      const filePath = resolveImage(src, noteDir, sourceDir, filesByBasename);
      if (!filePath) return match;
      const dataUrl = imageDataUrl(filePath);
      return dataUrl ? `![${alt}](${dataUrl})` : match;
    }
  );
  result = result.replace(/!\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g, (match, name) => {
    const filePath = resolveImage(name, noteDir, sourceDir, filesByBasename);
    if (!filePath) return match;
    const dataUrl = imageDataUrl(filePath);
    return dataUrl ? `![${path.basename(filePath)}](${dataUrl})` : match;
  });
  return result;
}

function askHidden(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      let data = '';
      stdin.setEncoding('utf8');
      stdin.on('data', (chunk) => {
        data += chunk;
        if (data.includes('\n')) resolve(data.split('\n')[0].trim());
      });
      stdin.on('end', () => resolve(data.trim()));
      return;
    }
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
    };
    const onData = (char) => {
      if (char === '\u0003') {
        cleanup();
        process.stdout.write('\n');
        process.exit(1);
      }
      if (char === '\r' || char === '\n') {
        cleanup();
        process.stdout.write('\n');
        resolve(value);
        return;
      }
      if (char === '\u007f' || char === '\b') {
        value = value.slice(0, -1);
        return;
      }
      value += char;
    };
    stdin.on('data', onData);
  });
}

async function main() {
  const args = process.argv.slice(2);
  let sourceArg = null;
  let outputArg = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--source' && args[i + 1]) sourceArg = args[++i];
    else if (args[i] === '--output' && args[i + 1]) outputArg = args[++i];
    else if (!args[i].startsWith('-') && !sourceArg) sourceArg = args[i];
  }
  const sourceDir = path.resolve(ROOT, sourceArg || 'private-src');
  const outputPath = outputArg ? path.resolve(ROOT, outputArg) : OUTPUT;
  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    throw new Error(`Private source directory not found: ${sourceDir}`);
  }

  const allFiles = walkFiles(sourceDir);
  const filesByBasename = new Map();
  for (const file of allFiles) {
    const base = path.basename(file);
    if (!filesByBasename.has(base)) filesByBasename.set(base, file);
  }
  const markdownFiles = allFiles.filter((file) => {
    if (!file.toLowerCase().endsWith('.md')) return false;
    const relativeParts = path.relative(sourceDir, file).split(path.sep).map((part) => part.toLowerCase());
    if (relativeParts.length === 1 && relativeParts[0] === 'readme.md') return false;
    return !relativeParts.includes('attachments') && !relativeParts.includes('templates');
  });
  if (!markdownFiles.length) throw new Error(`No .md files found in ${sourceDir}`);

  const seenSlugs = new Map();
  const posts = [];
  for (const file of markdownFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    const { data, body } = parseFrontMatter(raw);
    const baseSlug = path.basename(file, path.extname(file)).trim() || 'untitled';
    const count = (seenSlugs.get(baseSlug) || 0) + 1;
    seenSlugs.set(baseSlug, count);
    const slug = count === 1 ? baseSlug : `${baseSlug}-${count}`;
    const stat = fs.statSync(file);
    const date = data.date || stat.mtime.toISOString().slice(0, 10);
    const title = data.title || baseSlug;
    const embeddedBody = embedImages(body, path.dirname(file), sourceDir, filesByBasename);

    posts.push({
      slug,
      title,
      date,
      description: data.description || '',
      tags: toList(data.tags),
      categories: toList(data.categories),
      body: embeddedBody.trim()
    });
  }

  posts.sort((a, b) => {
    const ta = new Date(a.date).getTime();
    const tb = new Date(b.date).getTime();
    return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
  });

  let password = process.env.PRIVATE_PASSWORD;
  if (!password) {
    password = await askHidden('设置私密文章密码: ');
    if (!password) throw new Error('Password cannot be empty');
    const confirm = await askHidden('再输入一次密码: ');
    if (password !== confirm) throw new Error('两次输入的密码不一致');
  }
  if (password.length < 8) {
    console.warn('提示：密码较短，建议至少 12 个字符。');
  }

  const payload = JSON.stringify({
    version: 1,
    generatedAt: new Date().toISOString(),
    posts
  });

  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(payload, 'utf8'),
    cipher.final(),
    cipher.getAuthTag()
  ]);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(
    outputPath,
    JSON.stringify({
      version: 1,
      kdf: 'PBKDF2-SHA256',
      iterations: ITERATIONS,
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      ciphertext: ciphertext.toString('base64')
    })
  );

  console.log(`已加密 ${posts.length} 篇私密文章：${path.relative(ROOT, outputPath)}`);
  console.log('直接运行本脚本时请自行 commit + push；用 private-publish.cmd 会自动提交。');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
