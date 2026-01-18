import React from 'react';

export default function OpportunityCard({ opportunity }) {
    const { kalshi, polymarket, arbitrage, score } = opportunity;

    // Format percentage
    const formatPercent = (val) => (val * 100).toFixed(1) + '%';
    const formatPrice = (val) => '$' + val.toFixed(2);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
            <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 leading-tight">
                        {kalshi.title}
                    </h3>
                    <span className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${arbitrage.roi > 5
                        ? 'bg-green-100 text-green-800 ring-1 ring-green-600/20'
                        : 'bg-yellow-100 text-yellow-800'
                        }`}>
                        {arbitrage.roi > 10 && <span>🔥</span>}
                        ROI: {formatPercent(arbitrage.roi / 100)}
                    </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <span>Match Confidence:</span>
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full ${score > 0.8 ? 'bg-green-500' : score > 0.5 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: formatPercent(score) }}
                        />
                    </div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{formatPercent(score)}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Kalshi Side */}
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg">
                        <div className="text-xs font-bold text-indigo-800 dark:text-indigo-400 uppercase mb-1">Kalshi</div>
                        <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                            <span>YES:</span>
                            <span className="font-mono font-bold">{formatPrice(kalshi.yesPrice)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-700 dark:text-gray-300">
                            <span>NO:</span>
                            <span className="font-mono font-bold">{formatPrice(kalshi.noPrice)}</span>
                        </div>
                        <a href={kalshi.url} target="_blank" rel="noreferrer" className="block mt-2 text-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                            View Market &rarr;
                        </a>
                    </div>

                    {/* Polymarket Side */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        <div className="text-xs font-bold text-blue-800 dark:text-blue-400 uppercase mb-1">Polymarket</div>
                        <div className="flex justify-between text-sm mb-1 text-gray-700 dark:text-gray-300">
                            <span>YES:</span>
                            <span className="font-mono font-bold">{formatPrice(polymarket.yesPrice)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-700 dark:text-gray-300">
                            <span>NO:</span>
                            <span className="font-mono font-bold">{formatPrice(polymarket.noPrice)}</span>
                        </div>
                        <a href={polymarket.url} target="_blank" rel="noreferrer" className="block mt-2 text-center text-xs text-blue-600 dark:text-blue-400 hover:underline">
                            View Market &rarr;
                        </a>
                    </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Strategy</div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {arbitrage.type}
                    </p>
                    <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <span>Total Cost:</span>
                        <span className="font-mono">{formatPrice(arbitrage.cost)}</span>
                    </div>
                    <div className={`flex justify-between items-center text-sm font-bold mt-1 ${arbitrage.profit > 0 ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                        <span>Profit:</span>
                        <span className="font-mono text-lg">{formatPrice(arbitrage.profit)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
