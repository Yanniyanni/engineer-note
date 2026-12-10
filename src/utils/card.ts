/** 从 Markdown 正文提取纯文本摘要（去掉代码块、标题符号、链接语法等） */
export function getExcerpt(markdown: string | undefined, maxLength = 160): string {
	if (!markdown) return "";
	const text = markdown
		.replace(/```[\s\S]*?```/g, " ") // 代码块
		.replace(/^:::.*$/gm, " ") // 提示框标记
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // 图片
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // 链接 -> 文字
		.replace(/`([^`]*)`/g, "$1") // 行内代码
		.replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "") // 标题、引用、列表符号
		.replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, "$1") // 粗体、斜体、删除线
		.replace(/<[^>]+>/g, " ") // HTML 标签
		.replace(/\s+/g, " ")
		.trim();
	return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}
