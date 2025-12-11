// src/markdown-repair.ts (最终健壮版 - 完美隔离块级内容)

export function repairMarkdown(text: string): string {
  const lines = text.split('\n');
  const repairedLines: string[] = [];

  let inCodeBlock = false;
  let inMathBlock = false;
  let inInlineCode = false;
  let inLink = false;
  let inSpoiler = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    const isHeader = /^#{1,6}\s/.test(line);

    // --- 1. 块级状态切换 ---
    
    if (trimmed.startsWith('```')) {
        if (!inMathBlock) inCodeBlock = !inCodeBlock;
    } else if (trimmed === '$$') {
        if (!inCodeBlock) inMathBlock = !inMathBlock;
    }

    // --- 2. 遇到 Header 或文件结束时，强制闭合块级元素 ---
    
    if (isHeader) {
      if (inCodeBlock) {
        repairedLines.push('```');
        inCodeBlock = false;
      }
      if (inMathBlock) {
        repairedLines.push('$$');
        inMathBlock = false;
      }
    }

    // --- 3. 核心修复逻辑 (仅在不在块级元素内部时执行) ---
    
    if (!inCodeBlock && !inMathBlock) {
        // 修复行内代码 `
        const backtickCount = (line.match(/`/g) || []).length;
        if (backtickCount % 2 !== 0) {
          inInlineCode = !inInlineCode;
        }

        // 修复 Spoiler !!! (!!! 数量必须是 3 的倍数)
        const spoilerCount = (line.match(/!!!/g) || []).length;
        if (spoilerCount % 2 !== 0) {
            inSpoiler = !inSpoiler;
        }

        // 修复链接 [text](link)
        const lastOpen = line.lastIndexOf('[');
        const lastClose = line.lastIndexOf(']');
        if (lastOpen > lastClose) {
          inLink = true;
        } else if (lastClose > lastOpen) {
          inLink = false;
        }
        
        // 🚨 修复行内元素：将修复结果应用到上一行，而不是当前行 (保持原始逻辑)
        if (repairedLines.length > 0) {
            let lastLine = repairedLines[repairedLines.length - 1];
            let modified = false;

            if (inInlineCode) {
              lastLine += '`';
              inInlineCode = false;
              modified = true;
            }

            if (inLink) {
              lastLine += ']';
              inLink = false;
              modified = true;
            }

            if (inSpoiler) {
                lastLine += '!!!';
                inSpoiler = false;
                modified = true;
            }

            if (modified) {
              repairedLines[repairedLines.length - 1] = lastLine;
            }
        }
    }
    
    // 4. 推入当前行
    repairedLines.push(line);
  }
  
  // --- 5. 尾部补充 ---
  let trailingContent = '';

  if (inCodeBlock) trailingContent += '\n```';
  if (inMathBlock) trailingContent += '\n$$';
  if (inInlineCode) trailingContent += '`';
  if (inLink) trailingContent += ']';
  if (inSpoiler) trailingContent += '!!!';

  return repairedLines.join('\n') + trailingContent;
}