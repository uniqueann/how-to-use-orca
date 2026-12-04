import { defineI18n } from 'fumadocs-core/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'zh',
  languages: ['zh', 'en'],
  parser: 'dot',
});

export type Locale = (typeof i18n.languages)[number];

export const i18nUI = defineI18nUI(i18n, {
  zh: {
    displayName: '简体中文',
    'Search(search trigger)': '搜索教程与命令...',
    'Search(search dialog)': '搜索教程与命令...',
    'No results found(search dialog)': '未找到相关内容',
    'Search failed(search dialog)': '搜索失败',
    'Search failed, showing results for {query}(search dialog)':
      '搜索失败，正在显示“{query}”的结果',
    'Open Search(search trigger)(aria-label)': '打开搜索',
    'Close Search(search dialog)(aria-label)': '关闭搜索',
    'On this page(table of contents)': '本页目录',
    'No Headings(table of contents)': '暂无目录',
    'Table of Contents(inline table of contents)': '本页目录',
    'Last updated on(page footer)': '最后更新于',
    'Choose a language(language switcher)': '切换语言',
    'Next Page(pagination)': '下一篇',
    'Previous Page(pagination)': '上一篇',
    'Toggle Theme(theme switcher)(aria-label)': '切换主题',
    'Light(theme switcher)(aria-label)': '浅色模式',
    'Dark(theme switcher)(aria-label)': '深色模式',
    'System(theme switcher)(aria-label)': '跟随系统',
    'Edit on GitHub(edit page)': '在 GitHub 上编辑本页',
    'Open Sidebar(sidebar)(aria-label)': '打开侧边栏',
    'Close Sidebar(sidebar)(aria-label)': '关闭侧边栏',
    'Close Sidebar(aria-label)': '关闭侧边栏',
    'Collapse Sidebar(sidebar)(aria-label)': '收起侧边栏',
    'Hide Sidebar(sidebar)': '隐藏侧边栏',
    'Show Sidebar(sidebar)': '显示侧边栏',
    'Copy Markdown(page actions)': '复制 Markdown',
    'Copied Markdown(page actions)': '已复制 Markdown',
    'Copy Text(code block)(aria-label)': '复制代码',
    'Copied Text(code block)(aria-label)': '已复制代码',
    'Copy Anchor Link(heading anchor)(aria-label)': '复制标题链接',
    'Copied Anchor Link(heading anchor)(aria-label)': '已复制标题链接',
    'Skip to Content(skip link)': '跳转到正文',
    'Back to Home(404 not found page)': '返回首页',
    'Page Not Found(404 not found page)': '页面未找到',
    'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.(404 not found page)':
      '你要访问的页面可能已被移除、更名或暂时不可用。',
    'Toggle Menu(home layout header)(aria-label)': '切换菜单',
    'Layout Tab(layout tab trigger)': '文档分区',
  },
  en: {
    displayName: 'English',
    'Search(search trigger)': 'Search guides & commands...',
    'Search(search dialog)': 'Search guides & commands...',
  },
});

export const { provider } = i18nUI;
