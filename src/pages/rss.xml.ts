import rss from "@astrojs/rss";
import { getAllPosts } from "@/data/post";
import { siteConfig } from "@/site.config";
import { withBase } from "@/utils/url";

export const GET = async () => {
	const posts = await getAllPosts();

	return rss({
		title: siteConfig.title,
		description: siteConfig.description,
		// 频道链接带上 base
		site: new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.publishDate,
			// 带上 base，生成完整的绝对地址
			link: new URL(withBase(`/posts/${post.id}/`), import.meta.env.SITE).href,
		})),
	});
};
