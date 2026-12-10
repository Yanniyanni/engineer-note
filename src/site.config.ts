import type { AstroExpressiveCodeOptions } from "astro-expressive-code";
import type { SiteConfig } from "@/types";

export const siteConfig: SiteConfig = {
	// 站点地址 site 与 base 统一在 astro.config.ts 顶部配置
	/*
		- Used to construct the meta title property found in src/components/BaseHead.astro L:11
		- The webmanifest name found in astro.config.ts L:42
		- The link value found in src/components/layout/Header.astro L:35
		- In the footer found in src/components/layout/Footer.astro L:12
	*/
	title: "engineer-note",
	// Used as both a meta property (src/components/BaseHead.astro L:31 + L:49) & the generated satori png (src/pages/og-image/[slug].png.ts)
	author: "Yanni Li",
	// Used as the default description meta property and webmanifest description
	description: "技术长文与知识备忘录：代码、踩坑与沉淀。",
	// HTML lang property, found in src/layouts/Base.astro L:18 & astro.config.ts L:48
	lang: "zh-CN",
	// Meta property, found in src/components/BaseHead.astro L:42
	ogLocale: "zh_CN",
	// 首页 Banner。TODO: 替换为你自己的介绍
	hero: {
		eyebrow: "Yanni Li",
		title: "保持好奇，记录一切。",
		subtitle: "代码、踩坑与沉淀——技术长文与知识备忘录。",
		image: "/images/hero.jpg", // 背景图放在 public/images/ 下；删掉这一行则使用深色纯色背景
		caption: "Above: city lights from orbit · Photo: NASA on Unsplash",
	},
	// Date.prototype.toLocaleDateString() parameters, found in src/utils/date.ts.
	date: {
		options: {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			// 固定按东八区显示日期，避免在 UTC 时区的 CI 上构建时日期错位一天
			timeZone: "Asia/Shanghai",
		},
	},
};

// Used to generate links in both the Header & Footer.
export const menuLinks: { path: string; title: string }[] = [
	{
		path: "/",
		title: "Home",
	},
	{
		path: "/posts/",
		title: "Posts",
	},
	{
		path: "/notes/",
		title: "Notes",
	},
	{
		path: "/tags/",
		title: "Tags",
	},
	{
		path: "/about/",
		title: "About",
	},
];

// https://expressive-code.com/reference/configuration/
export const expressiveCodeOptions: AstroExpressiveCodeOptions = {
	styleOverrides: {
		borderRadius: "2px",
		borderColor: "var(--color-border)",
		codeFontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
		codeFontSize: "0.875rem",
		codeLineHeight: "1.7142857rem",
		codePaddingInline: "1rem",
		frames: {
			frameBoxShadowCssValue: "none",
		},
		uiFontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
		uiFontSize: "0.8125rem",
		uiLineHeight: "inherit",
	},
	themeCssSelector(theme, { styleVariants }) {
		// If one dark and one light theme are available
		// generate theme CSS selectors compatible with cactus-theme dark mode switch
		if (styleVariants.length >= 2) {
			const baseTheme = styleVariants[0]?.theme;
			const altTheme = styleVariants.find((v) => v.theme.type !== baseTheme?.type)?.theme;
			if (theme === baseTheme || theme === altTheme) return `[data-theme='${theme.type}']`;
		}
		// return default selector
		return `[data-theme="${theme.name}"]`;
	},
	// 一深一浅，均为高对比度主题 => https://expressive-code.com/guides/themes/#available-themes
	themes: ["github-dark-high-contrast", "github-light-high-contrast"],
	useThemedScrollbars: false,
};
