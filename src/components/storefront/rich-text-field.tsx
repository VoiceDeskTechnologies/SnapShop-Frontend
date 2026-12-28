'use client';

import { useEffect, useRef } from 'react';
import { richTextHtml, storeRichText } from '@/lib/theme-rich-text';

export function RichTextField({ label, value, inline, change }: {
  label: string; value: string; inline: boolean; change: (value: string) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const lastInput = useRef<string | null>(null);
  useEffect(() => {
    if (editor.current && value !== lastInput.current) editor.current.innerHTML = richTextHtml(value, inline);
  }, [value, inline]);
  function commit() {
    if (!editor.current) return;
    const text = editor.current.textContent?.trim() ? storeRichText(editor.current.innerHTML, inline) : '';
    lastInput.current = text;
    change(text);
  }
  const formats = [
    { command: 'bold', label: 'Bold' },
    { command: 'italic', label: 'Italic' },
    { command: 'createLink', label: 'Link' },
    ...(inline ? [] : [
      { command: 'insertUnorderedList', label: 'Bullets' },
      { command: 'insertOrderedList', label: 'Numbered list' },
    ]),
  ];
  return <div className="mt-1 rounded-lg border border-gray-200 bg-white">
    <div className="flex flex-wrap gap-1 border-b border-gray-200 p-1" aria-label={label + ' formatting'}>
      {formats.map(({ command, label }) => <button type="button" key={command} className="rounded p-1.5 hover:bg-gray-100" onMouseDown={event => event.preventDefault()} onClick={() => {
        editor.current?.focus();
        const argument = command === 'createLink' ? window.prompt('Enter a link URL') : undefined;
        if (command === 'createLink' && (!argument || !/^(https?:\/\/|mailto:|tel:|\/(?![\\/]))/i.test(argument))) return;
        document.execCommand(command, false, argument ?? undefined);
        commit();
      }}>{label}</button>)}
    </div>
    <div ref={editor} contentEditable suppressContentEditableWarning role="textbox" aria-label={label} aria-multiline={!inline}
      className={'px-2 py-2 outline-none focus:ring-1 focus:ring-[#ef8a6c] [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_a]:underline ' + (inline ? 'min-h-9' : 'min-h-24')}
      onInput={commit} onKeyDown={event => { if (inline && event.key === 'Enter') event.preventDefault(); }}
      onPaste={event => {
        event.preventDefault();
        const text = event.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, inline ? text.replace(/\s+/g, ' ') : text);
        commit();
      }} onDrop={event => event.preventDefault()}/>
  </div>;
}
