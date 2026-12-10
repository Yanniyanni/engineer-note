import { type CollectionEntry, getCollection } from "astro:content";

/** filter out draft posts based on the environment */
export async function getAllPosts(): Promise<CollectionEntry<"post">[]> {
	return await getCollection("post", ({ data }) => {
		return import.meta.env.PROD ? !data.draft : true;
	});
}

/**
 * 标签页（/tags/ 与 /tags/[tag]/）是否同时统计 note。
 * 改为 false 即恢复为模板默认行为：标签页只统计 post。
 */
export const TAGS_INCLUDE_NOTES = true;

/** 标签页使用的条目类型：post，以及（开启 TAGS_INCLUDE_NOTES 时的）note */
export type TaggedEntry = CollectionEntry<"post"> | CollectionEntry<"note">;

/** 标签页的数据源：所有（非草稿）post + note。note 部分受 TAGS_INCLUDE_NOTES 控制 */
export async function getTaggedEntries(): Promise<TaggedEntry[]> {
	const posts = await getAllPosts();
	// [标签统计 note] 不想统计 note 时，把上面的 TAGS_INCLUDE_NOTES 设为 false
	const notes = TAGS_INCLUDE_NOTES ? await getCollection("note") : [];
	return [...posts, ...notes];
}

/** Get tag metadata by tag name */
export async function getTagMeta(tag: string): Promise<CollectionEntry<"tag"> | undefined> {
	const tagEntries = await getCollection("tag", (entry) => {
		return entry.id === tag;
	});
	return tagEntries[0];
}

/** groups posts by year (based on option siteConfig.sortPostsByUpdatedDate), using the year as the key
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 */
export function groupPostsByYear(posts: CollectionEntry<"post">[]) {
	return Object.groupBy(posts, (post) => post.data.publishDate.getFullYear().toString());
}

/** returns all tags created from posts (inc duplicate tags)
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getAllTags(posts: TaggedEntry[]) {
	return posts.flatMap((post) => [...post.data.tags]);
}

/** returns all unique tags created from posts
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getUniqueTags(posts: TaggedEntry[]) {
	return [...new Set(getAllTags(posts))];
}

/** returns a count of each unique tag - [[tagName, count], ...]
 *  Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so.
 *  */
export function getUniqueTagsWithCount(posts: TaggedEntry[]): [string, number][] {
	return [
		...getAllTags(posts).reduce(
			(acc, t) => acc.set(t, (acc.get(t) ?? 0) + 1),
			new Map<string, number>(),
		),
	].sort((a, b) => b[1] - a[1]);
}
