#!/usr/bin/env node

/**
 * X/Twitter Reply Monitor
 * ========================
 * Polls the X API for replies to your recent tweets and suggests response ideas.
 *
 * Usage:
 *   node scripts/x-reply-monitor.js [--count=10]
 *
 * Options:
 *   --count=N   Number of recent tweets to check for replies (default: 10)
 *
 * Prerequisites:
 *   - TWITTER_BEARER_TOKEN in .env
 *   - npm install dotenv node-fetch
 *
 * Output:
 *   Formatted list of original tweets with their replies and suggested responses.
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const TWITTER_BEARER_TOKEN = process.env.TWITTER_BEARER_TOKEN;

// ---------------------------------------------------------------------------
// Response templates for common reply types
// ---------------------------------------------------------------------------

const RESPONSE_TEMPLATES = {
  gratitude: [
    'Thank you so much for your kind words! We appreciate you being part of the journey.',
    'That means a lot to us! Glad this resonated with you.',
    "Thank you! We're so glad you found this helpful.",
  ],
  question: [
    "Great question! We'll cover this in more detail in an upcoming article. Stay tuned!",
    "That's a really thoughtful question. We'd love to explore this topic further.",
    "Thanks for asking! Check out our latest articles on themindbodyjourney.com for more on this.",
  ],
  agreement: [
    'So glad this resonated with you! Share it with someone who needs to hear this.',
    "We couldn't agree more. It's all about the journey!",
    'Exactly! The mind-body connection is so powerful.',
  ],
  personal_story: [
    'Thank you for sharing your experience! Stories like yours inspire our community.',
    "That's incredible. Your journey is a powerful reminder of what's possible.",
    'We love hearing personal stories like this. Thank you for being vulnerable and sharing.',
  ],
  generic: [
    'Thank you for engaging with our content! We appreciate you.',
    "Thanks for your thoughts! We'd love to hear more from you.",
    "We appreciate you taking the time to share this. Let's keep the conversation going!",
  ],
};

/**
 * Classify a reply and suggest a response template.
 * Uses simple keyword matching (not AI-generated).
 */
function suggestResponse(replyText) {
  const lower = replyText.toLowerCase();

  // Check for gratitude
  if (/thank|thanks|grateful|appreciate|love this|amazing|wonderful|beautiful/.test(lower)) {
    const templates = RESPONSE_TEMPLATES.gratitude;
    return { category: 'Gratitude', suggestion: templates[Math.floor(Math.random() * templates.length)] };
  }

  // Check for questions
  if (/\?|how do|what is|can you|could you|where|when|why do|any tips|any advice/.test(lower)) {
    const templates = RESPONSE_TEMPLATES.question;
    return { category: 'Question', suggestion: templates[Math.floor(Math.random() * templates.length)] };
  }

  // Check for personal stories
  if (/i've been|my experience|i started|i found|personally|my journey|i tried|for me/.test(lower)) {
    const templates = RESPONSE_TEMPLATES.personal_story;
    return { category: 'Personal story', suggestion: templates[Math.floor(Math.random() * templates.length)] };
  }

  // Check for agreement
  if (/so true|agree|exactly|yes!|right|100%|absolutely|this!|needed this/.test(lower)) {
    const templates = RESPONSE_TEMPLATES.agreement;
    return { category: 'Agreement', suggestion: templates[Math.floor(Math.random() * templates.length)] };
  }

  const templates = RESPONSE_TEMPLATES.generic;
  return { category: 'General', suggestion: templates[Math.floor(Math.random() * templates.length)] };
}

// ---------------------------------------------------------------------------
// X API helpers
// ---------------------------------------------------------------------------

async function fetchFromTwitter(endpoint, params = {}) {
  const fetch = globalThis.fetch || (await import('node-fetch')).default;

  const url = new URL(`https://api.twitter.com/2${endpoint}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${TWITTER_BEARER_TOKEN}`,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Twitter API error (${res.status}): ${body}`);
  }

  return res.json();
}

/**
 * Get the authenticated user's ID.
 */
async function getMyUserId() {
  // Use the users/me endpoint (requires OAuth 2.0 User Access Token or App-only with user context)
  // With Bearer token, we need to use users/me which requires user context
  const data = await fetchFromTwitter('/users/me', {
    'user.fields': 'id,username,name',
  });
  return data.data;
}

/**
 * Get recent tweets by a user.
 */
async function getRecentTweets(userId, count = 10) {
  const data = await fetchFromTwitter(`/users/${userId}/tweets`, {
    max_results: Math.min(Math.max(count, 5), 100).toString(),
    'tweet.fields': 'created_at,public_metrics,conversation_id,text',
    exclude: 'retweets,replies',
  });
  return data.data || [];
}

/**
 * Search for replies to a specific conversation.
 */
async function getReplies(conversationId, authorUsername) {
  const data = await fetchFromTwitter('/tweets/search/recent', {
    query: `conversation_id:${conversationId} -from:${authorUsername}`,
    max_results: '20',
    'tweet.fields': 'author_id,created_at,text,in_reply_to_user_id',
    expansions: 'author_id',
    'user.fields': 'username,name',
  });

  const replies = data.data || [];
  const users = {};

  if (data.includes?.users) {
    for (const user of data.includes.users) {
      users[user.id] = user;
    }
  }

  return replies.map((reply) => ({
    ...reply,
    author: users[reply.author_id] || { username: 'unknown', name: 'Unknown' },
  }));
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

function truncate(text, maxLen = 80) {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3) + '...';
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  // Parse args
  let count = 10;
  for (const arg of process.argv.slice(2)) {
    const match = arg.match(/^--count=(\d+)$/);
    if (match) count = parseInt(match[1], 10);
  }

  if (!TWITTER_BEARER_TOKEN) {
    console.error('Error: TWITTER_BEARER_TOKEN is not set in .env');
    process.exit(1);
  }

  // 1. Get authenticated user
  console.log('Fetching user profile...');
  let user;
  try {
    user = await getMyUserId();
  } catch (err) {
    console.error('Error fetching user profile. Make sure TWITTER_BEARER_TOKEN has user context access.');
    console.error(err.message);
    process.exit(1);
  }

  console.log(`Monitoring replies for: @${user.username} (${user.name})\n`);

  // 2. Get recent tweets
  console.log(`Fetching ${count} recent tweets...`);
  const tweets = await getRecentTweets(user.id, count);

  if (tweets.length === 0) {
    console.log('No recent tweets found.');
    process.exit(0);
  }

  console.log(`Found ${tweets.length} tweets. Checking for replies...\n`);

  // 3. Check each tweet for replies
  let totalReplies = 0;
  const separator = '='.repeat(70);

  for (const tweet of tweets) {
    const replies = await getReplies(tweet.conversation_id, user.username);

    if (replies.length === 0) continue;

    totalReplies += replies.length;

    console.log(separator);
    console.log(`YOUR TWEET (${formatDate(tweet.created_at)}):`);
    console.log(`  "${tweet.text}"`);

    const metrics = tweet.public_metrics;
    if (metrics) {
      console.log(`  [Likes: ${metrics.like_count} | Retweets: ${metrics.retweet_count} | Replies: ${metrics.reply_count}]`);
    }

    console.log(`\n  REPLIES (${replies.length}):`);

    for (const reply of replies) {
      console.log(`\n  @${reply.author.username} (${reply.author.name}):`);
      console.log(`    "${reply.text}"`);

      const { category, suggestion } = suggestResponse(reply.text);
      console.log(`    [${category}] Suggested response:`);
      console.log(`    -> "${suggestion}"`);
    }

    console.log('');
  }

  console.log(separator);
  console.log(`\nSummary: ${totalReplies} replies found across ${tweets.length} tweets.`);

  if (totalReplies === 0) {
    console.log('No replies to your recent tweets yet. Keep posting quality content!');
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
