class RateTransformer {
    static transformCartToJSON(cart) {
        const { destinationAddress, items } = cart;
        const freightItems = items.map(item => this.createFreightItem(item));
        return {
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
                add1: destinationAddress.address1,
                add3: destinationAddress.city,
                add4: destinationAddress.province,
                add5: destinationAddress.postal_code,
                add6: destinationAddress.country === 'AU' ? 'AUSTRALIA' : destinationAddress.country
            },
            chargeto: "S",
            applyleastcost: "Y",
            freightlinedetails: freightItems
        };
    }

    static getTotalPrice(option) {
        const primarypricing = parseFloat(option.primarypricing.replace(",", "")) * 100;

        // Extract service option charges
        const serviceOptions = Object.keys(option)
            .filter(key => key.startsWith('serviceoption\\charge'))
            .map(key => option[key]);

        // Calculate total additional charges
        const additionalCharges = serviceOptions.reduce((total, charge) => {
            const chargeValue = parseFloat(charge.replace("$", "").replace(",", ""));
            return total + (isNaN(chargeValue) ? 0 : chargeValue * 100); // Convert to cents
        }, 0);

        const totalPrice = primarypricing + additionalCharges; // Add additional charges to primary pricing
        const formattedPrice = totalPrice.toString();
        return formattedPrice;
    }

    static createFreightItem(item) {
        const weight = item.grams / 1000; // Convert grams to kilograms
        const parcelType = weight >= 20 ? 'PAL' : 'CARTON';
        console.log("Item Weight: "+weight.toFixed(2));
        return {
            ref: item.sku,
            amt: item.quantity.toString(),
            desc: parcelType,
            wgt: weight.toFixed(2),
            cube: item.cbm.toFixed(3)
        };
    }

    static transformJSONToRate(json, cart) {
        if (!json || (!json.Recommended && (!json.OtherOptions || json.OtherOptions.length === 0))) {
            const error = new Error('No shipping options found');
            error.statusCode = 404;
            throw error;
        }

        const transformOption = (option) => ({
            service_name: "Standard Shipping",
            service_code: option.carriername,
            total_price: this.getTotalPrice(option),
            description: ``,
            currency: "AUD",
            min_delivery_date: '',
            max_delivery_date: ''
        });

        // Helper function to check if carrier contains StarTrack (case-insensitive)
        const isStarTrack = (carrierName) => {
            if (!carrierName) return false;
            const normalizedName = carrierName.toLowerCase().replace(/\s+/g, '');
            return normalizedName.includes('startrack');
        };

        let totalCartWeight;
        let isRecommendedValid;
        let validOptions;

        try {
            // Safely calculate total weight with error handling
            totalCartWeight = this.getTotalCartWeight(cart);
            console.log(`Cart weight: ${totalCartWeight}kg`);

            // Check if the recommended option is valid
            const recommendedOption = json.Recommended;
            isRecommendedValid = recommendedOption && 
                !(totalCartWeight >= 20 && isStarTrack(recommendedOption.carriername));

            // Filter out StarTrack options for orders over 20kg with error handling
            validOptions = json.OtherOptions ? json.OtherOptions.filter(option => {
                try {
                    if (!option || !option.carriername) {
                        console.warn('Invalid option structure:', option);
                        return false; // Exclude invalid options
                    }
                    return !(totalCartWeight >= 20 && isStarTrack(option.carriername));
                } catch (filterError) {
                    console.error('Error filtering option:', filterError, option);
                    return false; // Exclude problematic options
                }
            }) : [];

        } catch (weightError) {
            console.error('Error calculating cart weight:', weightError);
            // Fallback: assume weight is 0 to allow all options
            totalCartWeight = 0;
            isRecommendedValid = json.Recommended ? true : false;
            validOptions = json.OtherOptions || [];
        }

        // Initialize rates array
        const rates = [];

        try {
            // If the recommended option is valid, add it to the rates
            if (isRecommendedValid) {
                rates.push(transformOption(json.Recommended));
            } else if (validOptions.length > 0) {
                // If no valid recommended option, find the next cheapest
                const nextCheapest = validOptions.reduce((cheapest, option) => {
                    try {
                        const currentPrice = parseFloat(this.getTotalPrice(option));
                        return (!cheapest || currentPrice < parseFloat(this.getTotalPrice(cheapest))) ? option : cheapest;
                    } catch (priceError) {
                        console.error('Error calculating price for option:', priceError, option);
                        return cheapest; // Keep existing cheapest
                    }
                }, null);
                if (nextCheapest) {
                    rates.push(transformOption(nextCheapest));
                }
            }
        } catch (rateError) {
            console.error('Error processing rates:', rateError);
            // Return empty rates array as fallback
            return { rates: [] };
        }

        return { rates };
    }

    static getTotalCartWeight(cart) {
        if (!cart || !Array.isArray(cart.items)) {
            console.warn('Invalid cart structure for weight calculation');
            return 0;
        }

        const totalWeightKg = cart.items.reduce((sum, item) => {
            // Validate weight data
            if (!item || typeof item.grams !== 'number' || item.grams < 0) {
                console.warn(`Invalid weight data for item ${item?.name || 'unknown'}:`, item?.grams);
                return sum; // Skip this item
            }
            
            if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
                console.warn(`Invalid quantity for item ${item?.name || 'unknown'}:`, item?.quantity);
                return sum; // Skip this item
            }

            const itemWeightKg = (item.grams / 1000) * item.quantity; // grams → kg
            return sum + itemWeightKg;
        }, 0);

        const finalWeight = Number(totalWeightKg.toFixed(2));
        console.log(`Total cart weight calculated: ${finalWeight}kg`);
        return finalWeight;
    }

}

module.exports = RateTransformer;
