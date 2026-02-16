class StoreAccess {
    constructor(storeURL, shopifyAccessToken) {
        if (!storeURL || !shopifyAccessToken) {
            throw new Error('StoreURL and ShopifyAccessToken must be provided');
        }
        this.storeURL = storeURL;
        this.shopifyAccessToken = shopifyAccessToken;
    }

    async getVariantMetafields(variantID) {
        if (!variantID) {
            throw new Error('VariantID must be provided');
        }
        try {
            // Convert numeric variant ID to GraphQL Global ID (GID) format
            const variantGID = `gid://shopify/ProductVariant/${variantID}`;
            
            // GraphQL query to fetch variant metafields
            const graphqlQuery = {
                query: `
                    query getVariantMetafields($id: ID!) {
                        productVariant(id: $id) {
                            metafields(first: 10) {
                                edges {
                                    node {
                                        key
                                        value
                                    }
                                }
                            }
                        }
                    }
                `,
                variables: {
                    id: variantGID
                }
            };

            const response = await fetch(`${this.storeURL}admin/api/2025-07/graphql.json`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': this.shopifyAccessToken
                },
                body: JSON.stringify(graphqlQuery)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const graphqlResponse = await response.json();
            
            // Handle GraphQL errors
            if (graphqlResponse.errors) {
                console.error("GraphQL errors:", graphqlResponse.errors);
                return 0.1;
            }

            // Handle case where productVariant is null
            if (!graphqlResponse.data || !graphqlResponse.data.productVariant) {
                console.warn("Product variant not found:", variantID);
                return 0.1;
            }

            // Extract metafields from GraphQL response structure
            const metafields = graphqlResponse.data.productVariant.metafields.edges.map(edge => edge.node);
            const cbmMetafield = metafields.find(x => x.key === "metafield.cbm");
            const cbmValue = cbmMetafield ? parseFloat(cbmMetafield.value) : 0.1;
                        
            console.log(cbmValue);
            return cbmValue;
        } catch (error) {
            console.error("Error fetching variant metafields:", error);
            return 0.1; // Default value if there's an error
        }
    }
}

module.exports = StoreAccess;
