'use client';
import { Printer } from 'lucide-react';
export function PrintButton() { return <button type="button" onClick={() => window.print()} className="hidden items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium md:inline-flex"><Printer size={15}/> Print</button>; }
