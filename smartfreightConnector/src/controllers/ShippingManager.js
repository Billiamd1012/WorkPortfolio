const CartTransformer = require("./CartTransformer");
const StoreAccess = require("./StoreAccess");
const RateTransformer = require("./RateTransformer");
const RateProviderAccess = require("./RateProviderAccess.js");

class ShippingManager {
    constructor(storeURL, shopifyAccessToken, smartFreightApiUser, smartFreightApiKey) {
        this.storeAccess = new StoreAccess(storeURL, shopifyAccessToken);
        this.cartTransformer = new CartTransformer();
        this.smartFreightApiUser = smartFreightApiUser;
        this.smartFreightApiKey = smartFreightApiKey;
    }

    async CreateCart(cartJson) {
        const getCBMFunction = this.storeAccess.getVariantMetafields.bind(this.storeAccess);
        const cart = await this.cartTransformer.ParseCart(cartJson, getCBMFunction);
        return cart;
    }

    async getShippingRates(cartJson) {
        try {
            const cart = await this.CreateCart(cartJson);
            const jsonData = RateTransformer.transformCartToJSON(cart);
            console.log("JSON DATA");
            console.log(jsonData);
            const ratesJSON = await RateProviderAccess.sendRateRequest(jsonData, this.smartFreightApiUser, this.smartFreightApiKey);
            const ratesObject = RateTransformer.transformJSONToRate(ratesJSON, cart);

            console.log("CART");
            console.log(cartJson);
            console.log("RECCOMMENDED RATE")
            console.log(ratesObject);
            return { status: 200, data: ratesObject };
        } catch (error) {
            console.error('Error getting shipping rates:', error);
            if (error.statusCode === 404) {
                console.log("CART");
                console.log(jsonData);
                console.log("RATES")
                console.log(ratesJSON);
                console.log("RECCOMMENDED RATE")
                console.log(ratesObject);
                return { status: 404, error: 'No rates available' };
            }
            return { status: 500, error: 'An error occurred while fetching shipping rates' };
        }
    }
}

module.exports = ShippingManager;
