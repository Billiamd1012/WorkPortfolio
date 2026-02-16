const Item = require('../src/objects/Item');

describe('Item', () => {
  it('should create an Item object with correct properties', () => {
    const item = new Item('Test Item', 'SKU123', '1', '1-1', 2, 500, 19.99, 'Test Vendor', true, 0.1);

    expect(item.name).toBe('Test Item');
    expect(item.sku).toBe('SKU123');
    expect(item.product_id).toBe('1');
    expect(item.variant_id).toBe('1-1');
    expect(item.quantity).toBe(2);
    expect(item.grams).toBe(500);
    expect(item.price).toBe(19.99);
    expect(item.vendor).toBe('Test Vendor');
    expect(item.requires_shipping).toBe(true);
    expect(item.cbm).toBe(0.1);
  });

  it('should create an Item object with default requires_shipping value', () => {
    const item = new Item('Test Item', 'SKU123', '1', '1-1', 2, 500, 19.99, 'Test Vendor');

    expect(item.requires_shipping).toBe(true);
  });
});
