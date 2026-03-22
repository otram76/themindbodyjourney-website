# The Mind-Body Journey - Automation Scripts

A collection of Node.js scripts that automate the content publishing pipeline for The Mind-Body Journey website.

## Setup

### 1. Install dependencies

```bash
npm install dotenv node-fetch
```

> **Note:** Node.js 18+ includes a built-in `fetch` API. The scripts will use the built-in version when available and fall back to `node-fetch` otherwise.

### 2. Configure environment variables

Copy the example env file and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env` with your actual API credentials. See the `.env.example` file for descriptions of each variable.

---

## Scripts

### 1. YouTube Transcript Extractor

Extracts captions/transcripts from a YouTube video and saves them as a text file.

```bash
node scripts/youtube-transcript-extractor.js <youtube-url>
```

**Example:**
```bash
node scripts/youtube-transcript-extractor.js https://www.youtube.com/watch?v=dQw4w9WgXcQ
```

**Output:** `knowledge-base/transcripts/<video-title>.txt`

**Required env vars:** `YOUTUBE_API_KEY`

---

### 2. Article Publisher

Validates a markdown draft, enriches its frontmatter, moves it to the published articles directory, and triggers a Vercel deployment.

```bash
node scripts/article-publisher.js <draft-filename.md>
```

**Example:**
```bash
node scripts/article-publisher.js breathwork-for-beginners.md
```

**What it does:**
- Reads from `content/drafts/<filename>`
- Sets `date` (today if not set), `slug` (from filename), `author` (default)
- Moves file to `content/articles/<filename>`
- Triggers Vercel deploy webhook

**Required env vars:** `VERCEL_DEPLOY_HOOK_URL`

---

### 3. Audio Generator

Converts a published article to an MP3 audio file using ElevenLabs text-to-speech.

```bash
node scripts/audio-generator.js <article-slug>
```

**Example:**
```bash
node scripts/audio-generator.js breathwork-for-beginners
```

**What it does:**
- Reads article from `content/articles/`
- Strips markdown to plain text
- Calls ElevenLabs TTS API
- Saves MP3 to `public/audio/<slug>.mp3`
- Updates article frontmatter with `audioUrl`

**Required env vars:** `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`

---

### 4. Podcast Publisher

Creates a new podcast episode on Buzzsprout from a published article's audio.

```bash
node scripts/podcast-publisher.js <article-slug>
```

**Example:**
```bash
node scripts/podcast-publisher.js breathwork-for-beginners
```

**Prerequisites:** Run `audio-generator.js` first to create the MP3 file.

**Required env vars:** `BUZZSPROUT_API_TOKEN`, `BUZZSPROUT_PODCAST_ID`, `SITE_URL`

---

### 5. Social Poster

Posts an article announcement to X/Twitter and LinkedIn simultaneously.

```bash
node scripts/social-poster.js <article-slug>
```

**Example:**
```bash
node scripts/social-poster.js breathwork-for-beginners
```

**What it does:**
- Composes platform-appropriate posts from article metadata
- Posts to X/Twitter (API v2 with OAuth 1.0a signing) and LinkedIn (ugcPosts) in parallel

**Required env vars:** `TWITTER_API_KEY`, `TWITTER_API_SECRET`, `TWITTER_ACCESS_TOKEN`, `TWITTER_ACCESS_SECRET`, `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_PERSON_ID`, `SITE_URL`

---

### 6. Newsletter Sender

Creates and sends (or schedules) an email campaign via the Brevo API.

```bash
node scripts/newsletter-sender.js <article-slug> [send-date]
```

**Examples:**
```bash
# Send immediately
node scripts/newsletter-sender.js breathwork-for-beginners

# Schedule for a future date
node scripts/newsletter-sender.js breathwork-for-beginners 2026-04-01T10:00:00Z
```

**What it does:**
- Reads article title + first 300 words
- Builds an HTML email with article preview and CTA button
- Creates a Brevo campaign and sends it (or schedules for the given date)

**Required env vars:** `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `SITE_URL`

---

### 7. X Reply Monitor

Monitors replies to your recent X/Twitter posts and suggests response ideas.

```bash
node scripts/x-reply-monitor.js [--count=10]
```

**Example:**
```bash
node scripts/x-reply-monitor.js --count=20
```

**What it does:**
- Fetches your recent tweets
- Searches for replies to each tweet
- Classifies replies (gratitude, question, agreement, personal story)
- Suggests appropriate response templates

**Required env vars:** `TWITTER_BEARER_TOKEN`

---

## Typical Publishing Workflow

Run scripts in this order for a full publish cycle:

```bash
# 1. Publish the draft article
node scripts/article-publisher.js my-article.md

# 2. Generate audio version
node scripts/audio-generator.js my-article

# 3. Publish to podcast
node scripts/podcast-publisher.js my-article

# 4. Post to social media
node scripts/social-poster.js my-article

# 5. Send newsletter (or schedule it)
node scripts/newsletter-sender.js my-article 2026-04-01T10:00:00Z
```

## API Keys & Prerequisites

| Service | Where to get credentials |
|---------|------------------------|
| YouTube Data API v3 | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |
| ElevenLabs | [ElevenLabs Dashboard](https://elevenlabs.io/app/settings/api-keys) |
| Buzzsprout | [Buzzsprout API Settings](https://www.buzzsprout.com/my/profile/api) |
| X/Twitter API v2 | [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard) |
| LinkedIn API | [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) |
| Brevo (Sendinblue) | [Brevo API Keys](https://app.brevo.com/settings/keys/api) |
| Vercel Deploy Hook | Project Settings > Git > Deploy Hooks in Vercel dashboard |
