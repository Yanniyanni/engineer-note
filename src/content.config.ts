import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

function removeDupsAndLowerCase(array: string[]) {
	return [...new Set(array.map((str) => str.toLowerCase()))];
}

const titleSchema = z.string().max(60);

/** note 日期："YYYY-MM-DD" 或 "YYYY-MM-DD hh:mm"，不写时区 */
const NOTE_DATE_RE = /^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?$/;

/** 按东八区（+08:00）解析 note 日期，与 site.config.ts 中的显示时区一致 */
function parseNoteDate(val: string): Date {
	const [, day, time = "00:00"] = val.match(NOTE_DATE_RE) ?? [];
	return new Date(`${day}T${time}:00+08:00`);
}

const baseSchema = z.object({
	title: titleSchema,
});

const post = defineCollection({
	loader: glob({ base: "./content/posts", pattern: "**/*.{md,mdx}" }),
	schema: ({ image }) =>
		baseSchema.extend({
			description: z.string(),
			coverImage: z
				.object({
					alt: z.string(),
					src: image(),
				})
				.optional(),
			draft: z.boolean().default(false),
			ogImage: z.string().optional(),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			publishDate: z
				.string()
				.or(z.date())
				.transform((val) => new Date(val)),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
			pinned: z.boolean().default(false),
		}),
});

const note = defineCollection({
	loader: glob({ base: "./content/notes", pattern: "**/*.{md,mdx}" }),
	schema: baseSchema.extend({
		description: z.string().optional(),
		tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
		// "YYYY-MM-DD" 或 "YYYY-MM-DD hh:mm"，按东八区解析；时分仅用于排序，页面只显示日期
		publishDate: z.preprocess(
			// 未加引号的 2026-12-10 会被 YAML 解析成 Date，这里转回字符串统一处理
			(val) => (val instanceof Date ? val.toISOString().slice(0, 10) : val),
			z
				.string()
				.regex(NOTE_DATE_RE, '格式应为 "YYYY-MM-DD" 或 "YYYY-MM-DD hh:mm"')
				.transform(parseNoteDate),
		),
	}),
});

const tag = defineCollection({
	loader: glob({ base: "./content/tags", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: titleSchema.optional(),
		description: z.string().optional(),
	}),
});

export const collections = { post, note, tag };
