import { vi } from 'vitest';

export function mockExternalFetch(responses: Record<string, unknown>) {
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!Object.hasOwn(responses, url)) {
      throw new Error(`Unexpected external request: ${url}`);
    }
    return Response.json(responses[url]);
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
