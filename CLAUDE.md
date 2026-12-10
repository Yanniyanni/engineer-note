# CLAUDE.md

个人技术博客与知识备忘录。基于 Astro + Cactus 主题，极简纯文本风格，静态部署到 GitHub Pages。

Astro 通用开发说明见 @AGENTS.md。

## 常用命令（包管理器：pnpm）

- `pnpm dev`：本地开发（开发模式下 Pagefind 搜索不可用）
- `pnpm build`：构建到 `dist/`，并自动生成 Pagefind 搜索索引
- `pnpm preview`：预览构建产物（可测试搜索）
- `pnpm check`：类型检查 + Biome 检查
- 本地改了样式或配置后页面显示异常（如代码高亮丢失）：先删除 `node_modules/.astro` 构建缓存再构建

## 1. 双轨归档原则

| 内容 | 目录 | 文件名 |
| --- | --- | --- |
| 完整教程、架构解析、专题长文，以及需要 30 分钟以上组织排版的内容 | `content/posts/` | 英文短横线命名，如 `build-chrome-extension.md` |
| 碎片备忘、排查记录、一句话冷知识、临时命令、突发奇想 | `content/notes/` | `YYYY-MM-DD-简短英文关键词.md`，如 `2026-12-10-google-account-region.md` |

判断不准时的倾向：
- 读者能照着它从零做完一件事，或者它需要分章节讲清楚：放 `post`
- 几段话加一两个代码块就说完：放 `note`
- 一条 note 后来扩写成体系化内容时，新建一篇 post，并在原 note 末尾链接过去

## 2. Frontmatter 规范

字段以 `src/content.config.ts` 为准，写错格式会导致构建失败。

### post（`content/posts/*.md`）

```yaml
---
title: "标题，不超过 60 个字符"        # 必填
description: "一句话摘要"             # 必填
publishDate: "2026-12-10"             # 必填，YYYY-MM-DD
tags: ["frontend", "extension", "guide"]
# updatedDate: "2026-12-11"           # 可选：有实质更新时填写
# draft: true                         # 可选：草稿，生产构建不发布
# pinned: true                        # 可选：置顶
# coverImage:                         # 可选：封面图，列表卡片左侧与文章顶部展示
#   src: "./cover.png"
#   alt: "封面图描述"
---
```

- `description` 会在列表卡片里显示两行，超出部分显示省略号，所以写成 1~2 句话的摘要
- 带封面图的文章改用文件夹形式：`content/posts/<slug>/index.md` + `content/posts/<slug>/cover.png`（建议 16:9）。不带封面图时，卡片会用按文章生成的渐变色和主标签作为占位图

### note（`content/notes/*.md`）

```yaml
---
title: "标题，不超过 60 个字符"        # 必填
publishDate: "2026-12-10 10:30"       # 必填，可只写 "2026-12-10"
tags: ["devops", "til"]
# description: "一句话摘要"           # 可选
---
```

note 的 `publishDate` 格式为 `"YYYY-MM-DD hh:mm"` 或 `"YYYY-MM-DD"`（要加引号，不写时区，统一按东八区解析）。时分只用于同一天多条 note 的排序，页面上只显示日期。记录 note 时默认带上当前时分。

正文通用规则：
- 正文从 `##` 开始，不要再写 `#` 一级标题（页面标题由 `title` 生成）
- 代码块必须标注语言，需要时加文件名，如 ` ```ts title="background.ts" `
- 提示框可以用 `:::note`、`:::tip`、`:::important`、`:::caution`、`:::warning`

## 3. 正交标签体系

- 全部小写英文；每篇 2~3 个
- 通常是 1 个「技术领域」+ 1 个「内容形态」，必要时再加 1 个「工具/生态」
- 优先复用已有标签，不要造近义词（例如已有 `vscode` 就不要再写 `vs-code`）

| 维度 | 标签 |
| --- | --- |
| 技术领域 | `frontend`、`backend`、`go`（后端统一用 `backend` + `go` 组合）、`ai`、`extension`（插件开发）、`devops` |
| 内容形态 | `guide`（完整教程）、`til`（今日所学）、`troubleshooting`（踩坑排错）、`idea`（突发奇想）、`moc`（专题索引页） |
| 工具/生态 | 按需补充，如 `chrome`、`vscode`、`google`、`react`、`docker` |

示例：
- Chrome 插件开发教程：`["extension", "chrome", "guide"]`
- Go 服务报错排查：`["backend", "go", "troubleshooting"]`
- Google 账号锁区原因：`["google", "til"]`

标签的补充说明可以写在 `content/tags/<tag>.md` 里，会显示在对应标签页顶部。标签页是否同时统计 note，由 `src/data/post.ts` 中的 `TAGS_INCLUDE_NOTES` 控制。

## 4. 日常协作指令

当我发来一段零散想法、代码片段或排错过程，让你「记录一下」时：

1. **判断归档**：按第 1 节判断放 `post` 还是 `note`，并用一句话说明理由
2. **生成文件**：按第 2 节创建 Markdown 文件，文件名、Frontmatter 都要符合规范
   - 日期默认用当天
   - 内容是英文为主就用英文，否则默认中文
3. **匹配标签**：按第 3 节选 2~3 个标签。新建一个之前没用过的标签时，要明确告诉我
4. **整理但不编造**：可以补结构、标题、代码语言标注、必要的上下文说明；不要编造我没提供的事实、版本号、命令输出或结论。不确定的地方用 `TODO:` 标出
5. **不改动其他文件**：只新增这一篇内容，除非我要求，不要顺手修改站点代码或其他文章
6. **事后校验**：写完后运行 `pnpm build`，确认构建通过
