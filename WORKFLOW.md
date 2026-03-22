# Weekly Content Workflow — The Mind-Body Journey

This document explains the end-to-end process for publishing a new article across all channels: website, podcast, newsletter, and social media.

---

## Overview

Each week, you publish one article. The full pipeline looks like this:

```
Write Draft → Publish to Website → Generate Audio → Publish Podcast Episode
                                 → Send Newsletter (3 days early)
                                 → Post to Social Media
                                 → Monitor Engagement
```

**Total hands-on time per article: ~20 minutes** (once API keys are set up).

---

## Day-by-Day Schedule

### Day 1 (e.g., Monday): Write

1. Write your article in Markdown format
2. Save it in `content/drafts/` as `your-article-slug.md`
3. Include frontmatter at the top:

   ```markdown
   ---
   title: "Your Article Title"
   excerpt: "A compelling 1-2 sentence summary for previews and social media."
   tags: ["relevant", "tags"]
   ---
   ```

**Tip:** If you're working from a YouTube video or transcript, first run:
```
node scripts/youtube-transcript-extractor.js "https://youtube.com/watch?v=VIDEO_ID"
```
This saves the transcript to `knowledge-base/transcripts/` for reference while writing.

---

### Day 2 (e.g., Tuesday): Generate Audio + Schedule Newsletter

#### Generate the audio version:
```
node scripts/audio-generator.js your-article-slug
```
This creates an MP3 in `public/audio/` and updates your article's frontmatter.

#### Schedule the newsletter (sends 3 days before public publish):
```
node scripts/newsletter-sender.js your-article-slug "2026-03-25T09:00:00Z"
```
Replace the date with when you want the newsletter to go out (3 days before the article goes live on the website).

---

### Day 3-4: Newsletter subscribers get their early preview

No action needed. Brevo sends the scheduled email automatically.

---

### Day 5 (e.g., Friday): Publish Everything

#### 1. Publish the article to the website:
```
node scripts/article-publisher.js your-article-slug.md
```
This moves the draft to `content/articles/`, adds metadata, and triggers a Vercel deploy.

#### 2. Publish the podcast episode:
```
node scripts/podcast-publisher.js your-article-slug
```
This creates a new episode on Buzzsprout with your audio file.

#### 3. Post to social media:
```
node scripts/social-poster.js your-article-slug
```
This posts to X (Twitter) and LinkedIn simultaneously.

---

### Day 6-7: Monitor and Engage

#### Check replies on X:
```
node scripts/x-reply-monitor.js
```
This shows recent replies with suggested responses. Review and reply to build community.

---

## Quick Reference: All Commands

| Step | Command |
|------|---------|
| Extract YouTube transcript | `node scripts/youtube-transcript-extractor.js "URL"` |
| Generate article audio | `node scripts/audio-generator.js SLUG` |
| Schedule newsletter | `node scripts/newsletter-sender.js SLUG "DATE"` |
| Publish article | `node scripts/article-publisher.js FILENAME.md` |
| Publish podcast episode | `node scripts/podcast-publisher.js SLUG` |
| Post to social media | `node scripts/social-poster.js SLUG` |
| Monitor X replies | `node scripts/x-reply-monitor.js` |

---

## One-Command Publish (Advanced)

Once you're comfortable, you can chain the publish commands together:

```bash
node scripts/article-publisher.js my-article.md && \
node scripts/podcast-publisher.js my-article && \
node scripts/social-poster.js my-article
```

---

## Article Frontmatter Reference

Every article in `content/articles/` has this structure at the top:

```yaml
---
title: "Article Title"           # Required
date: "2026-03-22"              # Added automatically by publisher
excerpt: "Brief summary."        # Required — used in cards, newsletter, social
author: "The Mind-Body Journey"  # Added automatically
slug: "article-slug"            # Added automatically from filename
audioUrl: "/audio/slug.mp3"     # Added by audio-generator script
tags: ["tag1", "tag2"]          # Optional — for future filtering
coverColor: "#1B6B6D"           # Optional — accent color for the article
---

Article content in Markdown...
```

---

## Tips

- **Keep slugs short and descriptive**: `what-is-mind-body-syndrome` not `understanding-the-connection-between-your-brain-and-chronic-pain-symptoms`
- **Excerpts matter**: They appear on the blog grid, in newsletters, and on social media. Write them carefully.
- **Tags are for the future**: They don't do anything visible yet, but adding them now means you can add filtering later without re-editing old articles.
- **Audio quality**: ElevenLabs produces natural-sounding speech. Choose a calm, warm voice that matches the brand tone.
- **Newsletter timing**: Sending 3 days early creates exclusivity and rewards subscribers. Stick to this pattern.
