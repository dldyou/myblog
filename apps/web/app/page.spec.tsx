import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from './page';

describe('HomePage', () => {
  it('renders the blog and the Web service status', () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain('myblog');
    expect(html).toContain('role="status"');
    expect(html).toContain('Web service: ok');
  });
});
