const StoreAccess = require('../src/controllers/StoreAccess');

describe('StoreAccess', () => {
  const mockStoreURL = 'https://example.com/';
  const mockAccessToken = 'test_token';
  let storeAccess;

  beforeEach(() => {
    storeAccess = new StoreAccess(mockStoreURL, mockAccessToken);
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch.mockClear();
    delete global.fetch;
  });

  it('should throw an error if storeURL or shopifyAccessToken is not provided', () => {
    expect(() => new StoreAccess()).toThrow('StoreURL and ShopifyAccessToken must be provided');
    expect(() => new StoreAccess(mockStoreURL)).toThrow('StoreURL and ShopifyAccessToken must be provided');
  });

  it('should fetch variant metafields and return CBM value', async () => {
    const mockVariantID = '123456';
    const mockResponse = {
      ok: true,
      json: jest.fn().mockResolvedValue({
        data: {
          productVariant: {
            metafields: {
              edges: [
                {
                  node: {
                    key: 'metafield.cbm',
                    value: '0.5'
                  }
                }
              ]
            }
          }
        }
      })
    };
    global.fetch.mockResolvedValue(mockResponse);

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(global.fetch).toHaveBeenCalledWith(
      `${mockStoreURL}admin/api/2025-07/graphql.json`,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': mockAccessToken
        }),
        body: expect.stringContaining('getVariantMetafields')
      })
    );
    
    // Verify the GraphQL query includes the correct variant GID
    const fetchCall = global.fetch.mock.calls[0];
    const requestBody = JSON.parse(fetchCall[1].body);
    expect(requestBody.variables.id).toBe('gid://shopify/ProductVariant/123456');
    
    expect(result).toBe(0.5);
  });

  it('should return default value if metafield is not found', async () => {
    const mockVariantID = '123456';
    const mockResponse = {
      ok: true,
      json: jest.fn().mockResolvedValue({
        data: {
          productVariant: {
            metafields: {
              edges: []
            }
          }
        }
      })
    };
    global.fetch.mockResolvedValue(mockResponse);

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(result).toBe(0.1);
  });

  it('should handle fetch errors', async () => {
    const mockVariantID = '123456';
    global.fetch.mockRejectedValue(new Error('Fetch error'));

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(result).toBe(0.1);
  });

  it('should handle GraphQL errors', async () => {
    const mockVariantID = '123456';
    const mockResponse = {
      ok: true,
      json: jest.fn().mockResolvedValue({
        errors: [
          { message: 'Product variant not found' }
        ]
      })
    };
    global.fetch.mockResolvedValue(mockResponse);

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(result).toBe(0.1);
  });

  it('should handle null productVariant', async () => {
    const mockVariantID = '123456';
    const mockResponse = {
      ok: true,
      json: jest.fn().mockResolvedValue({
        data: {
          productVariant: null
        }
      })
    };
    global.fetch.mockResolvedValue(mockResponse);

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(result).toBe(0.1);
  });

  it('should handle HTTP error responses', async () => {
    const mockVariantID = '123456';
    const mockResponse = {
      ok: false,
      status: 404
    };
    global.fetch.mockResolvedValue(mockResponse);

    const result = await storeAccess.getVariantMetafields(mockVariantID);

    expect(result).toBe(0.1);
  });
});
