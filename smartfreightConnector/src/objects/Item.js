class Item{
    constructor(name, sku, product_id, variant_id, quantity, grams, price, vendor, requires_shipping = true, cbm) {
        this.name = name;
        this.sku = sku;
        this.product_id = product_id;
        this.variant_id = variant_id;
        this.quantity = quantity;
        this.grams = grams;
        this.price = price;
        this.vendor = vendor;
        this.requires_shipping = requires_shipping;
        this.cbm = cbm;
    }
}

module.exports = Item;