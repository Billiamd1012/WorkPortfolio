# smartfreight
Shopify Smartfreight Connector

## Project Structure and Responsibilities

1. `index.js`:
   - Main entry point for the application
   - Sets up Express server and routes
   - Handles incoming requests from Shopify
   - Initializes ShippingManager and processes shipping rate requests

2. `src/controllers/ShippingManager.js`:
   - Orchestrates the entire shipping rate calculation process
   - Coordinates between CartTransformer, StoreAccess, RateTransformer, and RateProviderAccess

3. `src/controllers/RateProviderAccess.js`:
   - Handles communication with the SmartFreight API
   - Sends rate requests and processes responses

4. `src/controllers/RateTransformer.js`:
   - Transforms cart data into XML format for SmartFreight API

5. `src/controllers/StoreAccess.js`:
   - Handles communication with Shopify API
   - Retrieves variant metafields (CBM data)

6. `src/controllers/CartTransformer.js`:
   - Parses raw cart data from Shopify
   - Creates Cart and Item objects
   - Fetches CBM data for items

7. `src/objects/Address.js`:
   - Defines the Address object structure

8. `src/objects/Cart.js`:
   - Defines the Cart object structure
   - Manages items in the cart
   - Calculates total CBM

9. `src/objects/Item.js`:
   - Defines the Item object structure

10. `.env`:
    - Stores environment variables and API credentials

This structure follows a Model-View-Controller (MVC) pattern, with clear separation of concerns between data models, business logic, and API communication.

## Object types and responsibilites
1. `Address`:
   - Contains address information needed by Smartfreight to calculate a shipping rate
   Including:
      - address line 1
      - address line 2
      - city
      - state/province
      - country
      - post code
2. `Item`:
   - Contains all infromation relevant to calculating rates with Smartfreight given by Shopify
   Including:
      - name
      - sku
      - product id
      - variant id
      - quantity
      - weight (grams)
      - price
      - vendor
      - requires shipping (boolean)
      - cbm
3. `Cart`:
   - Contains a list of items and a destination address

4. `Shipping option`:
   - Shipping option returned by Smartfreight containing carrier name and pricing (and some other irrelevant info). The 
   - Example shipping option:
   Recommended: {
    accno: '72984520',
    carriername: 'STARTRACK EXP',
    carrzone: 'QC3',
    co2kg: '24.960',
    condate: '22/10/2025',
    datelong: '20251022',
    estdelivery: '',
    'estimate\\apportionedcost{1}': '',
    'estimate\\apportionedperc{1}': '',
    'estimate\\apportionedprimary{1}': '',
    fromzone: 'GLD',
    optionid: 'NTA2OjM4ODowOjMxOg==',
    primarypricing: '112.06',
    secondarypricing: '101.87',
    service: 'PREMIUM',
    'serviceoption\\option{1}': 'ATL',
    simpleestdelivery: ''
  },

## Price calculation
Total price is calculated with the formula
formattedprice (total price) = primarypricing + additional charges

In the example below the total price woudld be
446.41 + 35 (hand unload service fee) = $481.41 

Shipping option example with additional charges:
{
      accno: '40907',
      carriername: 'DIRECT FRT',
      carrzone: 'QLD7',
      co2kg: '24.960',
      condate: '22/10/2025',
      datelong: '20251022',
      estdelivery: '',
      'estimate\\apportionedcost{1}': '',
      'estimate\\apportionedperc{1}': '',
      'estimate\\apportionedprimary{1}': '',
      fromzone: 'GOLD',
      optionid: 'Mjc6MTM6NToxOjE=',
      primarypricing: '446.41',
      secondarypricing: '405.83',
      service: 'EXPRESS',
      'serviceoption\\charge{1}': '$35.00',
      'serviceoption\\icon{1}': 'iconbase icon-plus-circle sf-srvopt-fs15',
      'serviceoption\\option{1}': 'HANDUNLOAD',
      'serviceoption\\text{1}': 'HANDUNLOAD Required',
      simpleestdelivery: ''
    },

## Debugging

To debug this program in the local envrionment you can run `npx start index.js`


