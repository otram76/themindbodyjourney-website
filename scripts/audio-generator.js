#!/usr/bin/env node

/**
 * Audio Generator (Text-to-Speech)
 * =================================
 * Converts a published article to an MP3 audio file using ElevenLabs TTS API,
 * then updates the article's frontmatter with the audio URL.
 *
 * Usage:
 *   node scripts/audio-generator.js <article-slug>
 *
 * Examples:
 *   node scripts/audio-generator.js breathwork-for-beginners
 *   node scripts/audio-generator.js healing-through-movement
 *
 * Prerequisites:
 *   - ELEVENLABS_API_KEY in .env
 *   - ELEVENLABS_VOICE_ID in .env (find voices at https://api.elevenlabs.io/v1/voices)
 *   - npm install dotenv node-fetch
 *
 * Output:
 *   Saves MP3 to public/audio/<slug>.mp3
 *   Updates article frontmatter with audioUrl field
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID;
const ARTICLES_DIR = path.resolve(__dirname, '..', 'content', 'articles');
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'audio');

// ---------------------------------------------------------------------------
// Markdown / frontmatter helpers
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

function serializeFrontmatter(data, content) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(data)) {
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
 * Strip markdown formatting to produce clean readable plain text for TTS.
 */
function markdownToPlainText(md) {
  return md
    // Remove images
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    // Convert links to just the text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Remove HTML tags
    .replace(/<[^>]+>/g, '')
    // Remove headings markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic markers
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/_{1,3}([^_]+)_{1,3}/g, '$1')
    // Remove strikethrough
    .replace(/~~([^~]+)~~/g, '$1')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove blockquote markers
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove list markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Collapse multiple newlines
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Find an article file by slug. Searches for slug.md and slug.mdx.
 */
function findArticle(slug) {
  for (const ext of ['.md', '.mdx']) {
    const filePath = path.join(ARTICLES_DIR, slug + ext);
    if (fs.existsSync(filePath)) return filePath;
  }

  // Fallback: scan all files for matching slug in frontmatter
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf-8');
    const { data } = parseFrontmatter(raw);
    if (data.slug === slug) return path.join(ARTICLES_DIR, file);
  }

  return null;
}

// ---------------------------------------------------------------------------
// ElevenLabs TTS
// ---------------------------------------------------------------------------

/**
 * Call ElevenLabs text-to-speech API and return the audio as a Buffer.
 * The API streams back raw MP3 bytes.
 */
async function generateSpeech(text) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  // ElevenLabs has a ~5000 character limit per request. Split if needed.
  const MAX_CHARS = 4500;
  const chunks = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= MAX_CHARS) {
      chunks.push(remaining);
      break;
    }
    // Split at sentence boundary near the limit
    let splitAt = remaining.lastIndexOf('. ', MAX_CHARS);
    if (splitAt === -1 || splitAt < MAX_CHARS * 0.5) splitAt = MAX_CHARS;
    else splitAt += 1; // include the period
    chunks.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt).trim();
  }

  console.log(`  Text length: ${text.length} chars, split into ${chunks.length} chunk(s)`);

  const audioBuffers = [];

  for (let i = 0; i < chunks.length; i++) {
    console.log(`  Generating audio chunk ${i + 1}/${chunks.length} (${chunks[i].length} chars)...`);

    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: chunks[i],
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`ElevenLabs API error (${res.status}): ${errBody}`);
    }

    const arrayBuf = await res.arrayBuffer();
    audioBuffers.push(Buffer.from(arrayBuf));
  }

  // Concatenate all MP3 chunks (simple binary concat works for MP3)
  return Buffer.concat(audioBuffers);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: node scripts/audio-generator.js <article-slug>');
    console.error('Example: node scripts/audio-generator.js breathwork-for-beginners');
    process.exit(1);
  }

  if (!ELEVENLABS_API_KEY) {
    console.error('Error: ELEVENLABS_API_KEY is not set in .env');
    process.exit(1);
  }
  if (!ELEVENLABS_VOICE_ID) {
    console.error('Error: ELEVENLABS_VOICE_ID is not set in .env');
    process.exit(1);
  }

  // 1. Find and read article
  const articlePath = findArticle(slug);
  if (!articlePath) {
    console.error(`Error: Article not found for slug "${slug}"`);
    console.error(`Looked in: ${ARTICLES_DIR}`);
    process.exit(1);
  }

  console.log(`Article: ${articlePath}`);

  const raw = fs.readFileSync(articlePath, 'utf-8');
  const { data, content } = parseFrontmatter(raw);

  console.log(`Title: ${data.title || '(untitled)'}`);

  // 2. Convert to plain text
  const plainText = markdownToPlainText(content);

  if (plainText.length < 10) {
    console.error('Error: Article content is too short to generate audio.');
    process.exit(1);
  }

  console.log(`Plain text: ${plainText.length} chars, ~${plainText.split(/\s+/).length} words`);

  // 3. Generate audio via ElevenLabs
  console.log('Calling ElevenLabs TTS API...');
  const audioBuffer = await generateSpeech(plainText);

  // 4. Save MP3
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const mp3Path = path.join(AUDIO_DIR, `${slug}.mp3`);
  fs.writeFileSync(mp3Path, audioBuffer);
  console.log(`Audio saved: ${mp3Path} (${(audioBuffer.length / 1024 / 1024).toFixed(2)} MB)`);

  // 5. Update article frontmatter
  data.audioUrl = `/audio/${slug}.mp3`;
  const updatedContent = serializeFrontmatter(data, content);
  fs.writeFileSync(articlePath, updatedContent, 'utf-8');
  console.log(`Article updated with audioUrl: ${data.audioUrl}`);

  console.log('\nDone! Audio generated successfully.');
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
