# 前端 Markdown 流式渲染器

该项目实现了一个高性能的前端 Markdown 渲染器，专为大语言模型（LLM）的 **流式输出（Streaming Output）** 场景设计。我们使用 `unified` (remark/rehype) 生态系统，实现了流畅的逐字打字机效果、复杂的数学公式渲染，以及关键的语法自动修复功能。

## 核心特性与亮点

| 特性分类 | 描述 | 状态 |
| :--- | :--- | :--- |
| **流式渲染** | 实现了基于 `setTimeout` 的**匀速逐字输出**效果，保证了内容在接收到数据块时的平滑过渡。 | ✅ 已完成 |
| **数学公式** | 集成 KaTeX 引擎，支持行内 `$formula$` 和块级 `$$formula$$` 的渲染。 | ✅ 已完成|
| **GFM 支持** | 支持 GitHub Flavored Markdown，包括表格、任务列表、脚注等常用语法。 | ✅ 已完成 |
| **语法修复** | **自动修复**流式输出末尾未闭合的块级元素，如：代码块 (\`\`\`) 和公式块 ($$)。 | ✅ 已完成 |

## 技术栈

* **前端框架**：React + TypeScript
* **构建工具**：Vite
* **Markdown 核心**：`unified` 生态 (remark, rehype)
* **主要插件**：`remark-gfm`, `remark-math`, `rehype-katex`

## 项目结构与运行

```bash
.
├── src/
│   ├── App.tsx             # 应用入口，包含流式控制和渲染逻辑
│   ├── useSmoothStream.ts  # 流式 Hook (控制逐字输出速度)
│   ├── markdown-engine.ts  # unified 核心解析管道 (Markdown -> HTML)
│   ├── markdown-repair.ts  # 语法修复逻辑 (处理未闭合的块级元素)
│   └── ...                 # 其他样式和插件文件
├── package.json
└── README.md
```

## 运行指南 (启动项目)

本项目使用 **Vite** 进行开发构建。请按照以下步骤启动你的本地开发服务器：

### 1. 克隆仓库：
```bash
git clone https://github.com/CharlotteThornhill/markdown-stream-renderer.git
cd markdown-stream-renderer
```

### 2. 安装依赖：
```bash
npm install
# 或 yarn install
```

### 3. 启动开发服务器：
```bash
npm run dev
```
