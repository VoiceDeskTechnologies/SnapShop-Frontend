'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

export interface SettingsEdit {
  label: string;
  save: () => void;
  discard: () => void;
  pending: boolean;
  disabled: boolean;
}

const SettingsEdits = createContext<((id: string, edit: SettingsEdit | null) => void) | null>(null);

export function useSettingsEdits() {
  return useContext(SettingsEdits);
}

export function SettingsWorkspace({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<Map<string, SettingsEdit>>(() => new Map());
  const register = useCallback((id: string, edit: SettingsEdit | null) => {
    setEdits(existing => {
      if (!edit && !existing.has(id)) return existing;
      const next = new Map(existing);
      next.delete(id);
      if (edit) next.set(id, edit);
      return next;
    });
  }, []);
  const active = Array.from(edits.values()).at(-1);

  useEffect(() => {
    if (!edits.size) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [edits.size]);

  return <SettingsEdits.Provider value={register}>
    <div className="merchant-settings min-h-dvh bg-[#f7f3ee]" onClickCapture={event => {
      if (!edits.size || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(anchor instanceof HTMLAnchorElement) || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return;
      const destination = new URL(anchor.href);
      if (destination.pathname === location.pathname && destination.search === location.search && destination.origin === location.origin) return;
      if (!window.confirm('Leave settings and discard your unsaved changes?')) event.preventDefault();
    }} onSubmitCapture={event => {
      if (edits.size && event.target instanceof HTMLFormElement && event.target.elements.namedItem('storeId') && !window.confirm('Switch stores and discard your unsaved changes?')) event.preventDefault();
    }}>
      {children}
      {active && <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl border border-[#684d3e] bg-[#382720] p-3 text-white shadow-xl sm:bottom-5 sm:flex-nowrap sm:px-4" aria-label="Unsaved settings">
        <CircleAlert className="size-5 shrink-0 text-[#ffd2ba]" aria-hidden="true"/>
        <span role="status" className="min-w-0 flex-1 text-sm">
          <strong className="block">Unsaved changes</strong>
          <span className="block truncate text-xs text-[#f5d9c9]">{active.label}{edits.size > 1 ? ` · ${edits.size} forms with edits` : ''}</span>
        </span>
        <button type="button" disabled={active.pending} onClick={active.discard} className="min-h-11 rounded-lg px-3 text-sm font-medium hover:bg-white/10 disabled:opacity-50">Discard</button>
        <button type="button" disabled={active.pending || active.disabled} onClick={active.save} className="min-h-11 rounded-lg bg-[#ffc5a3] px-4 text-sm font-semibold text-[#382720] hover:bg-[#ffdac4] disabled:opacity-50">{active.pending ? 'Saving…' : 'Save'}</button>
      </div>}
    </div>
  </SettingsEdits.Provider>;
}
