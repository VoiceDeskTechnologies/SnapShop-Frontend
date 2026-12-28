// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceSearch } from './workspace-search';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/components/ui/navigation-link', () => ({
  NavigationLink: ({ prefetch: _prefetch, ...props }: React.ComponentProps<'a'> & { prefetch?: boolean }) => <a {...props}/>,
}));

const pages = [
  { label: 'Dashboard', href: '/dashboard' }, { label: 'Products', href: '/products' },
  { label: 'Orders', href: '/orders' }, { label: 'Customers', href: '/customers' },
];

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  push.mockClear();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe('merchant workspace search', () => {
  it('shows suggestions under the search field and opens a filtered page from the keyboard', () => {
    act(() => root.render(<WorkspaceSearch pages={pages}/>));
    const input = host.querySelector<HTMLInputElement>('[role="combobox"]')!;
    expect(host.querySelector('dialog')).toBeNull();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    act(() => input.focus());
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'shirt & tie');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const options = [...host.querySelectorAll('[role="option"]')];
    expect(options.map(option => option.textContent)).toEqual([
      'Search products for \u201cshirt & tie\u201d', 'Search orders for \u201cshirt & tie\u201d', 'Search customers for \u201cshirt & tie\u201d',
    ]);
    act(() => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })));
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id);
    act(() => host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(push).toHaveBeenCalledWith('/products?q=shirt%20%26%20tie');
    expect(input.value).toBe('');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('focuses the same field from Ctrl+K and closes suggestions on Escape', () => {
    act(() => root.render(<WorkspaceSearch pages={pages}/>));
    const input = host.querySelector<HTMLInputElement>('[role="combobox"]')!;
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true })));
    expect(document.activeElement).toBe(input);
    expect(host.querySelector('[role="listbox"]')).toBeTruthy();
    act(() => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(host.querySelector('[role="listbox"]')).toBeNull();
    expect(document.activeElement).toBe(input);
  });
});
