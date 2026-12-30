import { richTextHtml } from '@/lib/theme-rich-text';

export function PolicyCopy({ body, className = '' }: { body: string; className?: string }) {
  return <div className={className + ' break-words [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:list-disc'}
    dangerouslySetInnerHTML={{ __html: richTextHtml(body) }}/>;
}
