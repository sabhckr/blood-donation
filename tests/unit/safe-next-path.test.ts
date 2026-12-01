import { describe, expect, it } from 'vitest';
import { safeNextPath } from '@/server/auth/current';

/** How a browser resolves a Location header or link on this site. */
const resolved = (path: string) => new URL(path, 'https://site.example/lang');

describe('safeNextPath', () => {
  it('keeps same-site paths', () => {
    expect(safeNextPath('/donors?group=A%2B')).toBe('/donors?group=A%2B');
    expect(safeNextPath('/account')).toBe('/account');
  });

  it('refuses absolute and protocol-relative URLs', () => {
    for (const value of ['https://evil.example/', '//evil.example', '/\\evil.example', 'evil.example', '/x?u=https://evil.example']) {
      expect(safeNextPath(value, '/')).toBe('/');
    }
  });

  it('refuses paths that a browser turns into another origin (tabs, newlines, backslashes)', () => {
    for (const value of ['/\t/evil.example', '/\n/evil.example', '/\r\n/evil.example', '/\t\\evil.example', '/\\\\evil.example']) {
      expect(resolved(value).host).toBe('evil.example'); // what the browser would do
      expect(safeNextPath(value, '/')).toBe('/');
    }
  });

  it('never returns a value that resolves to another origin', () => {
    const samples = ['/a', '/\t/b.example', '/\x0b/c.example', '/\x0c/d.example', '/ /e.example', '/ /f.example', '/%09/g.example', '/%2F/h.example'];
    for (const value of samples) expect(resolved(safeNextPath(value, '/')).host).toBe('site.example');
  });
});
