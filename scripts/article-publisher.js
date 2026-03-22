#!/usr/bin/env node

/**
 * Article Publisher
 * =================
 * Moves a markdown draft to the published articles directory, validates and
 * enriches its frontmatter, and triggers a Vercel deployment.
 *
 * Usage:
 *   node scripts/article-publisher.js <draft-filename.md>
 *
 * Examples:
 *   node scripts/article-publisher.js my-first-post.md
 *   node scripts/article-publisher.js breathwork-for-beginners.md
 *
 * Prerequisites:
 *   - VERCEL_DEPLOY_HOOK_URL in .env
 *   - npm install dotenv node-fetch
 *
 * The script will:
 *   1. Read content/drafts/<filename>
 *   2. Parse and validate YAML frontmatter
 *   3. Set date (today if missing), slug (from filename), author (default)
 *   4. Move the file to content/articles/<filename>
 *   5. Trigger a Vercel deploy hook
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const DRAFTS_DIR = path.resolve(__dirname, '..', 'content', 'drafts');
const ARTICLES_DIR = path.resolve(__dirname, '..', 'content', 'articles');
const VERCEL_DEPLOY_HOOK_URL = process.env.VERCEL_DEPLOY_HOOK_URL;
const DEFAULT_AUTHOR = 'The Mind-Body Journey';

// ---------------------------------------------------------------------------
// Frontmatter helpers (lightweight, no external YAML library needed)
// ---------------------------------------------------------------------------

/**
 * Parse YAML-style frontmatter from markdown content.
 * Returns { data: {key: value}, content: string }.
 */
function parseFrontmatter(text) {
  const fmRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = text.match(fmRegex);

  if (!match) {
    return { data: {}, content: text };
  }

  const raw = match[1];
  const content = match[2];
  const data = {};

  for (const line of raw.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();

    // Strip surrounding quotes
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    data[key] = value;
  }

  return { data, content };
}

/**
 * Serialize frontmatter data + content back to markdown string.
 */
function serializeFrontmatter(data, content) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(data)) {
    // Quote values that contain special YAML characters
    if (typeof value === 'string' && /[:#\[\]{}&*!|>%@`]/.test(value)) {
      lines.push(`${key}: "${value.replace(/"/g, '\\"')}"`);
    } else {
      lines.push(`${key}: ${value}`);
    }
  }
  lines.push('---');
  lines.push(content);
  return lines.join('\n');
}

/**
 * Derive a URL-safe slug from a filename.
 *   "my-first-post.md" -> "my-first-post"
 */
function slugFromFilename(filename) {
  return filename
    .replace(/\.mdx?$/, '')
    .replace(/[^a-z0-9-]/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

/**
 * Get today's date in YYYY-MM-DD format.
 */
function todayISO() {
  return new Date().toISOString().split('T')[0];
}

// ---------------------------------------------------------------------------
// Deploy trigger
// ---------------------------------------------------------------------------

async function triggerVercelDeploy() {
  if (!VERCEL_DEPLOY_HOOK_URL) {
    console.log('  [skip] VERCEL_DEPLOY_HOOK_URL not set, skipping deploy trigger.');
    return null;
  }

  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  console.log('  Triggering Vercel deploy...');
  const res = await fetch(VERCEL_DEPLOY_HOOK_URL, { method: 'POST' });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Vercel deploy hook failed (${res.status}): ${body}`);
  }

  const json = await res.json();
  console.log(`  Deploy triggered. Job ID: ${json.job?.id || 'unknown'}`);
  return json;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const filename = process.argv[2];

  if (!filename) {
    console.error('Usage: node scripts/article-publisher.js <draft-filename.md>');
    console.error('Example: node scripts/article-publisher.js breathwork-for-beginners.md');
    process.exit(1);
  }

  const draftPath = path.join(DRAFTS_DIR, filename);

  // 1. Validate draft exists
  if (!fs.existsSync(draftPath)) {
    console.error(`Error: Draft not found at ${draftPath}`);
    console.error(`Available drafts:`);
    const drafts = fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
    drafts.forEach((d) => console.error(`  - ${d}`));
    process.exit(1);
  }

  console.log(`Publishing: ${filename}`);

  // 2. Read and parse
  const raw = fs.readFileSync(draftPath, 'utf-8');
  const { data, content } = parseFrontmatter(raw);

  // 3. Validate that we have at least a title
  if (!data.title) {
    console.error('Error: Frontmatter must include a "title" field.');
    process.exit(1);
  }

  // 4. Enrich frontmatter
  const changes = [];

  if (!data.date) {
    data.date = todayISO();
    changes.push(`  + date: ${data.date}`);
  }

  if (!data.slug) {
    data.slug = slugFromFilename(filename);
    changes.push(`  + slug: ${data.slug}`);
  }

  if (!data.author) {
    data.author = DEFAULT_AUTHOR;
    changes.push(`  + author: ${data.author}`);
  }

  // Mark as published
  data.status = 'published';
  changes.push(`  + status: published`);

  if (changes.length > 0) {
    console.log('Frontmatter updates:');
    changes.forEach((c) => console.log(c));
  }

  // 5. Write to articles directory
  fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  const articlePath = path.join(ARTICLES_DIR, filename);

  if (fs.existsSync(articlePath)) {
    console.log(`Warning: ${articlePath} already exists and will be overwritten.`);
  }

  const finalContent = serializeFrontmatter(data, content);
  fs.writeFileSync(articlePath, finalContent, 'utf-8');
  console.log(`Written to: ${articlePath}`);

  // 6. Remove draft
  fs.unlinkSync(draftPath);
  console.log(`Removed draft: ${draftPath}`);

  // 7. Trigger deploy
  await triggerVercelDeploy();

  console.log('\nDone! Article published successfully.');
  console.log(`  Slug: ${data.slug}`);
  console.log(`  Date: ${data.date}`);
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
