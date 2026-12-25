import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RootLayout, { metadata } from './layout';

describe('RootLayout', () => {
  it('defines the page metadata and Korean document language', () => {
    const html = renderToStaticMarkup(<RootLayout>content</RootLayout>);
    expect(metadata.title).toBe('myblog');
    expect(html).toContain('lang="ko"');
    expect(html).toContain('content');
  });
});
