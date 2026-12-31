import Image from 'next/image';

export function KwikPagesLogo({ showWordmark = true, onDark = false }: {
  showWordmark?: boolean;
  onDark?: boolean;
}) {
  return (
    <span className={onDark && showWordmark ? 'inline-flex rounded-md bg-white px-2 py-1.5' : 'inline-flex'}>
      <span className="relative inline-flex shrink-0">
        {showWordmark
          ? <Image src="/brand/kwikpages-logo.png" alt="KwikPages" width={768} height={142} unoptimized className="h-auto w-[124px] sm:w-[144px]" />
          : <Image src="/icon.png" alt="KwikPages" width={128} height={128} unoptimized className="size-8" />}
        <span className="pointer-events-none absolute inset-y-0 left-0 aspect-square" data-kwikpages-mark aria-hidden="true">
          <span className="platform-santa-hat"><span className="platform-santa-cap" /></span>
        </span>
      </span>
    </span>
  );
}
