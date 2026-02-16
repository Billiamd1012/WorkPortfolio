class RateProviderAccess {
    static async sendRateRequest(consignmentData, apiUser, apiKey) {
        
        const smartFreightEndpoint = 'https://api-au-1.smartfreight.com/api/restv2/deliveryoptions/GetDeliveryOptions';
        
        const auth = Buffer.from(`${apiUser}:${apiKey}`).toString('base64');
        
        console.log(auth);
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${auth}`
        };

        try {
            const response = await fetch(smartFreightEndpoint, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(consignmentData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Read the stream
            const reader = response.body.getReader();
            let result = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                result += new TextDecoder().decode(value);
            }

            // Parse the result to JSON
            const jsonResult = JSON.parse(result);
            console.log(jsonResult);
            return jsonResult;
        } catch (error) {
            console.error('Error sending rate request:', error);
            throw error;
        }
    }
}

module.exports = RateProviderAccess;
