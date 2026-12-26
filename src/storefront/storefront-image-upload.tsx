'use client';

import { useEffect, useRef, useState, useTransition, type DragEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { completeStorefrontMediaUpload, prepareStorefrontMediaUpload, type FormState } from '@/app/actions';

export function StorefrontImageUpload({ title, currentImageUrl, currentAlt = '', usage, removeAction }: {
  title: string; currentImageUrl?: string; currentAlt?: string; usage: 'hero' | 'logo'; removeAction: () => Promise<FormState>;
}) {
  const router = useRouter(); const [file, setFile] = useState<File | null>(null); const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null); const [alt, setAlt] = useState(currentAlt); const [localUrl, setLocalUrl] = useState('');
  const [busy, setBusy] = useState(false); const [removing, startRemoving] = useTransition(); const [error, setError] = useState('');
  const previewUrl = localUrl || currentImageUrl || '';
  useEffect(() => () => { if (localUrl.startsWith('blob:')) URL.revokeObjectURL(localUrl); }, [localUrl]);
  function setSelectedFile(next?: File) {
    if (!next) return;
    if (!['image/png','image/jpeg','image/webp'].includes(next.type)) { setError('Choose a PNG, JPEG, or WebP image.'); return; }
    if (next.size > 3 * 1024 * 1024) { setError('Choose an image no larger than 3 MB.'); return; }
    if (localUrl.startsWith('blob:')) URL.revokeObjectURL(localUrl);
    setError(''); setLocalUrl(URL.createObjectURL(next)); setFile(next);
  }
  function onDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); setDragOver(false); setSelectedFile(event.dataTransfer.files[0]); }
  async function upload() {
    if (!file) return; setBusy(true); setError('');
    try {
      const prepared = await prepareStorefrontMediaUpload({ usage, mediaType: 'image', fileName: file.name, contentType: file.type, sizeBytes: file.size, alt });
      if (!prepared.ok) throw new Error(prepared.error);
      const response = await fetch(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': prepared.contentType }, body: file });
      if (!response.ok) throw new Error('Google Cloud Storage could not accept this upload. Check the bucket CORS settings and retry.');
      const result = await completeStorefrontMediaUpload(prepared.assetId);
      if (!result.ok) throw new Error(result.error);
      setFile(null); if (localUrl.startsWith('blob:')) URL.revokeObjectURL(localUrl); setLocalUrl(''); if (inputRef.current) inputRef.current.value = '';
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The image could not be uploaded.'); }
    finally { setBusy(false); }
  }
  function remove() {
    if (file && !currentImageUrl) { setFile(null); if (localUrl.startsWith('blob:')) URL.revokeObjectURL(localUrl); setLocalUrl(''); if (inputRef.current) inputRef.current.value = ''; return; }
    if (!currentImageUrl) return; setError(''); startRemoving(async () => { const result = await removeAction(); if (result.error) setError(result.error); else router.refresh(); });
  }
  return <div className="space-y-3">
    <label className="block text-xs font-medium text-[#4d4d4d]">Image description<input type="text" maxLength={160} value={alt} onChange={(event) => setAlt(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#d9d6d3] bg-white px-3 py-2 text-sm outline-none focus:border-[#ef8a6c] focus:ring-2 focus:ring-[#ef8a6c]/15"/></label>
    <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => setSelectedFile(event.target.files?.[0])}/>
    <div onDragEnter={(event) => { event.preventDefault(); setDragOver(true); }} onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={(event) => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragOver(false); }} onDrop={onDrop} className={`relative overflow-hidden rounded-xl border transition-colors ${dragOver ? 'border-[#ef8a6c] bg-[#fff2ed]' : 'border-dashed border-[#d8d4d0] bg-white hover:border-[#ef8a6c]'}`}>
      {previewUrl ? <div className="relative flex min-h-36 items-center justify-center bg-[#f5f3f1] p-3"><img src={previewUrl} alt={alt || `${title} preview`} className="max-h-48 max-w-full rounded-md object-contain"/><button type="button" onClick={remove} disabled={removing || busy} aria-label={`Remove ${title.toLowerCase()}`} title="Remove image" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full border border-black/10 bg-white text-[#555] shadow-sm hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><Trash2 size={15}/></button></div> : <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center gap-2 px-4 py-5 text-center"><span className="grid size-10 place-items-center rounded-full border border-[#e3dfdc] bg-white text-[#333] shadow-sm"><ImagePlus size={18}/></span><span className="text-xs font-semibold text-[#333]">Add {title.toLowerCase()}</span><span className="text-[11px] text-[#777]">Drop an image here or <span className="font-semibold text-[#b75539]">browse files</span></span><span className="text-[10px] text-[#999]">PNG, JPEG or WebP · up to 3 MB</span></button>}
      {previewUrl && <div className="flex items-center justify-between gap-2 border-t border-[#e8e4e1] bg-white px-3 py-2"><span className="min-w-0 truncate text-[11px] text-[#666]">{file ? file.name : 'Current draft image'}</span><button type="button" onClick={() => inputRef.current?.click()} className="shrink-0 rounded-md border border-[#e3dfdc] px-2.5 py-1 text-[11px] font-medium text-[#444] hover:bg-gray-50">Change</button></div>}
    </div>
    {file && <button type="button" onClick={() => void upload()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#25272a] px-3 py-2.5 text-xs font-semibold text-white hover:bg-black disabled:opacity-60">{busy ? <><LoaderCircle size={14} className="animate-spin"/>Uploading to Google Cloud Storage…</> : <><Upload size={14}/>Upload image</>}</button>}
    {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
  </div>;
}
