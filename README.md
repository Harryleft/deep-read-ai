# Deep Read AI

> 智能阅读辅助工具 - 融合多个 AI 的视角，深度理解文本内容

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green.svg)](https://chrome.google.com/webstore)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 📖 简介

Deep Read AI 是一个 Chrome 浏览器扩展，帮助你在阅读时收集多个 AI 的不同视角，融合成更深入的理解。

### 适用场景

- 📚 **深度阅读**：读书、读文章时获取 AI 的多角度分析
- 🎓 **学习辅助**：理解复杂概念，获取不同 AI 的解释
- 💡 **灵感激发**：对比多个 AI 的观点，产生新的思考
- 🔬 **研究分析**：综合多个 AI 的分析能力

## ✨ 核心功能

### 1. 智能内容提取 📋

一键提取 AI 平台的最新回复，自动填充到对应字段：

- **ChatGPT** → 分析 A
- **Gemini** → 分析 B
- **Claude** → 分析 C
- **聚善** (Juchats) → 待分析文本

### 2. 快捷键支持 ⌨️

- `Ctrl+Shift+S` (Windows/Linux)
- `Cmd+Shift+S` (Mac)

无需鼠标，快速打开侧边栏。

### 3. 智能提示词组合

使用可自定义的模板，将多个 AI 的分析组合成深度提示词：

```
待分析文本 + AI 分析 A + AI 分析 B + AI 分析 C
       ↓
   深度提示词
```

### 4. 快捷提示词库

内置 8 个常用提示词，一键复制使用：

- 梳理思考内容和闪光点
- 对比观点异同
- 综合分析结果
- 提取关键信息
- 形成最终结论
- 深入推理分析
- 创造性重组观点
- 转化为行动计划

## 🚀 快速开始

### 安装

1. 下载或克隆此仓库
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目根目录

### 使用流程

1. **访问 AI 平台**

   在 [ChatGPT](https://chatgpt.com)、[Gemini](https://gemini.google.com)、[Claude](https://claude.ai) 或 [聚善](https://www.juchats.com) 上与 AI 对话

2. **打开侧边栏**

   - 点击扩展图标，或
   - 按快捷键 `Ctrl+Shift+S`

3. **提取 AI 回复**

   点击"📋 提取"按钮，自动提取当前页面的 AI 回复

4. **组合提示词**

   - 输入待分析文本（可选）
   - 提取多个 AI 的分析
   - 点击"复制"按钮获取组合提示词

5. **获取深度理解**

   将组合后的提示词粘贴到任意 AI 平台，获取融合多视角的深度分析

## 🎯 使用示例

### 场景 1：阅读理解

```
1. 复制一段难懂的文本到"待分析文本"
2. 让 ChatGPT、Gemini、Claude 分别分析
3. 点击"提取"按钮收集所有分析
4. 点击"复制"获取组合提示词
5. 粘贴到任意 AI 获取综合理解
```

### 场景 2：对比研究

```
1. 将同一问题问多个 AI
2. 提取所有回复
3. 使用"对比观点异同"快捷提示词
4. 获取多维度对比分析
```

## ⚙️ 自定义配置

### 提示词模板

访问扩展选项页面，自定义提示词模板：

```
{{待分析文本}}  - 你要分析的原始文本
{{分析 A}}      - ChatGPT 的分析
{{分析 B}}      - Gemini 的分析
{{分析 C}}      - Claude 的分析
```

### 快捷提示词

在选项页面添加、编辑、删除自定义快捷提示词。

### 支持的主机

添加或移除支持的网站域名。

## 🛠️ 技术架构

- **零构建工具** - 纯 JavaScript，无需 npm/build
- **Manifest V3** - 最新的 Chrome 扩展标准
- **Shadow DOM** - 完全的样式隔离
- **传统 JavaScript** - ES5 语法，最大兼容性

## 📁 项目结构

```
deep-read-ai/
├── manifest.json          # 扩展配置
├── background.js          # Service Worker
├── content.js             # Content Script (侧边栏)
├── assets/icons/          # 图标资源
├── options/
│   ├── options.html       # 设置页面
│   └── options.js         # 设置逻辑
└── README.md              # 项目文档
```

## 🔧 开发

### 修改后重新加载

1. 在 `chrome://extensions/` 点击刷新按钮
2. 无需构建，修改立即生效

### 调试

- **Service Worker**: 点击 "Service Worker" 链接打开 DevTools
- **Content Script**: 在目标页面按 F12 打开 DevTools

## 📝 待办事项

- [ ] 支持更多 AI 平台
- [ ] 历史记录功能
- [ ] 导出/导入配置
- [ ] 深色模式
- [ ] 多语言支持

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

感谢所有为这个项目提供帮助的 AI 工具：
- [ChatGPT](https://chatgpt.com)
- [Gemini](https://gemini.google.com)
- [Claude](https://claude.ai)

---

**Made with ❤️ for deep readers**
