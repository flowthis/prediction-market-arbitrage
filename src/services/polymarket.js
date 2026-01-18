const BASE_URL = '/api/polymarket';

/**
 * Fetches active markets from Polymarket (Gamma API).
 * 
 * Returns a list of normalized market objects:
 * {
 *   id: string,
 *   platform: 'polymarket',
 *   title: string,
 *   category: string,
 *   yesPrice: number (0-1),
 *   noPrice: number (0-1),
 *   url: string
 * }
 */
export async function fetchPolymarketMarkets() {
    try {
        // Fetching markets directly.
        // We filter for closed=false and limit to 50.
        const response = await fetch(`${BASE_URL}/markets?closed=false&limit=300`);
        if (!response.ok) {
            throw new Error(`Polymarket API error: ${response.statusText}`);
        }
        const data = await response.json();
        console.log('Polymarket Raw Data:', data);

        const markets = [];

        for (const market of data) {
            // Check if it's a binary Yes/No market
            // outcomes and outcomePrices are stringified JSON arrays
            try {
                const outcomes = JSON.parse(market.outcomes);
                if (outcomes.length === 2 && outcomes[0] === 'Yes' && outcomes[1] === 'No') {
                    const outcomePrices = JSON.parse(market.outcomePrices);
                    const yesPrice = parseFloat(outcomePrices[0]);
                    const noPrice = parseFloat(outcomePrices[1]);

                    markets.push({
                        id: market.id,
                        platform: 'polymarket',
                        title: market.question,
                        category: market.groupItemTitle || 'General', // Fallback
                        yesPrice: yesPrice,
                        noPrice: noPrice,
                        url: `https://polymarket.com/event/${market.slug}`
                    });
                }
            } catch (e) {
                // Ignore parsing errors for non-standard markets
                continue;
            }
        }

        return markets;
    } catch (error) {
        console.error('Failed to fetch Polymarket markets:', error);
        return [];
    }
}
