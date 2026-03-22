# Setup Guide — The Mind-Body Journey Website

This guide walks you through getting the website running and deploying it live. No coding knowledge required.

---

## Step 1: Install Prerequisites

You need two things installed on your computer:

1. **Node.js** (version 18 or later) — Download from https://nodejs.org
2. **Git** — Download from https://git-scm.com

To verify they're installed, open Terminal (Mac) or Command Prompt (Windows) and run:

```
node --version
git --version
```

Both should show a version number.

---

## Step 2: Download the Project

```
git clone https://github.com/otram76/themindbodyjourney-website.git
cd themindbodyjourney-website
```

---

## Step 3: Install Dependencies

```
npm install
```

This downloads all the libraries the site needs. It may take a minute.

---

## Step 4: Set Up Your API Keys

1. Copy the example environment file:
   ```
   cp .env.example .env
   ```

2. Open `.env` in any text editor and fill in your API keys:

   | Key | Where to Get It |
   |-----|-----------------|
   | `BREVO_API_KEY` | https://app.brevo.com → Settings → API Keys |
   | `BREVO_LIST_ID` | Brevo → Contacts → Lists → copy the list ID number |
   | `BREVO_SENDER_EMAIL` | Your verified sender email in Brevo |
   | `BREVO_SENDER_NAME` | e.g., "The Mind-Body Journey" |
   | `ELEVENLABS_API_KEY` | https://elevenlabs.io → Profile → API Key |
   | `ELEVENLABS_VOICE_ID` | ElevenLabs → Voices → click a voice → copy ID from URL |
   | `YOUTUBE_API_KEY` | https://console.cloud.google.com → APIs → YouTube Data API v3 |
   | `BUZZSPROUT_API_TOKEN` | https://www.buzzsprout.com → My Account → API |
   | `BUZZSPROUT_PODCAST_ID` | Your Buzzsprout podcast URL: buzzsprout.com/{THIS_NUMBER} |
   | `TWITTER_BEARER_TOKEN` | https://developer.twitter.com → Projects → Keys |
   | `TWITTER_API_KEY` | Same Twitter developer portal |
   | `TWITTER_API_SECRET` | Same Twitter developer portal |
   | `TWITTER_ACCESS_TOKEN` | Same Twitter developer portal |
   | `TWITTER_ACCESS_SECRET` | Same Twitter developer portal |
   | `LINKEDIN_ACCESS_TOKEN` | https://developer.linkedin.com → My Apps |
   | `LINKEDIN_PERSON_ID` | LinkedIn API → /me endpoint → returns your person URN |
   | `VERCEL_DEPLOY_HOOK_URL` | Vercel → Project → Settings → Git → Deploy Hooks |
   | `SITE_URL` | Your live site URL, e.g., https://themindbodyjourney.com |
   | `GA_MEASUREMENT_ID` | https://analytics.google.com → Admin → Data Streams → Measurement ID |

   **You don't need all keys immediately.** Start with just `BREVO_API_KEY` for the newsletter, and add others as you need them.

---

## Step 5: Run the Site Locally

```
npm run dev
```

Open http://localhost:3000 in your browser. You should see your site!

---

## Step 6: Deploy to Vercel (Free)

1. Go to https://vercel.com and sign up with your GitHub account
2. Click "Add New Project"
3. Import the `themindbodyjourney-website` repository
4. Vercel will auto-detect Next.js — click "Deploy"
5. Your site will be live at `https://themindbodyjourney-website.vercel.app`

### Custom Domain

1. In Vercel, go to your project → Settings → Domains
2. Add your domain (e.g., `themindbodyjourney.com`)
3. Follow Vercel's instructions to update your DNS records

### Environment Variables on Vercel

1. Go to your project → Settings → Environment Variables
2. Add each key from your `.env` file
3. Redeploy for changes to take effect

---

## Step 7: Add Google Analytics

The tracking code placeholder is already in the site. Just add your `GA_MEASUREMENT_ID` (looks like `G-XXXXXXXXXX`) to your environment variables.

---

## Writing and Publishing Articles

See **WORKFLOW.md** for the complete weekly content workflow.

### Quick Start: Add a New Article

1. Create a new `.md` file in `content/drafts/`:

   ```markdown
   ---
   title: "Your Article Title"
   excerpt: "A brief 1-2 sentence summary."
   tags: ["tag1", "tag2"]
   ---

   Your article content goes here in Markdown format.

   ## Use Headings

   Write paragraphs, use **bold**, *italic*, and:

   - Bullet points
   - Like these

   > And blockquotes for emphasis.
   ```

2. Publish it:
   ```
   node scripts/article-publisher.js your-article-filename.md
   ```

That's it! The script handles the rest.

---

## Troubleshooting

**"command not found: node"** — Node.js isn't installed. Download it from https://nodejs.org

**"Module not found"** — Run `npm install` in the project folder.

**Site looks broken locally** — Make sure you're running `npm run dev` and visiting http://localhost:3000

**Newsletter signup doesn't work** — You need to add your Brevo API key. See Step 4.

**Need help?** Open an issue at https://github.com/otram76/themindbodyjourney-website/issues
