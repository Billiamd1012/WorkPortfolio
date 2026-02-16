const Address = require('./Address');
const Item = require('./Item');

class Cart {
    constructor(destinationAddress, items) {
        if (!(destinationAddress instanceof Address)) {
            throw new Error('destinationAddress must be an instance of Address');
        }
        if (!Array.isArray(items) || !items.every(item => item instanceof Item)) {
            throw new Error('items must be an array of Item instances');
        }
        this.destinationAddress = destinationAddress;
        this.items = items;
    }

    addItem(item) {
        if (!(item instanceof Item)) {
            throw new Error('item must be an instance of Item');
        }
        this.items.push(item);
    }

    removeItem(index) {
        if (index < 0 || index >= this.items.length) {
            throw new Error('Invalid item index');
        }
        this.items.splice(index, 1);
    }

    getTotalCBM() {
        return this.items.reduce((total, item) => total + (item.cbm || 0), 0);
    }
}

module.exports = Cart;
