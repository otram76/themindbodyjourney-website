#!/usr/bin/env node

/**
 * YouTube Transcript Extractor
 * ============================
 * Extracts captions/transcripts from a YouTube video and saves them as a .txt file.
 *
 * Usage:
 *   node scripts/youtube-transcript-extractor.js <youtube-url>
 *
 * Examples:
 *   node scripts/youtube-transcript-extractor.js https://www.youtube.com/watch?v=dQw4w9WgXcQ
 *   node scripts/youtube-transcript-extractor.js https://youtu.be/dQw4w9WgXcQ
 *
 * Prerequisites:
 *   - YOUTUBE_API_KEY in .env (YouTube Data API v3 key)
 *   - npm install dotenv node-fetch
 *
 * Output:
 *   Saves transcript to knowledge-base/transcripts/<video-title>.txt
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const TRANSCRIPTS_DIR = path.resolve(__dirname, '..', 'knowledge-base', 'transcripts');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extract the video ID from various YouTube URL formats.
 * Supports youtube.com/watch?v=, youtu.be/, youtube.com/embed/, etc.
 */
function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  // If the argument is already an 11-char ID
  if (/^[A-Za-z0-9_-]{11}$/.test(url)) return url;

  return null;
}

/**
 * Sanitize a string for use as a filename.
 */
function sanitizeFilename(name) {
  return name
    .replace(/[^a-zA-Z0-9 _-]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 120);
}

/**
 * Minimal fetch wrapper (supports Node 18+ built-in fetch or node-fetch fallback).
 */
async function fetchJSON(url) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body}`);
  }
  return res.json();
}

async function fetchText(url) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body}`);
  }
  return res.text();
}

// ---------------------------------------------------------------------------
// Core logic
// ---------------------------------------------------------------------------

/**
 * Get video metadata (title, description) from YouTube Data API.
 */
async function getVideoDetails(videoId) {
  const url =
    `https://www.googleapis.com/youtube/v3/videos` +
    `?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`;

  const data = await fetchJSON(url);

  if (!data.items || data.items.length === 0) {
    throw new Error(`Video not found: ${videoId}`);
  }

  return data.items[0].snippet;
}

/**
 * List available caption tracks for a video.
 */
async function listCaptions(videoId) {
  const url =
    `https://www.googleapis.com/youtube/v3/captions` +
    `?part=snippet&videoId=${videoId}&key=${YOUTUBE_API_KEY}`;

  const data = await fetchJSON(url);

  if (!data.items || data.items.length === 0) {
    throw new Error(
      'No caption tracks found for this video. ' +
        'The video may not have captions, or they may be auto-generated and restricted.'
    );
  }

  return data.items;
}

/**
 * Download a caption track by its ID.
 * NOTE: The captions.download endpoint requires OAuth2 authorization for most
 * videos (only the video owner can download via API). For public/auto-generated
 * captions the third-party transcript approach is used as a fallback.
 */
async function downloadCaption(captionId) {
  const url =
    `https://www.googleapis.com/youtube/v3/captions/${captionId}` +
    `?tfmt=srt&key=${YOUTUBE_API_KEY}`;

  return fetchText(url);
}

/**
 * Fallback: fetch auto-generated transcript via YouTube's timedtext endpoint.
 * This works for videos that have auto-generated captions enabled publicly.
 */
async function fetchTimedText(videoId, lang = 'en') {
  const url =
    `https://www.youtube.com/api/timedtext` +
    `?v=${videoId}&lang=${lang}&fmt=srv1`;

  const xml = await fetchText(url);

  if (!xml || xml.trim().length === 0) {
    throw new Error(
      'Could not retrieve timed text. The video may not have public captions.'
    );
  }

  // Parse simple XML <text> elements to plain text
  const lines = [];
  const regex = /<text[^>]*>([\s\S]*?)<\/text>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    const decoded = match[1]
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n/g, ' ');
    lines.push(decoded.trim());
  }

  return lines.join('\n');
}

/**
 * Convert SRT-format text to plain text (strip timestamps and formatting).
 */
function srtToPlainText(srt) {
  return srt
    .replace(/\d+\r?\n/g, '')
    .replace(/\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3}\r?\n/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\r?\n\r?\n/g, '\n')
    .trim();
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const url = process.argv[2];

  if (!url) {
    console.error('Usage: node scripts/youtube-transcript-extractor.js <youtube-url>');
    console.error('Example: node scripts/youtube-transcript-extractor.js https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    process.exit(1);
  }

  if (!YOUTUBE_API_KEY) {
    console.error('Error: YOUTUBE_API_KEY is not set in .env');
    process.exit(1);
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    console.error(`Error: Could not extract video ID from "${url}"`);
    process.exit(1);
  }

  console.log(`Video ID: ${videoId}`);

  // 1. Get video metadata
  console.log('Fetching video details...');
  const snippet = await getVideoDetails(videoId);
  const title = snippet.title;
  console.log(`Title: ${title}`);

  // 2. Try to get captions via API, fall back to timed text
  let transcript = '';

  try {
    console.log('Listing caption tracks...');
    const captions = await listCaptions(videoId);

    // Prefer English manual captions, then English auto, then first available
    const preferred =
      captions.find((c) => c.snippet.language === 'en' && c.snippet.trackKind === 'standard') ||
      captions.find((c) => c.snippet.language === 'en') ||
      captions[0];

    console.log(`Found caption track: ${preferred.snippet.language} (${preferred.snippet.trackKind})`);

    try {
      const srt = await downloadCaption(preferred.id);
      transcript = srtToPlainText(srt);
    } catch (dlErr) {
      console.log('Direct caption download failed (OAuth may be required). Trying timed text fallback...');
      transcript = await fetchTimedText(videoId, preferred.snippet.language);
    }
  } catch (err) {
    console.log(`Caption list failed: ${err.message}`);
    console.log('Attempting timed text fallback...');
    transcript = await fetchTimedText(videoId);
  }

  if (!transcript || transcript.trim().length === 0) {
    console.error('Error: No transcript text could be extracted.');
    process.exit(1);
  }

  // 3. Save transcript
  fs.mkdirSync(TRANSCRIPTS_DIR, { recursive: true });

  const filename = sanitizeFilename(title) + '.txt';
  const outputPath = path.join(TRANSCRIPTS_DIR, filename);

  const header = [
    `Title: ${title}`,
    `Video ID: ${videoId}`,
    `URL: https://www.youtube.com/watch?v=${videoId}`,
    `Extracted: ${new Date().toISOString()}`,
    '',
    '---',
    '',
  ].join('\n');

  fs.writeFileSync(outputPath, header + transcript, 'utf-8');

  console.log(`\nTranscript saved to: ${outputPath}`);
  console.log(`Length: ${transcript.length} characters, ~${transcript.split(/\s+/).length} words`);
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
