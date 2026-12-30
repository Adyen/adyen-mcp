import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Client } from '@adyen/api-library';
import { Environment } from '../src/configurations/configurations.js';
import { listAllPaymentMethodsMerchant } from '../src/tools/management/paymentMethods/index.js';

describe('list_all_payment_methods_merchant', () => {
  const request = vi.fn();
  const client = new Client({
    config: { apiKey: 'test', environment: Environment.TEST },
    httpClient: { request, post: vi.fn() },
  });

  beforeEach(() => {
    request.mockReset().mockResolvedValue('{}');
  });

  it.each([
    { filters: {}, query: undefined },
    { filters: { storeId: 'ST1' }, query: { storeId: 'ST1' } },
    { filters: { businessLineId: 'BL1' }, query: { businessLineId: 'BL1' } },
    {
      filters: { storeId: 'ST1', businessLineId: 'BL1' },
      query: { storeId: 'ST1', businessLineId: 'BL1' },
    },
    {
      filters: { pageSize: 20, pageNumber: 2 },
      query: { pageSize: 20, pageNumber: 2 },
    },
    {
      filters: {
        storeId: 'ST1',
        businessLineId: 'BL1',
        pageSize: 20,
        pageNumber: 2,
      },
      query: {
        storeId: 'ST1',
        businessLineId: 'BL1',
        pageSize: 20,
        pageNumber: 2,
      },
    },
  ])('sends $filters as query $query', async ({ filters, query }) => {
    await listAllPaymentMethodsMerchant.invoke(client, {
      merchantId: 'M1',
      ...filters,
    });

    expect(request).toHaveBeenCalledTimes(1);
    const [endpoint, , , , requestOptions] = request.mock.calls[0];
    expect(new URL(endpoint).pathname).toMatch(
      /\/merchants\/M1\/paymentMethodSettings$/,
    );
    expect(requestOptions.method).toBe('GET');
    expect(requestOptions.params).toEqual(query);
  });
});
