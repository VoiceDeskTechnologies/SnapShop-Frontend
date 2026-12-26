'use client';

import { useRef, useState, type DragEvent } from 'react';
import { ImagePlus, LoaderCircle, Trash2, Upload, Video } from 'lucide-react';
import { completeStorefrontMediaUpload, prepareStorefrontMediaUpload } from '@/app/actions';

export function StorefrontMediaField({ label, mediaType = 'image', multiple = false, value, onChange }: {
  label: string; mediaType?: 'image' | 'video'; multiple?: boolean; value: string; onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null); const [dragging, setDragging] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const items = (multiple ? value.split('\n') : [value]).map((item) => item.trim()).filter(Boolean);
  async function upload(files: FileList | File[]) {
    const selected = Array.from(files); if (!selected.length) return;
    setBusy(true); setError('');
    try {
      const next = multiple ? [...items] : [];
      for (const file of selected) {
        const contentType = file.type || (mediaType === 'video' ? ({ mp4: 'video/mp4', webm: 'video/webm' } as Record<string,string>)[file.name.split('.').pop()?.toLowerCase() ?? ''] : '') || '';
        const prepared = await prepareStorefrontMediaUpload({ usage: 'section', mediaType, fileName: file.name, contentType, sizeBytes: file.size, alt: file.name.replace(/\.[^.]+$/, '').slice(0, 160) });
        if (!prepared.ok) throw new Error(prepared.error);
        const response = await fetch(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': prepared.contentType }, body: file });
        if (!response.ok) throw new Error('Google Cloud Storage could not accept this upload. Check the bucket CORS settings and retry.');
        const completed = await completeStorefrontMediaUpload(prepared.assetId);
        if (!completed.ok) throw new Error(completed.error);
        next.push(completed.url);
      }
      onChange(next.join('\n'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The media could not be uploaded.'); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ''; }
  }
  function onDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); setDragging(false); void upload(event.dataTransfer.files); }
  function remove(index: number) { onChange((multiple ? items.filter((_, itemIndex) => itemIndex !== index) : []).join('\n')); }
  return <section className="rounded-xl border border-[#e4e0dd] bg-white p-3">
    <div className="mb-2 flex items-center justify-between gap-2"><div><h3 className="text-xs font-semibold text-[#393a3c]">{label}</h3><p className="mt-0.5 text-[10px] text-[#777]">Uploads are stored in your Google Cloud Storage bucket.</p></div>{multiple && items.length > 0 && <span className="rounded-full bg-[#f3f1ef] px-2 py-1 text-[10px] text-[#666]">{items.length} added</span>}</div>
    <input ref={inputRef} type="file" accept={mediaType === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'} multiple={multiple} className="sr-only" onChange={(event) => { if (event.target.files) void upload(event.target.files); }}/>
    <div onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={(event) => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={onDrop} className={`overflow-hidden rounded-lg border border-dashed transition ${dragging ? 'border-[#e8795b] bg-[#fff3ee]' : 'border-[#d8d4d0] bg-[#faf9f8]'}`}>
      {items.length > 0 && <div className={`grid gap-2 p-2 ${multiple ? 'grid-cols-2' : 'grid-cols-1'}`}>{items.map((src, index) => <div key={`${src}-${index}`} className="relative flex min-h-24 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-white">{mediaType === 'video' ? <video src={src} controls playsInline preload="metadata" className="max-h-40 max-w-full"/> : <img src={src} alt={`${label} ${index + 1}`} className="max-h-40 max-w-full object-contain"/>}<button type="button" onClick={() => remove(index)} aria-label={`Remove ${label.toLowerCase()} ${index + 1}`} className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-gray-600 shadow hover:text-red-600"><Trash2 size={14}/></button></div>)}</div>}
      <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="flex min-h-24 w-full flex-col items-center justify-center gap-1.5 px-3 py-4 text-center text-[#666] disabled:opacity-60">
        {busy ? <LoaderCircle size={20} className="animate-spin text-[#c15e43]"/> : mediaType === 'video' ? <Video size={20} className="text-[#777]"/> : <ImagePlus size={20} className="text-[#777]"/>}
        <span className="text-xs font-semibold text-[#343434]">{busy ? 'Uploading to Google Cloud Storage…' : items.length ? `Add ${multiple ? 'more' : 'a different'} ${mediaType}` : `Drop ${mediaType === 'video' ? 'a video' : 'an image'} here or browse`}</span>
        <span className="inline-flex items-center gap-1 text-[10px] text-[#888]"><Upload size={11}/>{mediaType === 'video' ? 'MP4 or WebM · up to 500 MB' : 'PNG, JPEG or WebP · up to 3 MB'}</span>
      </button>
    </div>
    {error && <p role="alert" className="mt-2 text-[11px] text-red-700">{error}</p>}
  </section>;
}
