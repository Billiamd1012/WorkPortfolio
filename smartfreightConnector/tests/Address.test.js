const Address = require('../src/objects/Address');

describe('Address', () => {
  it('should create an Address object with correct properties', () => {
    const address = new Address('123 Test St', 'Apt 4', 'Test City', 'Test Province', 'Test Country', '12345');

    expect(address.address1).toBe('123 Test St');
    expect(address.address2).toBe('Apt 4');
    expect(address.city).toBe('Test City');
    expect(address.province).toBe('Test Province');
    expect(address.country).toBe('Test Country');
    expect(address.postal_code).toBe('12345');
  });
});
