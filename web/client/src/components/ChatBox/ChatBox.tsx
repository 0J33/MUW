import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '@muw/shared';

export function ChatBox({ messages, onSend }: { messages: ChatMessage[]; onSend: (text: string) => void }) {
  const [text, setText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [messages.length]);
  return (
    <section className="paper on-paper p-3 flex flex-col h-56 lg:h-full lg:min-h-[16rem]">
      <h2 className="t-label text-ink-3 mb-1">Wire</h2>
      <div ref={scrollRef} className="flex-1 overflow-y-auto sheet-scroll t-typed text-[0.85rem] space-y-1 pr-1">
        {messages.length === 0 && <p className="text-ink-3">No messages yet.</p>}
        {messages.map(m => (
          <p key={m.id}><span className="font-bold">{m.username}:</span> {m.text}</p>
        ))}
      </div>
      <form
        className="mt-2 flex gap-2 items-end"
        onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText(''); } }}
      >
        <input
          className="field !text-[16px] !text-ink !border-ink"
          value={text}
          onChange={(e) => { setText(e.target.value); }}
          maxLength={500}
          placeholder="Say something"
          enterKeyHint="send"
          aria-label="Chat message"
        />
        <button className="btn btn-ink btn-sm shrink-0">Send</button>
      </form>
    </section>
  );
}
