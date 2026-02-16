/*
This file will recieve requests from the carrier service callback url and pass these onto the system.

It will also return complete rates or errors from the system back to shopify.
*/
require('dotenv').config(); // Load environment variables from .env file

const express = require("express");
const bodyParser = require('body-parser');
const app = express();
const ShippingManager = require('./src/controllers/ShippingManager.js');

app.use(bodyParser.json());

// Specify port number to work with any port setup by the hosting environment
let port = process.env.PORT || 8080;

// This listens to calls from shopify containing cart information
app.post('/carrier_service', async (req, res) => {
    try {
        var reqJSON = JSON.stringify(req.body);
        const shippingManager = new ShippingManager(
            process.env.SHOPIFY_STORE_URL,
            process.env.SHOPIFY_ACCESS_TOKEN,
            process.env.SMARTFREIGHT_API_USER,
            process.env.SMARTFREIGHT_API_KEY
        );
        
        const result = await shippingManager.getShippingRates(reqJSON);
        if (result.status === 200) {
            res.send(result.data);
        } else {
            res.status(result.status).json({ error: result.error, data: result.data });
        }
    } catch (error) {
        console.error('Error processing carrier service request:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/', (req, res) => {
    res.send("Hello GAF");
});

app.listen(port, () => {
    console.log(`Currently listening on http://localhost:${port}/`);
});