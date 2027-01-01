'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronUp, Copy, LoaderCircle, MessageCircle, Send, Sparkles, TriangleAlert } from 'lucide-react';
import { useApiKey } from './ApiKeyProvider';
import { continueTarotChat, ChatMessage, createUserPrompt } from '@/lib/gemini';
import { Button } from './ui/Button';
import { cn } from '@/lib/cn';

interface AIInterpretationProps {
  interpretation: string;
  loading: boolean;
  error?: string;
  onRetry?: () => void;
  spreadInfo?: string;
  userPrompt?: string;
}

export default function AIInterpretation({
  interpretation,
  loading,
  error,
  onRetry,
  spreadInfo,
  userPrompt,
}: AIInterpretationProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { apiKey, preferredModel, firebaseAiAvailable } = useApiKey();
  const aiReady = Boolean(apiKey) || firebaseAiAvailable;
  const [followUps, setFollowUps] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [showChat, setShowChat] = useState(true);

  const SUGGESTION_CHIPS = [
    'Em đang độc thân và muốn tìm hiểu về tình yêu',
    'Em đang lo lắng về công việc hiện tại',
    'Dạo này em cảm thấy khá mệt mỏi và chán nản…',
    'Em đang phân vân giữa hai lựa chọn quan trọng',
    'Mèo Vàng phân tích sâu hơn giúp em nhé!',
    'Em muốn biết mình nên làm gì tiếp theo',
  ];

  // Reset chat history when a new interpretation arrives
  useEffect(() => {
    setCopySuccess(false);
    setFollowUps([]);
    setInputValue('');
    setChatLoading(false);
    setChatError('');
    setShowChat(true);
  }, [interpretation]);

  // Scroll to bottom of chat when messages arrive
  useEffect(() => {
    if (followUps.length === 0) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [followUps, chatLoading]);

  const handleCopy = () => {
    if (!interpretation) return;
    const formattedText = [
      '━━━━━━━━━━━━━━━━━━━━',
      'TAROT MÈO VÀNG — LUẬN GIẢI',
      '━━━━━━━━━━━━━━━━━━━━',
      spreadInfo ? `Trải bài: ${spreadInfo}` : '',
      `Ngày: ${new Date().toLocaleDateString('vi-VN')}`,
      '',
      interpretation,
      '━━━━━━━━━━━━━━━━━━━━',
    ]
      .filter((line, idx) => line !== '' || idx === 5 || idx === 6)
      .join('\n');

    navigator.clipboard
      .writeText(formattedText)
      .then(() => {
        setCopySuccess(true);
        window.setTimeout(() => setCopySuccess(false), 2000);
      })
      .catch(() => {
        // Clipboard unavailable — silently ignore
      });
  };

  const handleSendChatMessage = async (messageText: string) => {
    if (!messageText.trim() || chatLoading || !aiReady) return;

    if (!showChat) setShowChat(true);
    setChatError('');
    setChatLoading(true);

    const history: ChatMessage[] = [];
    if (userPrompt) {
      history.push({ role: 'user', content: userPrompt });
      history.push({ role: 'model', content: interpretation });
    } else {
      history.push({ role: 'user', content: 'Xin chào Mèo Vàng, hãy luận giải trải bài này cho tôi.' });
      history.push({ role: 'model', content: interpretation });
    }
    history.push(...followUps);

    setFollowUps((prev) => [...prev, { role: 'user', content: messageText }]);

    try {
      const response = await continueTarotChat(apiKey, history, messageText, preferredModel);
      setFollowUps((prev) => [...prev, { role: 'model', content: response.reply }]);
    } catch (err: any) {
      console.error(err);
      setChatError(err.message || 'Lỗi kết nối vũ trụ khi trò chuyện. Xin thử lại!');
    } finally {
      setChatLoading(false);
    }
  };

  // ── Inline markdown ──
  const renderInlineMarkdown = (text: string, keyPrefix: string = '') => {
    const inlineRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
    const parts: (string | React.ReactElement)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = inlineRegex.exec(text)) !== null) {
      if (match.index > lastIndex) parts.push(text.substring(lastIndex, match.index));

      if (match[2]) {
        parts.push(
          <strong key={`${keyPrefix}-b-${match.index}`} className="font-semibold text-ink">
            {match[2]}
          </strong>,
        );
      } else if (match[3]) {
        parts.push(
          <em key={`${keyPrefix}-i-${match.index}`} className="italic text-ink-secondary">
            {match[3]}
          </em>,
        );
      } else if (match[4]) {
        parts.push(
          <code
            key={`${keyPrefix}-c-${match.index}`}
            className="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[0.9em] text-gold"
          >
            {match[4]}
          </code>,
        );
      }
      lastIndex = inlineRegex.lastIndex;
    }

    if (lastIndex < text.length) parts.push(text.substring(lastIndex));
    return parts.length > 0 ? parts : [text];
  };

  const tryParseTable = (
    lines: string[],
    startIdx: number,
  ): { element: React.ReactElement; consumed: number } | null => {
    if (startIdx + 2 >= lines.length) return null;
    const headerLine = lines[startIdx].trim();
    const separatorLine = lines[startIdx + 1].trim();
    if (!headerLine.includes('|') || !separatorLine.match(/^\|?[\s\-:|]+\|/)) return null;

    const parseRow = (line: string) =>
      line
        .split('|')
        .map((cell) => cell.trim())
        .filter((cell, idx, arr) => {
          if (idx === 0 && cell === '') return false;
          if (idx === arr.length - 1 && cell === '') return false;
          return true;
        });

    const headers = parseRow(headerLine);
    if (headers.length === 0) return null;

    const sepCells = parseRow(separatorLine);
    const alignments = sepCells.map((cell) => {
      if (cell.startsWith(':') && cell.endsWith(':')) return 'center' as const;
      if (cell.endsWith(':')) return 'right' as const;
      return 'left' as const;
    });

    const bodyRows: string[][] = [];
    let rowIdx = startIdx + 2;
    while (rowIdx < lines.length && lines[rowIdx].trim().includes('|') && lines[rowIdx].trim() !== '') {
      bodyRows.push(parseRow(lines[rowIdx].trim()));
      rowIdx++;
    }
    if (bodyRows.length === 0) return null;

    const element = (
      <div key={`table-${startIdx}`} className="my-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full border-collapse font-sans text-sm">
          <thead>
            <tr className="border-b border-line bg-gold-soft/60">
              {headers.map((header, hIdx) => (
                <th
                  key={hIdx}
                  className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gold"
                  style={{ textAlign: alignments[hIdx] || 'left' }}
                >
                  {renderInlineMarkdown(header, `th-${startIdx}-${hIdx}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-line/70 last:border-0">
                {headers.map((_, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-4 py-2.5 align-top text-ink-secondary"
                    style={{ textAlign: alignments[cIdx] || 'left' }}
                  >
                    {renderInlineMarkdown(row[cIdx] || '', `td-${startIdx}-${rIdx}-${cIdx}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

    return { element, consumed: rowIdx - startIdx };
  };

  const renderParsedMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    const elements: React.ReactElement[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.match(/^(-{3,}|\*{3,}|_{3,})$/)) {
        elements.push(<hr key={`hr-${i}`} className="my-5 border-0 h-px bg-line" />);
        i++;
        continue;
      }

      const tableResult = tryParseTable(lines, i);
      if (tableResult) {
        elements.push(tableResult.element);
        i += tableResult.consumed;
        continue;
      }

      if (trimmed.startsWith('###')) {
        const cleanTitle = trimmed.replace(/^###\s*/, '');
        elements.push(
          <h3 key={`h3-${i}`} className="mt-6 mb-2 font-display text-xl font-bold text-ink">
            {renderInlineMarkdown(cleanTitle, `h3-${i}`)}
          </h3>,
        );
        i++;
        continue;
      }

      if (
        trimmed.startsWith('**') &&
        trimmed.endsWith('**') &&
        trimmed.length < 80 &&
        !trimmed.slice(2, -2).includes('**')
      ) {
        const cleanTitle = trimmed.slice(2, -2);
        elements.push(
          <h4 key={`bt-${i}`} className="mt-5 mb-1.5 font-display text-lg font-bold text-gold">
            {cleanTitle}
          </h4>,
        );
        i++;
        continue;
      }

      if (trimmed.match(/^[-*]\s+/)) {
        const listItems: { content: string; indent: number }[] = [];
        while (i < lines.length && lines[i].trim().match(/^[-*]\s+/)) {
          const indent = lines[i].search(/\S/);
          const content = lines[i].trim().replace(/^[-*]\s+/, '');
          listItems.push({ content, indent });
          i++;
        }
        elements.push(
          <ul key={`ul-${i}`} className="my-3 space-y-2 pl-1">
            {listItems.map((item, lIdx) => (
              <li
                key={lIdx}
                className="flex items-start gap-2.5 font-lora text-[16px] leading-relaxed text-ink"
                style={{ paddingLeft: `${Math.min(item.indent, 4) * 8}px` }}
              >
                <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold/70" aria-hidden="true" />
                <span>{renderInlineMarkdown(item.content, `li-${i}-${lIdx}`)}</span>
              </li>
            ))}
          </ul>,
        );
        continue;
      }

      if (trimmed.match(/^\d+\.\s+/)) {
        const listItems: string[] = [];
        while (i < lines.length && lines[i].trim().match(/^\d+\.\s+/)) {
          listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i++;
        }
        elements.push(
          <ol key={`ol-${i}`} className="my-3 space-y-2 pl-1">
            {listItems.map((item, lIdx) => (
              <li key={lIdx} className="flex items-start gap-2.5 font-lora text-[16px] leading-relaxed text-ink">
                <span className="mt-0.5 w-5 shrink-0 text-right font-sans text-sm font-semibold text-gold">
                  {lIdx + 1}.
                </span>
                <span>{renderInlineMarkdown(item, `ol-${i}-${lIdx}`)}</span>
              </li>
            ))}
          </ol>,
        );
        continue;
      }

      if (trimmed === '') {
        i++;
        continue;
      }

      elements.push(
        <p key={`p-${i}`} className="mb-3 font-lora text-[16px] leading-[1.75] text-ink">
          {renderInlineMarkdown(trimmed, `p-${i}`)}
        </p>,
      );
      i++;
    }

    return elements;
  };

  return (
    <div ref={containerRef} className="flex w-full flex-col gap-4">
      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-surface py-10 text-center" role="status" aria-live="polite">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold">
            <LoaderCircle className="h-6 w-6 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-ink">Mèo Vàng đang luận giải…</p>
            <p className="mt-1 text-sm text-ink-secondary">Đọc lại câu hỏi và lắng nghe những lá bài một chút nhé.</p>
          </div>
          <div className="w-full max-w-md space-y-2 px-6" aria-hidden="true">
            <div className="h-3 animate-pulse rounded-full bg-bg-sunken" />
            <div className="h-3 w-5/6 animate-pulse rounded-full bg-bg-sunken" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-bg-sunken" />
          </div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-5 py-7 text-center" role="alert">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-danger/10 text-danger">
            <TriangleAlert className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <p className="font-sans text-sm font-semibold text-danger">Chưa thể kết nối để luận giải</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{error}</p>
          </div>
          {onRetry && (
            <Button variant="danger" size="sm" onClick={onRetry}>
              Thử lại
            </Button>
          )}
        </div>
      )}

      {/* Result */}
      {!loading && !error && interpretation && (
        <div className="flex flex-col gap-5 animate-[fadeIn_0.25s_ease-out]" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <span className="inline-flex flex-wrap items-center gap-2 font-sans text-sm font-semibold text-gold">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Lời luận giải từ Mèo Vàng
              </span>
              {!apiKey && firebaseAiAvailable && (
                <span className="rounded-full border border-gold/25 bg-gold-soft px-2 py-0.5 text-xs font-medium text-gold">
                  AI miễn phí
                </span>
              )}
            </span>
            <Button variant="secondary" size="sm" onClick={handleCopy} aria-label="Sao chép kết quả luận giải">
              {copySuccess ? (
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              {copySuccess ? 'Đã sao chép' : 'Sao chép'}
            </Button>
          </div>

          <div className="font-lora text-[16px] leading-[1.75] text-ink">
            {renderParsedMarkdown(interpretation)}
          </div>

          <p className="border-t border-line pt-4 text-right font-lora text-sm italic text-ink-secondary">
            Chúc bạn vạn dặm bình yên — thương mến từ Mèo Vàng.
          </p>

          {/* Chat toggle when collapsed */}
          {aiReady && !showChat && (
            <div className="flex justify-center">
              <Button variant="secondary" size="md" onClick={() => setShowChat(true)}>
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Trò chuyện tiếp với Mèo Vàng
              </Button>
            </div>
          )}

          {/* Follow-up chat */}
          {aiReady && showChat && (
            <div className="flex flex-col gap-5 border-t border-line pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-ink">
                  <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
                  Trò chuyện cùng Mèo Vàng
                </span>
                <button
                  type="button"
                  onClick={() => setShowChat(false)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-gold-soft hover:text-ink"
                >
                  <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Thu gọn
                </button>
              </div>

              {followUps.length > 0 && (
                <div className="flex flex-col gap-4" aria-live="polite">
                  {followUps.map((msg, idx) => (
                    <div
                      key={idx}
                      className={cn('flex flex-col gap-1.5', msg.role === 'user' ? 'items-end' : 'items-start')}
                    >
                      <span className="px-1 font-sans text-xs font-medium text-ink-muted">
                        {msg.role === 'user' ? 'Bạn' : 'Mèo Vàng'}
                      </span>
                      <div
                        className={cn(
                          'max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed',
                          msg.role === 'user'
                            ? 'rounded-tr-sm border border-gold/30 bg-gold-soft text-ink'
                            : 'rounded-tl-sm border border-line bg-bg font-lora text-ink',
                        )}
                      >
                        {msg.role === 'user' ? msg.content : renderParsedMarkdown(msg.content)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {chatError && (
                <div className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">
                  {chatError}
                </div>
              )}

              {chatLoading && (
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-line bg-bg px-4 py-3 text-sm text-ink-secondary">
                  <span>Mèo Vàng đang viết…</span>
                  <span className="flex gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" />
                  </span>
                </div>
              )}

              <div ref={chatEndRef} />

              {!chatLoading && followUps.length === 0 && (
                <div className="flex flex-col gap-2.5">
                  <span className="font-sans text-xs font-medium text-ink-muted">
                    Mèo Vàng muốn hiểu bạn hơn — chọn một gợi ý hoặc tự nhập:
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {SUGGESTION_CHIPS.map((chip, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendChatMessage(chip)}
                        className="rounded-xl border border-line bg-bg px-3.5 py-2.5 text-left text-[13px] font-medium text-ink-secondary transition-colors hover:border-gold hover:bg-surface hover:text-ink"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!chatLoading && followUps.length > 0 && followUps.length % 2 === 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSendChatMessage('Mèo Vàng giải thích thêm giúp em nhé!')}
                    className="rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-ink"
                  >
                    Giải thích thêm
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendChatMessage('Em nên hành động cụ thể thế nào?')}
                    className="rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-ink"
                  >
                    Lời khuyên hành động
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inputValue.trim() || chatLoading || !aiReady) return;
                  const userMessage = inputValue.trim();
                  setInputValue('');
                  handleSendChatMessage(userMessage);
                }}
                className="flex gap-2"
              >
                <label htmlFor="follow-up-input" className="sr-only">
                  Nhập tin nhắn cho Mèo Vàng
                </label>
                <input
                  id="follow-up-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={chatLoading}
                  placeholder="Chia sẻ cảm xúc hoặc hỏi thêm Mèo Vàng…"
                  className="h-11 flex-1 rounded-full border border-line bg-bg px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60"
                />
                <Button type="submit" size="icon" disabled={chatLoading || !inputValue.trim()} aria-label="Gửi tin nhắn">
                  <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && !interpretation && (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-line bg-surface/50 px-4 py-8 text-center text-sm text-ink-secondary">
          Nhấn nút để Mèo Vàng bắt đầu luận bài nhé.
        </div>
      )}
    </div>
  );
}
