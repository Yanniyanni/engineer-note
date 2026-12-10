import { prefixBase } from "./base-path";

/** 站点 base（astro.config.ts 中的 base），去掉末尾斜杠，如 "/engineer-note"；base 为 "/" 时为空字符串 */
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

/** 给站内绝对路径加上 base 前缀：withBase("/posts/") -> "/engineer-note/posts/" */
export function withBase(path: string): string {
	return prefixBase(path, BASE_PATH);
}
