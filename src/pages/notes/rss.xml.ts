import { getCollection } from "astro:content";
import rss from "@astrojs/rss";
import { siteConfig } from "@/site.config";
import { withBase } from "@/utils/url";

export const GET = async () => {
	const notes = await getCollection("note");

	return rss({
		title: siteConfig.title,
		description: siteConfig.description,
		// 频道链接带上 base
		site: new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href,
		items: notes.map((note) => ({
			title: note.data.title,
			pubDate: note.data.publishDate,
			// 带上 base，生成完整的绝对地址
			link: new URL(withBase(`/notes/${note.id}/`), import.meta.env.SITE).href,
		})),
	});
};
