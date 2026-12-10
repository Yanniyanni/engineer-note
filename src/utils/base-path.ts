/**
 * 给站内绝对路径加上 base 前缀（纯函数，不依赖 import.meta.env，可在 astro.config.ts 中使用）
 * - 只处理以单个 "/" 开头的路径；外链、"//cdn"、"#hash"、相对路径原样返回
 * - 已带 base 的路径不会重复添加
 */
export function prefixBase(path: string, base: string): string {
	if (!base || !path.startsWith("/") || path.startsWith("//")) return path;
	if (path === base || path.startsWith(`${base}/`)) return path;
	return `${base}${path}`;
}
