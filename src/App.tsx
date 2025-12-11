// App.tsx
import { useState, useEffect, useCallback } from 'react';
import { parseMarkdown } from './markdown-engine';
import { useSmoothStream } from './useSmoothStream';
import type { SpeedConfig } from './useSmoothStream';
import { repairMarkdown } from './markdown-repair';

// ⚠️ 注意：所有复杂 Hook 和优化逻辑已移除。

// 样式引入
import './style/playground.css';
import './style/markdown-styles.css';
import 'katex/dist/katex.min.css';

const INITIAL_MARKDOWN = `# 前端 Markdown 渲染器测试样张

这是一个用于测试渲染器功能的综合示例。

## GFM 语法

### 任务列表
- [x] 支持流式渲染 
- [x] 支持 GFM 语法
- [x] 支持公式

### 表格 (GFM)
| 功能点 | 优先级 | 负责人 |
| :--- | :---: | ---: |
| 流式渲染 | P0 | Qian YongJia |
| 公式渲染 | P1 | Qian YongJia |
| 扩展语法 | P1 | Qian YongJia |

### 脚注 (GFM)
这是一个包含脚注的句子[^1]。
[^1]: 这是脚注的具体内容。

---
### 1. 块级元素修复测试

\`\`\`javascript
$ echo "Code block is left open" 

### 2. 表格修复测试 (Table)

| 姓名 | 年龄 |
| :--- | ---: |
| Alice | 25 |
| Bob | 30 
### 3. 行内元素修复测试 (行内代码、链接、Spoiler)

这是一个未闭合的行内代码 \`let x = 100;

---
## 公式渲染测试 (KaTeX 稳定性)

### 经典力学公式 (双重转义验证)
$$
E_k = \\frac{1}{2}mv^2
$$

### 积分公式 (复杂宏测试)
$$
I = \sum_{n=1}^{\infty} a_n x^n 
$$

### 矩阵公式 (括号和换行)
$$
M = 
\\begin{pmatrix} 
a & b \\\\
c & d 
\\end{pmatrix}
$$

### 围栏代码块 (GFM)
\`\`\`javascript
// 这是一个完整闭合的代码块
function calculateEnergy(m, v) {
  return 0.5 * m * v * v;
}
\`\`\`
`;


const CHUNKS = [
  `# 前端 Markdown 渲染器测试样张

这是一个用于测试渲染器功能的综合示例。

## GFM 语法

### 任务列表
- [x] 支持流式渲染 
- [x] 支持 GFM 语法
- [x] 支持公式

### 表格 (GFM)
| 功能点 | 优先级 | 负责人 |
| :--- | :---: | ---: |
`,
  `| 流式渲染 | P0 | Qian YongJia |
| 公式渲染 | P1 | Qian YongJia |
| 扩展语法 | P1 | Qian YongJia |

### 脚注 (GFM)
这是一个包含脚注的句子[^1].
[^1]: 这是脚注的具体内容。

---
### 1. 块级元素修复测试

`,
  `\`\`\`javascript
$ echo "Code block is left open" 
`,
  `### 2. 表格修复测试 (Table)

| 姓名 | 年龄 |
| :--- | ---: |
| Alice | 25 |
| Bob | 30 
### 3. 行内元素修复测试 (行内代码、链接、Spoiler)

这是一个未闭合的行内代码 \`let x = 100;
`,
  `---
## 公式渲染测试 (KaTeX 稳定性)

### 经典力学公式 (双重转义验证)
$$
E_k = \\\\frac{1}{2}mv^2
$$

### 积分公式 (复杂宏测试)
$$
I = \sum_{n=1}^{\infty} a_n x^n 
`,
  `$$

### 矩阵公式 (括号和换行)
$$
M = 
\\\\begin{pmatrix} 
a & b \\\\
c & d 
\\end{pmatrix}
$$
`,
  `### 围栏代码块 (GFM)
\`\`\`javascript
// 这是一个完整闭合的代码块
function calculateEnergy(m, v) {
  return 0.5 * m * v * v;
}
\`\`\`
`,
];


function App() {
  const [inputContent, setInputContent] = useState(INITIAL_MARKDOWN);
  const [isStreaming, setIsStreaming] = useState(false);
  const [enableRepair, setEnableRepair] = useState(true);
  const [streamChunkIndex, setStreamChunkIndex] = useState(0);
  const [isStreamFinished, setIsStreamFinished] = useState(false);
  const [rawStreamText, setRawStreamText] = useState('');

  // 速度配置 State (使用 ms/字)
  const [speedConfig, setSpeedConfig] = useState<SpeedConfig>({
    CHARS_PER_MS: 10, // 基础速度：40ms/字 (ms/字)
    MAX_CHARS_PER_FRAME: 1,
  });

  const [html, setHtml] = useState('');

  // 接收 Hook 的平滑输出 (匀速)
  const streamedContent = useSmoothStream(
    rawStreamText,
    isStreamFinished,
    speedConfig,
    isStreaming
  );

  // 决定最终要解析的 Markdown 文本
  const rawText = isStreaming ? streamedContent : inputContent;
  const finalMarkdown = enableRepair ? repairMarkdown(rawText) : rawText;


  // 【核心修改：原始的同步解析逻辑，无 Debounce】
  useEffect(() => {
    // 每次 finalMarkdown (流式输出) 变化，都会触发一次昂贵的解析操作
    if (finalMarkdown) {
      parseMarkdown(finalMarkdown).then(setHtml);
    } else {
      setHtml('');
    }
  }, [finalMarkdown]); // 依赖于最终的 Markdown 文本


  // 【核心逻辑】模拟 Chunk 接收过程 (保持不变)
  useEffect(() => {
    let interval: number;

    if (isStreaming) {
      interval = setInterval(() => {
        if (streamChunkIndex < CHUNKS.length) {
          setRawStreamText((prev) => prev + CHUNKS[streamChunkIndex]);
          setStreamChunkIndex((prev) => prev + 1);
        } else {
          clearInterval(interval);
          setIsStreamFinished(true);
          setTimeout(() => setIsStreaming(false), 100);
        }
      }, 1500); // 每 1.5 秒接收一个 Chunk

      return () => clearInterval(interval);
    }
  }, [isStreaming, streamChunkIndex]);


  const toggleStreaming = useCallback(() => {
    if (isStreaming) {
      setIsStreaming(false);
      setIsStreamFinished(false);
      setRawStreamText(CHUNKS.join(''));
    } else {
      setIsStreaming(true);
      setIsStreamFinished(false);
      setRawStreamText('');
      setStreamChunkIndex(0);
    }
  }, [isStreaming]);

  // 处理速度输入框变化 (保持不变)
  const handleSpeedChange = (key: keyof SpeedConfig, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setSpeedConfig(prev => ({ ...prev, [key]: numValue }));
    }
    if (isStreaming) {
      toggleStreaming();
    }
  };


  return (
    <div className="playground-container">

      {/* 左侧：编辑区 */}
      <div className="editor-area">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
          paddingBottom: '10px',
          borderBottom: '1px solid #eee'
        }}>
          <span className="area-title" style={{ margin: 0, fontSize: '18px' }}>Markdown Input</span>

          {/* 工具栏 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>

            {/* 速度控制 UI */}
            <div style={{ display: 'flex', gap: '10px', fontSize: '14px', alignItems: 'center' }}>
              {/* UI for CHARS_PER_MS */}
              <label>
                基础速度 (ms/字):
                <input
                  type="number" step="1"
                  value={speedConfig.CHARS_PER_MS.toString()}
                  onChange={(e) => handleSpeedChange('CHARS_PER_MS', e.target.value)}
                  style={{ width: '55px', marginLeft: '5px', padding: '3px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </label>
              {/* UI for MAX_CHARS_PER_FRAME - 仅保留签名 */}
              <label>
                最大每帧字数:
                <input
                  type="number" step="1"
                  value={speedConfig.MAX_CHARS_PER_FRAME.toString()}
                  onChange={(e) => handleSpeedChange('MAX_CHARS_PER_FRAME', e.target.value)}
                  style={{ width: '40px', marginLeft: '5px', padding: '3px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </label>
            </div>

            {/* 修复开关 */}
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '14px', cursor: 'pointer', userSelect: 'none' }}>
              <input type="checkbox" checked={enableRepair} onChange={(e) => setEnableRepair(e.target.checked)} style={{ marginRight: '6px' }} />
              自动修复语法
            </label>

            {/* 流式模拟按钮 */}
            <button
              onClick={toggleStreaming}
              style={{
                fontSize: '14px',
                padding: '6px 12px',
                cursor: 'pointer',
                backgroundColor: isStreaming ? '#cf222e' : '#2da44e',
                color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold'
              }}
            >
              {isStreaming ? '⏹ 停止流式演示' : '▶️ 模拟流式输出'}
            </button>
          </div>
        </div>

        <textarea
          value={inputContent}
          onChange={(e) => {
            setInputContent(e.target.value);
            if (isStreaming) toggleStreaming();
          }}
          spellCheck={false}
          placeholder="在这里输入 Markdown..."
        />
      </div>

      {/* 右侧：预览区 */}
      <div className="preview-area">
        <div className="area-title" style={{ fontSize: '18px', marginBottom: '26px' }}>Preview</div>

        {/* 渲染容器 */}
        <div
          className="preview-content markdown-body"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

export default App;