const RateTransformer = require('../src/controllers/RateTransformer');

describe('RateTransformer', () => {
  describe('getTotalPrice', () => {
    it('should correctly add service option charges to the total price', () => {
      const option = {
        primarypricing: '361.38',
        'serviceoption\\charge{1}': '$85.00',
        'serviceoption\\charge{2}': '$15.00',
      };

      const totalPrice = RateTransformer.getTotalPrice(option);

      expect(totalPrice).toBe('46138'); // Total should be 361.38 + 85.00 + 15.00 in cents
    });
  });
  describe('transformCartToJSON', () => {
    it('should transform cart to JSON correctly', () => {
      const mockCart = {
        rate: {
          origin: {
            country: "XX",
            postal_code: "0000",
            province: "Dummy State",
            city: "Dummy City",
            name: null,
            address1: "123 Dummy St",
            address2: "",
            address3: null,
            latitude: 0.000000,
            longitude: 0.000000,
            phone: "0000000000",
            fax: null,
            email: null,
            address_type: null,
            company_name: "Dummy Company"
          },
          destination: {
            country: "XX",
            postal_code: "1111",
            province: "Dummy State",
            city: "Dummy City",
            name: "Dummy Recipient",
            address1: "456 Dummy Ave",
            address2: null,
            address3: null,
            latitude: null,
            longitude: null,
            phone: "1111111111",
            fax: null,
            email: null,
            address_type: null,
            company_name: null
          },
          items: [
            {
              name: "Dummy Item 1",
              sku: "DUMMY-ITEM-1",
              quantity: 5,
              grams: 1000,
              price: 1000, // Price in cents
              vendor: "Dummy Vendor",
              requires_shipping: true,
              taxable: true,
              fulfillment_service: "manual",
              properties: {},
              product_id: 1234567890,
              variant_id: 9876543210
            },
            {
              name: "Dummy Item 2",
              sku: "DUMMY-ITEM-2",
              quantity: 3,
              grams: 1500,
              price: 1500, // Price in cents
              vendor: "Dummy Vendor",
              requires_shipping: true,
              taxable: true,
              fulfillment_service: "manual",
              properties: {},
              product_id: 1234567891,
              variant_id: 9876543211
            }
          ]
        },
        currency: "AUD",
        locale: "en"
      };

      const result = RateTransformer.transformCartToJSON(mockCart);

      expect(result).toEqual({
        sendaccno: "GAF",
        sendname: "Gym and Fitness",
        sendaddr: {
          add1: "UNIT 1 / 2 ACTIVITY CRESCENT",
          add3: "Molendinar",
          add4: "QLD",
          add5: "4214",
          add6: "AUSTRALIA"
        },
        recaddr: {
          add1: '123 Test St',
          add3: 'Test City',
          add4: 'Test Province',
          add5: '12345',
          add6: 'Test Country'
        },
        chargeto: "S",
        applyleastcost: "Y",
        freightlinedetails: [
          { ref: '1', amt: '2', desc: 'CARTON', wgt: '1.00', cube: '0.100' },
          { ref: '2', amt: '1', desc: 'CARTON', wgt: '0.50', cube: '0.050' }
        ]
      });
    });
  });

  describe('transformJSONToRate', () => {
    it('should transform JSON to rate correctly', () => {
      const mockJSON = {
        Recommended: {
          carriername: 'Test Carrier',
          primarypricing: '10.50',
          service: 'Express',
          estdelivery: '2023-06-01 14:00:00'
        }
      };

      const result = RateTransformer.transformJSONToRate(mockJSON);

      expect(result).toEqual({
        rates: [{
          service_name: "Regular Shipping",
          service_code: 'Test Carrier',
          total_price: '1050',
          description: 'Express delivery',
          currency: "AUD",
          min_delivery_date: "2023-06-01T04:30:00.000Z",
          max_delivery_date: "2023-06-01T04:30:00.000Z"
        }]
      });
    });

    it('should throw an error if no recommended option is found', () => {
      const mockJSON = {};

      expect(() => RateTransformer.transformJSONToRate(mockJSON)).toThrow('No shipping options found');
    });
  });
});

