const BASE_URL = '/api/kalshi';

/**
 * Fetches active markets from Kalshi.
 * Note: This uses the public elections endpoint which seems to cover most markets,
 * but we might need to adjust if we want non-election markets specifically.
 * 
 * Returns a list of normalized market objects:
 * {
 *   id: string,
 *   platform: 'kalshi',
 *   title: string,
 *   category: string,
 *   yesPrice: number (0-1),
 *   noPrice: number (0-1),
 *   url: string
 * }
 */
export async function fetchKalshiMarkets() {
    try {
        // Fetching markets. Limit to 300 to find more candidates.
        const response = await fetch(`${BASE_URL}/markets?limit=300`);
        if (!response.ok) {
            throw new Error(`Kalshi API error: ${response.statusText}`);
        }
        const data = await response.json();
        console.log('Kalshi Raw Data:', data);

        const markets = data.markets.map(market => ({
            id: market.ticker,
            platform: 'kalshi',
            title: market.title,
            category: market.category,
            yesPrice: market.yes_bid / 100, // Kalshi prices are in cents
            noPrice: market.no_bid / 100,
            url: `https://kalshi.com/markets/${market.ticker}`
        }));
        return markets;
    } catch (error) {
        console.error('Failed to fetch Kalshi markets:', error);
        return [];
    }
}
