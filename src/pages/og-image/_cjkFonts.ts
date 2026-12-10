/**
 * 分享图（og-image）的中文字体：按需加载思源黑体（Noto Sans SC）子集。
 *
 * @fontsource/noto-sans-sc 把字体按 unicode-range 切成约 100 个分片，
 * 这里只读取「标题 + 日期」里实际出现的字符所在的分片，避免每张图都加载完整的大字体。
 * 拉丁字符仍由 Roboto Mono 渲染，Satori 遇到缺字时会自动回退到这里加载的中文字体。
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { SatoriOptions } from "satori";

type FontWeight = 400 | 700;
type SatoriFont = SatoriOptions["fonts"][number];
type Chunk = { file: string; ranges: [number, number][] };

const require = createRequire(import.meta.url);
const PKG_DIR = path.dirname(require.resolve("@fontsource/noto-sans-sc/package.json"));

/** 低于此码位的字符交给 Roboto Mono（覆盖 ASCII 与常见拉丁扩展） */
const CJK_START = 0x2000;

const chunkCache = new Map<FontWeight, Chunk[]>();
const fileCache = new Map<string, Buffer>();

/** 解析 @fontsource 的 CSS，得到每个分片的 woff 文件与 unicode-range */
function getChunks(weight: FontWeight): Chunk[] {
	const cached = chunkCache.get(weight);
	if (cached) return cached;

	const css = fs.readFileSync(path.join(PKG_DIR, `${weight}.css`), "utf8");
	const chunks: Chunk[] = [];
	for (const block of css.split("@font-face").slice(1)) {
		const file = block.match(/url\(\.\/files\/([^)]+\.woff)\) format\('woff'\)/)?.[1];
		const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
		if (!file || !range) continue;
		const ranges = range.split(",").map((r): [number, number] => {
			const [start = "0", end = start] = r.trim().replace(/^U\+/i, "").split("-");
			return [Number.parseInt(start, 16), Number.parseInt(end, 16)];
		});
		chunks.push({ file, ranges });
	}
	chunkCache.set(weight, chunks);
	return chunks;
}

function readFile(file: string): Buffer {
	let data = fileCache.get(file);
	if (!data) {
		data = fs.readFileSync(path.join(PKG_DIR, "files", file));
		fileCache.set(file, data);
	}
	return data;
}

/** 返回渲染 text 所需的中文字体分片（400 与 700 两个字重） */
export function getCjkFonts(text: string): SatoriFont[] {
	const codePoints = new Set(
		[...text].map((ch) => ch.codePointAt(0) ?? 0).filter((cp) => cp >= CJK_START),
	);
	if (codePoints.size === 0) return [];

	const fonts: SatoriFont[] = [];
	for (const weight of [400, 700] as const) {
		for (const chunk of getChunks(weight)) {
			const needed = [...codePoints].some((cp) =>
				chunk.ranges.some(([start, end]) => cp >= start && cp <= end),
			);
			if (!needed) continue;
			// 字体名按分片编号区分：Satori 对同名同字重的字体只保留一个，名字不同才会逐个回退查找字形；
			// 同一分片的 400/700 共用一个名字，Satori 才能在其中按字重（如标题的 bold）选择
			const id = chunk.file.match(/noto-sans-sc-(\d+)-/)?.[1] ?? chunk.file;
			fonts.push({
				data: readFile(chunk.file),
				name: `Noto Sans SC ${id}`,
				style: "normal",
				weight,
			});
		}
	}
	return fonts;
}
