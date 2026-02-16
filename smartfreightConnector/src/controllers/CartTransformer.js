//This file is responsible for producing a complete cart object by transforming the raw cart data from the shipping manager and adding the CBM to each item

const Address = require('../objects/Address');
const Item = require('../objects/Item');
const Cart = require('../objects/Cart');

class CartTransformer {

    async ParseCart(cartJson, getCBMFunction) {
        const parsedJson = JSON.parse(cartJson);
        const rate = parsedJson.rate;

        const destinationAddress = new Address(
            rate.destination.address1,
            rate.destination.address2,
            rate.destination.city,
            rate.destination.province,
            rate.destination.country,
            rate.destination.postal_code
        );

        const items = rate.items.map(item => new Item(
            item.name,
            item.sku,
            item.product_id,
            item.variant_id,
            item.quantity,
            item.grams, // Remove quantity multiplication here - keep per-unit weight
            item.price,
            item.vendor,
            item.requires_shipping
        ));

        // Fetch CBM for all items
        const itemsWithCBM = await this.getItemsCBM(items, getCBMFunction);

        return new Cart(destinationAddress, itemsWithCBM);
    }

    async getItemsCBM(items, getCBMFunction) {
        return Promise.all(items.map(async (item) => {
            if (!item.variant_id) {
                console.warn('Item without variant_id:', item);
                return { ...item, cbm: 0 }; // Return item with 0 CBM
            }
            const cbmPerUnit = await getCBMFunction(item.variant_id);
            const totalCBM = cbmPerUnit * item.quantity;
            
            return new Item(
                item.name,
                item.sku,
                item.product_id,
                item.variant_id,
                item.quantity,
                item.grams, 
                item.price,
                item.vendor,
                item.requires_shipping,
                totalCBM
            );
        }));
    }
}

module.exports = CartTransformer;