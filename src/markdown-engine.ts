// markdown-engine.ts (最终修复版 - 解决公式渲染失败问题)
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify'; 

import { remarkSpoiler } from './remark-spoiler';

import 'katex/dist/katex.min.css';

/**
 * 核心解析函数
 * 输入 Markdown 字符串，输出 HTML 字符串
 */
export async function parseMarkdown(text: string) {
  try {
    const processor = (unified() as any)
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkSpoiler) 
      .use(remarkRehype)
      // 3. HAST 处理：rehypeKatex 容易抛出错误，但通常不应中断整个流程
      // 我们可以让它继续执行，或使用更健壮的配置（如果可用）
      .use(rehypeKatex) 
      .use(rehypeStringify); 

    // 执行转换，并捕获内部错误
    const file = await processor.process(text);
    
    // 返回 HTML 字符串
    return String(file);

  } catch (error) {
    // 只有当整个 unified 管道完全中断时才返回错误信息
    console.error("Markdown 解析/公式渲染发生致命错误:", error);
    // 返回一个可读的错误信息，而不是中断渲染
    return `<pre style="color:red; white-space: pre-wrap;">解析/渲染失败：${String(error)}</pre>`;
  }
}