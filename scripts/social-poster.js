#!/usr/bin/env node

/**
 * Social Media Poster
 * ====================
 * Posts an article announcement to X/Twitter and LinkedIn simultaneously.
 *
 * Usage:
 *   node scripts/social-poster.js <article-slug>
 *
 * Examples:
 *   node scripts/social-poster.js breathwork-for-beginners
 *   node scripts/social-poster.js healing-through-movement
 *
 * Prerequisites:
 *   - TWITTER_BEARER_TOKEN, TWITTER_API_KEY, TWITTER_API_SECRET,
 *     TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_SECRET in .env
 *   - LINKEDIN_ACCESS_TOKEN, LINKEDIN_PERSON_ID in .env
 *   - SITE_URL in .env
 *   - npm install dotenv node-fetch
 *
 * Posts are sent simultaneously via Promise.all for efficiency.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const SITE_URL = process.env.SITE_URL || 'https://themindbodyjourney.com';
const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const TWITTER_API_SECRET = process.env.TWITTER_API_SECRET;
const TWITTER_ACCESS_TOKEN = process.env.TWITTER_ACCESS_TOKEN;
const TWITTER_ACCESS_SECRET = process.env.TWITTER_ACCESS_SECRET;
const LINKEDIN_ACCESS_TOKEN = process.env.LINKEDIN_ACCESS_TOKEN;
const LINKEDIN_PERSON_ID = process.env.LINKEDIN_PERSON_ID;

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

// ---------------------------------------------------------------------------
// OAuth 1.0a signing for X/Twitter API v2
// ---------------------------------------------------------------------------

function percentEncode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

function generateOAuthSignature(method, url, params, consumerSecret, tokenSecret) {
  const sortedKeys = Object.keys(params).sort();
  const paramString = sortedKeys.map((k) => `${percentEncode(k)}=${percentEncode(params[k])}`).join('&');
  const baseString = `${method.toUpperCase()}&${percentEncode(url)}&${percentEncode(paramString)}`;
  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(tokenSecret)}`;
  return crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');
}

function buildOAuthHeader(method, url, bodyParams = {}) {
  const oauthParams = {
    oauth_consumer_key: TWITTER_API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: TWITTER_ACCESS_TOKEN,
    oauth_version: '1.0',
  };

  const allParams = { ...oauthParams, ...bodyParams };
  const signature = generateOAuthSignature(method, url, allParams, TWITTER_API_SECRET, TWITTER_ACCESS_SECRET);
  oauthParams.oauth_signature = signature;

  const headerParts = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(oauthParams[k])}"`)
    .join(', ');

  return `OAuth ${headerParts}`;
}

// ---------------------------------------------------------------------------
// X/Twitter posting
// ---------------------------------------------------------------------------

async function postToTwitter(text) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  const url = 'https://api.twitter.com/2/tweets';
  const body = JSON.stringify({ text });

  const authHeader = buildOAuthHeader('POST', url);

  console.log('  Posting to X/Twitter...');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body,
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Twitter API error (${res.status}): ${errBody}`);
  }

  const data = await res.json();
  const tweetId = data.data?.id;
  console.log(`  Twitter post created: https://twitter.com/i/web/status/${tweetId}`);
  return data;
}

// ---------------------------------------------------------------------------
// LinkedIn posting
// ---------------------------------------------------------------------------

async function postToLinkedIn(text, articleUrl) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  const url = 'https://api.linkedin.com/v2/ugcPosts';

  const body = JSON.stringify({
    author: `urn:li:person:${LINKEDIN_PERSON_ID}`,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: {
          text,
        },
        shareMediaCategory: 'ARTICLE',
        media: [
          {
            status: 'READY',
            originalUrl: articleUrl,
          },
        ],
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  });

  console.log('  Posting to LinkedIn...');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${LINKEDIN_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body,
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`LinkedIn API error (${res.status}): ${errBody}`);
  }

  const data = await res.json();
  console.log(`  LinkedIn post created: ${data.id || 'success'}`);
  return data;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const slug = process.argv[2];

  if (!slug) {
    console.error('Usage: node scripts/social-poster.js <article-slug>');
    console.error('Example: node scripts/social-poster.js breathwork-for-beginners');
    process.exit(1);
  }

  // Validate env vars
  const missingVars = [];
  if (!TWITTER_API_KEY) missingVars.push('TWITTER_API_KEY');
  if (!TWITTER_API_SECRET) missingVars.push('TWITTER_API_SECRET');
  if (!TWITTER_ACCESS_TOKEN) missingVars.push('TWITTER_ACCESS_TOKEN');
  if (!TWITTER_ACCESS_SECRET) missingVars.push('TWITTER_ACCESS_SECRET');
  if (!LINKEDIN_ACCESS_TOKEN) missingVars.push('LINKEDIN_ACCESS_TOKEN');
  if (!LINKEDIN_PERSON_ID) missingVars.push('LINKEDIN_PERSON_ID');

  if (missingVars.length > 0) {
    console.error('Error: Missing environment variables:');
    missingVars.forEach((v) => console.error(`  - ${v}`));
    console.error('Set these in your .env file.');
    process.exit(1);
  }

  // 1. Find and read article
  const articlePath = findArticle(slug);
  if (!articlePath) {
    console.error(`Error: Article not found for slug "${slug}"`);
    process.exit(1);
  }

  const raw = fs.readFileSync(articlePath, 'utf-8');
  const { data } = parseFrontmatter(raw);

  const title = data.title || slug;
  const excerpt = data.excerpt || data.description || '';
  const articleUrl = `${SITE_URL}/articles/${slug}`;

  console.log(`Article: ${title}`);
  console.log(`URL: ${articleUrl}`);

  // 2. Compose social posts
  const twitterText = excerpt
    ? `${title}\n\n${excerpt}\n\n${articleUrl}`
    : `${title}\n\n${articleUrl}`;

  // Twitter has 280 char limit; truncate if needed
  const tweetText = twitterText.length > 280
    ? `${title}\n\n${articleUrl}`
    : twitterText;

  const linkedInText = [
    title,
    '',
    excerpt || 'Check out our latest article on The Mind-Body Journey.',
    '',
    `Read more: ${articleUrl}`,
    '',
    '#wellness #mindbody #health #selfcare',
  ].join('\n');

  // 3. Post simultaneously
  console.log('\nPosting to social media...');

  const results = await Promise.allSettled([
    postToTwitter(tweetText),
    postToLinkedIn(linkedInText, articleUrl),
  ]);

  // 4. Report results
  console.log('\nResults:');

  if (results[0].status === 'fulfilled') {
    console.log('  X/Twitter: Success');
  } else {
    console.error(`  X/Twitter: Failed - ${results[0].reason.message}`);
  }

  if (results[1].status === 'fulfilled') {
    console.log('  LinkedIn: Success');
  } else {
    console.error(`  LinkedIn: Failed - ${results[1].reason.message}`);
  }

  const failures = results.filter((r) => r.status === 'rejected');
  if (failures.length > 0) {
    console.error(`\n${failures.length} post(s) failed. Check the errors above.`);
    process.exit(1);
  }

  console.log('\nAll posts published successfully!');
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
