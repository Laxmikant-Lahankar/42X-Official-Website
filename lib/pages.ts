import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import gfm from "remark-gfm";
import type { Faq, Cta } from "@/lib/posts";

/** Markdown-backed standalone pages (content/pages/<slug>.md), outside the blog. */
const dir = path.join(process.cwd(), "content/pages");

const str = (v: unknown) => (typeof v === "string" ? v : "");

export async function getPage(slug: string) {
  const file = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const processed = await remark().use(gfm).use(html).process(content);
  return {
    slug,
    title: str(data.title),
    seoTitle: str(data.seoTitle),
    description: str(data.description),
    intro: str(data.intro),
    faqs: (Array.isArray(data.faqs) ? data.faqs : []) as Faq[],
    cta: (data.cta ?? null) as Cta | null,
    html: processed.toString(),
  };
}
