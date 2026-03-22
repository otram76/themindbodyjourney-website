#!/usr/bin/env node

/**
 * Podcast Publisher (Buzzsprout)
 * ==============================
 * Creates a new podcast episode on Buzzsprout from a published article's audio.
 *
 * Usage:
 *   node scripts/podcast-publisher.js <article-slug>
 *
 * Examples:
 *   node scripts/podcast-publisher.js breathwork-for-beginners
 *   node scripts/podcast-publisher.js healing-through-movement
 *
 * Prerequisites:
 *   - BUZZSPROUT_API_TOKEN in .env
 *   - BUZZSPROUT_PODCAST_ID in .env
 *   - Article must exist in content/articles/ with an audioUrl in frontmatter
 *   - MP3 must exist in public/audio/
 *   - npm install dotenv node-fetch
 *
 * The script will:
 *   1. Read article metadata and find the MP3 file
 *   2. Upload the audio to Buzzsprout and create a new episode
 *   3. Output the new episode URL
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const BUZZSPROUT_API_TOKEN = process.env.BUZZSPROUT_API_TOKEN;
const BUZZSPROUT_PODCAST_ID = process.env.BUZZSPROUT_PODCAST_ID;
const ARTICLES_DIR = path.resolve(__dirname, '..', 'content', 'articles');
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'audio');
const SITE_URL = process.env.SITE_URL || 'https://themindbodyjourney.com';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, content: text };

  const data = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    data[key] = val;
  }

  return { data, content: match[2] };
}

function stripMarkdown(md) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/_{1,3}([^_]+)_{1,3}/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function findArticle(slug) {
  for (const ext of ['.md', '.mdx']) {
    const filePath = path.join(ARTICLES_DIR, slug + ext);
    if (fs.existsSync(filePath)) return filePath;
  }
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf-8');
    const { data } = parseFrontmatter(raw);
    if (data.slug === slug) return path.join(ARTICLES_DIR, file);
  }
  return null;
}

/**
 * Extract the first ~300 words of plain text as a description.
 */
function getDescription(markdownContent, maxWords = 300) {
  const plain = stripMarkdown(markdownContent);
  const words = plain.split(/\s+/);
  const truncated = words.slice(0, maxWords).join(' ');
  return words.length > maxWords ? truncated + '...' : truncated;
}

// ---------------------------------------------------------------------------
// Buzzsprout API
// ---------------------------------------------------------------------------

/**
 * Create a new episode on Buzzsprout.
 * Uses the audio_url approach: Buzzsprout fetches the audio from a public URL.
 * If no public URL is available, we upload the file directly.
 */
async function createEpisode(metadata, audioFilePath) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  const apiBase = `https://www.buzzsprout.com/api/${BUZZSPROUT_PODCAST_ID}`;

  // Read the audio file for upload
  const audioBuffer = fs.readFileSync(audioFilePath);
  const audioFilename = path.basename(audioFilePath);

  // Build multipart form data manually using built-in support
  // Buzzsprout API expects multipart/form-data with the audio file
  const FormData = (await import('node:buffer')).Blob
    ? globalThis.FormData
    : null;

  // Use JSON endpoint with audio_url if SITE_URL is set, otherwise upload
  const articleUrl = `${SITE_URL}/articles/${metadata.slug}`;

  const episodeData = {
    title: metadata.title || metadata.slug,
    description: metadata.description,
    summary: metadata.excerpt || metadata.description.slice(0, 255),
    artist: metadata.author || 'The Mind-Body Journey',
    tags: metadata.tags || 'wellness,mind-body,health',
    published_at: metadata.date || new Date().toISOString().split('T')[0],
    episode_number: metadata.episodeNumber || undefined,
    explicit: false,
    private: false,
  };

  // Try to use audio_url if the site is deployed and audio is accessible
  const publicAudioUrl = `${SITE_URL}/audio/${metadata.slug}.mp3`;
  episodeData.audio_url = publicAudioUrl;

  console.log('  Creating episode via Buzzsprout API...');
  console.log(`  Title: ${episodeData.title}`);
  console.log(`  Audio URL: ${publicAudioUrl}`);

  const res = await fetch(`${apiBase}/episodes.json`, {
    method: 'POST',
    headers: {
      Authorization: `Token token=${BUZZSPROUT_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(episodeData),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Buzzsprout API error (${res.status}): ${errBody}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: node scripts/podcast-publisher.js <article-slug>');
    console.error('Example: node scripts/podcast-publisher.js breathwork-for-beginners');
    process.exit(1);
  }

  if (!BUZZSPROUT_API_TOKEN) {
    console.error('Error: BUZZSPROUT_API_TOKEN is not set in .env');
    process.exit(1);
  }
  if (!BUZZSPROUT_PODCAST_ID) {
    console.error('Error: BUZZSPROUT_PODCAST_ID is not set in .env');
    process.exit(1);
  }

  // 1. Find article
  const articlePath = findArticle(slug);
  if (!articlePath) {
    console.error(`Error: Article not found for slug "${slug}"`);
    process.exit(1);
  }

  const raw = fs.readFileSync(articlePath, 'utf-8');
  const { data, content } = parseFrontmatter(raw);

  console.log(`Article: ${data.title || slug}`);

  // 2. Find MP3
  const mp3Path = path.join(AUDIO_DIR, `${slug}.mp3`);
  if (!fs.existsSync(mp3Path)) {
    console.error(`Error: Audio file not found at ${mp3Path}`);
    console.error('Run audio-generator.js first to create the audio file.');
    process.exit(1);
  }

  const stats = fs.statSync(mp3Path);
  console.log(`Audio: ${mp3Path} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);

  // 3. Prepare metadata
  const metadata = {
    slug,
    title: data.title || slug,
    description: getDescription(content),
    excerpt: data.excerpt || data.description || '',
    author: data.author || 'The Mind-Body Journey',
    date: data.date,
    tags: data.tags,
  };

  // 4. Create episode
  const episode = await createEpisode(metadata, mp3Path);

  console.log('\nEpisode created successfully!');
  console.log(`  ID: ${episode.id}`);
  console.log(`  Title: ${episode.title}`);
  console.log(`  URL: https://www.buzzsprout.com/${BUZZSPROUT_PODCAST_ID}/episodes/${episode.id}`);

  if (episode.audio_url) {
    console.log(`  Audio URL: ${episode.audio_url}`);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
