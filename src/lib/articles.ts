import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import readingTime from "reading-time";

const articlesDirectory = path.join(process.cwd(), "content", "articles");

export interface ArticleFrontmatter {
  title: string;
  date: string;
  excerpt: string;
  author: string;
  slug: string;
  audioUrl?: string;
  tags?: string[];
  coverColor?: string;
}

export interface Article extends ArticleFrontmatter {
  readingTime: string;
  content: string;
}

export interface ArticleWithHtml extends Article {
  contentHtml: string;
}

/**
 * Get all articles sorted by date (newest first).
 */
export function getArticles(): Article[] {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }

  const fileNames = fs
    .readdirSync(articlesDirectory)
    .filter((name) => name.endsWith(".md"));

  const articles: Article[] = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(articlesDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    const stats = readingTime(content);

    return {
      title: data.title ?? "Untitled",
      date: data.date ? String(data.date) : "",
      excerpt: data.excerpt ?? "",
      author: data.author ?? "",
      slug: data.slug ?? slug,
      audioUrl: data.audioUrl,
      tags: data.tags,
      coverColor: data.coverColor,
      readingTime: stats.text,
      content,
    };
  });

  return articles.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/**
 * Get a single article by slug, with its markdown body converted to HTML.
 */
export async function getArticleBySlug(
  slug: string
): Promise<ArticleWithHtml | null> {
  const fullPath = path.join(articlesDirectory, `${slug}.md`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const stats = readingTime(content);

  const processed = await remark().use(html).process(content);
  const contentHtml = processed.toString();

  return {
    title: data.title ?? "Untitled",
    date: data.date ? String(data.date) : "",
    excerpt: data.excerpt ?? "",
    author: data.author ?? "",
    slug: data.slug ?? slug,
    audioUrl: data.audioUrl,
    tags: data.tags,
    coverColor: data.coverColor,
    readingTime: stats.text,
    content,
    contentHtml,
  };
}

/**
 * Get all slugs for static path generation.
 */
export function getAllSlugs(): string[] {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }

  return fs
    .readdirSync(articlesDirectory)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""));
}
