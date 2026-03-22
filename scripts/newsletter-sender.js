#!/usr/bin/env node

/**
 * Newsletter Sender (Brevo / Sendinblue)
 * ========================================
 * Creates and sends (or schedules) an email campaign via the Brevo API,
 * built from a published article.
 *
 * Usage:
 *   node scripts/newsletter-sender.js <article-slug> [send-date]
 *
 * Examples:
 *   node scripts/newsletter-sender.js breathwork-for-beginners
 *   node scripts/newsletter-sender.js breathwork-for-beginners 2026-04-01T10:00:00Z
 *
 * If send-date is omitted, the campaign is sent immediately.
 * Use ISO 8601 format for scheduled dates (e.g. 2026-04-01T10:00:00Z).
 *
 * Prerequisites:
 *   - BREVO_API_KEY, BREVO_LIST_ID, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME in .env
 *   - SITE_URL in .env
 *   - npm install dotenv node-fetch
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const BREVO_LIST_ID = parseInt(process.env.BREVO_LIST_ID, 10);
const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL;
const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || 'The Mind-Body Journey';
const SITE_URL = process.env.SITE_URL || 'https://themindbodyjourney.com';

const ARTICLES_DIR = path.resolve(__dirname, '..', 'content', 'articles');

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

/**
 * Get the first ~300 words of the article as plain text.
 */
function getPreview(markdownContent, maxWords = 300) {
  const plain = stripMarkdown(markdownContent);
  const words = plain.split(/\s+/);
  const truncated = words.slice(0, maxWords).join(' ');
  return words.length > maxWords ? truncated + '...' : truncated;
}

/**
 * Build a simple HTML email from article data.
 */
function buildEmailHTML(title, preview, articleUrl, audioUrl) {
  const audioSection = audioUrl
    ? `<p style="margin-top:16px;"><a href="${SITE_URL}${audioUrl}" style="color:#6b46c1;text-decoration:underline;">Listen to the audio version</a></p>`
    : '';

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Georgia, 'Times New Roman', serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h2 style="color: #6b46c1; margin: 0;">The Mind-Body Journey</h2>
    <p style="color: #888; font-size: 14px;">Your weekly dose of wellness wisdom</p>
  </div>

  <h1 style="font-size: 24px; color: #1a1a1a; line-height: 1.3;">${title}</h1>

  <div style="font-size: 16px; line-height: 1.7; color: #444;">
    <p>${preview.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>
  </div>

  <div style="text-align: center; margin: 30px 0;">
    <a href="${articleUrl}" style="display: inline-block; background: #6b46c1; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-size: 16px;">
      Read the Full Article
    </a>
  </div>

  ${audioSection}

  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

  <div style="text-align: center; font-size: 12px; color: #999;">
    <p>You received this because you subscribed to The Mind-Body Journey newsletter.</p>
    <p><a href="{{ unsubscribe }}" style="color: #999;">Unsubscribe</a></p>
  </div>
</body>
</html>`.trim();
}

// ---------------------------------------------------------------------------
// Brevo API
// ---------------------------------------------------------------------------

async function createAndSendCampaign(campaignData) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  // 1. Create the campaign
  console.log('  Creating email campaign...');

  const createRes = await fetch('https://api.brevo.com/v3/emailCampaigns', {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(campaignData),
  });

  if (!createRes.ok) {
    const errBody = await createRes.text();
    throw new Error(`Brevo create campaign error (${createRes.status}): ${errBody}`);
  }

  const { id: campaignId } = await createRes.json();
  console.log(`  Campaign created: ID ${campaignId}`);

  // 2. Send or schedule
  if (campaignData.scheduledAt) {
    console.log(`  Scheduled for: ${campaignData.scheduledAt}`);
    // Brevo schedules automatically when scheduledAt is set during creation
  } else {
    // Send immediately
    console.log('  Sending campaign now...');

    const sendRes = await fetch(
      `https://api.brevo.com/v3/emailCampaigns/${campaignId}/sendNow`,
      {
        method: 'POST',
        headers: {
          'api-key': BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!sendRes.ok) {
      const errBody = await sendRes.text();
      throw new Error(`Brevo send error (${sendRes.status}): ${errBody}`);
    }

    console.log('  Campaign sent!');
  }

  return campaignId;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const slug = process.argv[2];
  const sendDate = process.argv[3] || null;

  if (!slug) {
    console.error('Usage: node scripts/newsletter-sender.js <article-slug> [send-date]');
    console.error('Examples:');
    console.error('  node scripts/newsletter-sender.js breathwork-for-beginners');
    console.error('  node scripts/newsletter-sender.js breathwork-for-beginners 2026-04-01T10:00:00Z');
    process.exit(1);
  }

  // Validate env vars
  const missing = [];
  if (!BREVO_API_KEY) missing.push('BREVO_API_KEY');
  if (!BREVO_LIST_ID) missing.push('BREVO_LIST_ID');
  if (!BREVO_SENDER_EMAIL) missing.push('BREVO_SENDER_EMAIL');
  if (missing.length > 0) {
    console.error('Error: Missing environment variables:');
    missing.forEach((v) => console.error(`  - ${v}`));
    process.exit(1);
  }

  // Validate send date if provided
  if (sendDate) {
    const parsed = new Date(sendDate);
    if (isNaN(parsed.getTime())) {
      console.error(`Error: Invalid date format "${sendDate}". Use ISO 8601 (e.g. 2026-04-01T10:00:00Z)`);
      process.exit(1);
    }
    if (parsed < new Date()) {
      console.error('Error: Scheduled date is in the past.');
      process.exit(1);
    }
  }

  // 1. Find article
  const articlePath = findArticle(slug);
  if (!articlePath) {
    console.error(`Error: Article not found for slug "${slug}"`);
    process.exit(1);
  }

  const raw = fs.readFileSync(articlePath, 'utf-8');
  const { data, content } = parseFrontmatter(raw);

  const title = data.title || slug;
  const articleUrl = `${SITE_URL}/articles/${slug}`;
  const preview = getPreview(content);

  console.log(`Article: ${title}`);
  console.log(`URL: ${articleUrl}`);
  console.log(`Preview: ${preview.split(/\s+/).length} words`);

  // 2. Build email
  const htmlContent = buildEmailHTML(title, preview, articleUrl, data.audioUrl);

  // 3. Create campaign
  const campaignData = {
    name: `Article: ${title} - ${new Date().toISOString().split('T')[0]}`,
    subject: title,
    sender: {
      name: BREVO_SENDER_NAME,
      email: BREVO_SENDER_EMAIL,
    },
    recipients: {
      listIds: [BREVO_LIST_ID],
    },
    htmlContent,
    // Brevo preheader text
    previewText: data.excerpt || preview.slice(0, 150),
  };

  if (sendDate) {
    campaignData.scheduledAt = sendDate;
  }

  const campaignId = await createAndSendCampaign(campaignData);

  console.log(`\nDone! Campaign ID: ${campaignId}`);
  if (sendDate) {
    console.log(`Scheduled for: ${sendDate}`);
  } else {
    console.log('Campaign sent immediately.');
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
