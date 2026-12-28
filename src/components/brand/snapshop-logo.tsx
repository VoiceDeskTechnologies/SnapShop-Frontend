import { Zap } from 'lucide-react';

export function SnapShopLogo({
  markClassName,
  wordmarkClassName,
  dotClassName,
  iconSize = 19,
  showWordmark = true,
}: {
  markClassName?: string;
  wordmarkClassName?: string;
  dotClassName?: string;
  iconSize?: number;
  showWordmark?: boolean;
}) {
  return <>
    <span className={markClassName} data-snapshop-mark aria-hidden="true">
      <Zap size={iconSize} fill="currentColor" strokeWidth={2.5} />
      <span className="platform-santa-hat"><span className="platform-santa-cap" /></span>
    </span>
    {showWordmark && <span className={wordmarkClassName}>snapshop<span className={dotClassName}>.</span></span>}
  </>;
}
