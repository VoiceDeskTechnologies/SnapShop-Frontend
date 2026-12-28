<<<<<<< HEAD
import { parse } from 'postcss';
=======
﻿import { parse } from 'postcss';
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987

/** Browser-enforced scope boundaries for merchant CSS. */
export function scopedThemeCss(css: unknown, scope: string) {
  if (typeof css !== 'string' || !css.trim() || css.length > 10000 || css.includes('<')) return '';
  try {
    const root = parse(css);
    let supported = true;
    root.walkAtRules(rule => {
      if (!rule.nodes || !['media', 'supports', 'container'].includes(rule.name.toLowerCase())) supported = false;
    });
    if (!supported || root.nodes.some(node => node.type === 'decl')) return '';
    // Merchant styles override the theme's unlayered important defaults within their scope.
    root.walkDecls(declaration => { declaration.important = true; });
    return `@layer snapshop-merchant { @scope (${scope}) {\n${root.toString()}\n} }`;
  } catch {
    return '';
  }
}
