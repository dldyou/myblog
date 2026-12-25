import { describe, expect, it } from 'vitest';
import { externalServiceFixtures } from '../fixtures/external-services.js';
import { mockExternalFetch } from '../helpers/mock-external-fetch.js';

describe('external service test isolation', () => {
  it('serves OCI, MYBOX, Discord and GitHub fixtures without external network requests', async () => {
    const fetchMock = mockExternalFetch(externalServiceFixtures);

    for (const [url, expected] of Object.entries(externalServiceFixtures)) {
      const response = await fetch(url);
      expect(await response.json()).toEqual(expected);
    }

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('rejects unregistered requests and starts with a fresh mock', async () => {
    const fetchMock = mockExternalFetch(externalServiceFixtures);
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(fetch('https://unexpected.example.test/')).rejects.toThrow('Unexpected external request');
  });
});
