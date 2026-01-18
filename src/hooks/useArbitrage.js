import { useState, useEffect } from 'react';
import { fetchKalshiMarkets } from '../services/kalshi';
import { fetchPolymarketMarkets } from '../services/polymarket';
import { matchMarkets } from '../utils/matcher';

export function useArbitrage() {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [kalshiData, polymarketData] = await Promise.all([
                fetchKalshiMarkets(),
                fetchPolymarketMarkets()
            ]);

            console.log('Fetched Kalshi:', kalshiData.length);
            console.log('Fetched Polymarket:', polymarketData.length);

            const matches = matchMarkets(kalshiData, polymarketData);
            console.log('Matches found:', matches.length);

            const arbs = matches.map(match => {
                const { kalshi, polymarket } = match;

                // Check for arbitrage:
                // 1. Buy YES on Kalshi, Buy NO on Polymarket
                // Cost = K_Yes + P_No. If < 1, profit!
                const strategy1Cost = kalshi.yesPrice + polymarket.noPrice;
                const strategy1Profit = 1 - strategy1Cost;

                // 2. Buy NO on Kalshi, Buy YES on Polymarket
                // Cost = K_No + P_Yes. If < 1, profit!
                const strategy2Cost = kalshi.noPrice + polymarket.yesPrice;
                const strategy2Profit = 1 - strategy2Cost;

                let bestStrategy = null;
                if (strategy1Profit > 0) {
                    bestStrategy = {
                        type: 'Buy YES on Kalshi, NO on Polymarket',
                        profit: strategy1Profit,
                        roi: (strategy1Profit / strategy1Cost) * 100,
                        cost: strategy1Cost
                    };
                } else if (strategy2Profit > 0) {
                    bestStrategy = {
                        type: 'Buy NO on Kalshi, YES on Polymarket',
                        profit: strategy2Profit,
                        roi: (strategy2Profit / strategy2Cost) * 100,
                        cost: strategy2Cost
                    };
                }

                return {
                    ...match,
                    arbitrage: bestStrategy || {
                        type: 'No Arbitrage',
                        profit: Math.max(strategy1Profit, strategy2Profit),
                        roi: Math.max((strategy1Profit / strategy1Cost) * 100, (strategy2Profit / strategy2Cost) * 100),
                        cost: Math.min(strategy1Cost, strategy2Cost)
                    }
                };
            });

            // Sort by ROI
            arbs.sort((a, b) => b.arbitrage.roi - a.arbitrage.roi);



            setOpportunities(arbs);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return { opportunities, loading, error, refresh: fetchData };
}
