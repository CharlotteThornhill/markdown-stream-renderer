// src/useSmoothStream.ts (最简匀速版本 - 无 Debounce 优化)
import { useState, useEffect, useRef } from 'react';

// 定义配置接口并导出，供 App.tsx 使用
export interface SpeedConfig {
  // CHARS_PER_MS 在匀速模式下，我们将其视为 TIME_PER_CHAR (毫秒数/字)
  CHARS_PER_MS: number;         
  MAX_CHARS_PER_FRAME: number;  // 不重要，但保留签名
}

const DEFAULT_TIME_PER_CHAR = 10; // 默认 40ms 输出一个字符

/**
 * 匀速流式输出 Hook (线性打字机效果)
 * @param targetText 目标完整文本
 * @param isStreamFinished 尾包到达信号
 * @param config 速度配置对象 
 * @param isStreaming 当前是否处于流式模式
 */
export function useSmoothStream(
  targetText: string,
  isStreamFinished: boolean,
  config: SpeedConfig,
  isStreaming: boolean
) {
  // 我们将 config.CHARS_PER_MS 视为 TIME_PER_CHAR (ms)
  const intervalMs = config.CHARS_PER_MS > 0 ? Math.round(config.CHARS_PER_MS) : DEFAULT_TIME_PER_CHAR;

  const [displayedText, setDisplayedText] = useState('');
  const indexRef = useRef(0); 

  useEffect(() => {
    let timeoutId: number;
    
    // 1. 【重置逻辑】
    if (!targetText || (!isStreaming && indexRef.current === 0)) {
      setDisplayedText('');
      indexRef.current = 0;
      return () => clearTimeout(timeoutId);
    }

    const typeNextChar = () => {
      // 尾包逻辑：如果已结束，瞬间全显
      if (isStreamFinished) {
        setDisplayedText(targetText);
        indexRef.current = targetText.length;
        return;
      }
      
      // 匀速逻辑：输出下一个字符
      const nextIndex = indexRef.current + 1;
      setDisplayedText(targetText.slice(0, nextIndex));
      indexRef.current = nextIndex;

      // 如果还有字符未显示，设置下一个定时器
      if (nextIndex < targetText.length) {
        timeoutId = setTimeout(typeNextChar, intervalMs);
      }
    };

    // 只有在有内容且未显示完时才启动定时器
    if (indexRef.current < targetText.length) {
      timeoutId = setTimeout(typeNextChar, intervalMs);
    }
    
    // 清理函数
    return () => clearTimeout(timeoutId);
    
  }, [targetText, isStreamFinished, intervalMs, isStreaming]);

  return displayedText;
}