import React from 'react';
import { useArbitrage } from './hooks/useArbitrage';
import OpportunityCard from './components/OpportunityCard';
import { RefreshCw, TrendingUp } from 'lucide-react'; // Assuming lucide-react is installed, if not I'll remove icons or install it.

// I'll assume lucide-react is NOT installed yet, so I'll use simple text or install it.
// Actually, I'll install it in the next step to be safe. For now, I'll use text placeholders if icons fail, 
// but standard React code usually imports icons. I'll stick to text to avoid build errors if I forget to install.
// Wait, I can just install it.

function App() {
  const { opportunities, loading, error, refresh } = useArbitrage();
  const [filterMinRoi, setFilterMinRoi] = React.useState(0);
  const [sortBy, setSortBy] = React.useState('roi_high');
  const [darkMode, setDarkMode] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const processedOpportunities = React.useMemo(() => {
    let result = [...opportunities];

    // Filter
    if (filterMinRoi > 0) {
      result = result.filter(o => o.arbitrage.roi >= filterMinRoi);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'roi_high':
          return b.arbitrage.roi - a.arbitrage.roi;
        case 'profit_high':
          return b.arbitrage.profit - a.arbitrage.profit;
        case 'match_high':
          return b.score - a.score;
        default:
          return 0;
      }
    });

    return result;
  }, [opportunities, filterMinRoi, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚡️</span>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-500">
              ArbScanner
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? '🌙' : '☀️'}
            </button>
            <button
              onClick={refresh}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Scanning...' : 'Refresh Data'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2 dark:text-white">Live Arbitrage Opportunities</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Scanning Kalshi and Polymarket for price discrepancies.
            <br />
            <span className="text-sm text-amber-600 bg-amber-50 px-2 py-1 rounded mt-2 inline-block">
              ⚠️ Warning: Prices change rapidly. Verify on exchange before trading.
            </span>
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 flex flex-wrap gap-6 items-center transition-colors duration-200">
          <div className="flex items-center gap-3">
            <label htmlFor="minRoi" className="text-sm font-medium text-gray-700 dark:text-gray-300">Min ROI %:</label>
            <input
              type="number"
              id="minRoi"
              value={filterMinRoi}
              onChange={(e) => setFilterMinRoi(Number(e.target.value))}
              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              min="0"
              step="0.5"
            />
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sortBy" className="text-sm font-medium text-gray-700 dark:text-gray-300">Sort By:</label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            >
              <option value="roi_high">Highest ROI</option>
              <option value="profit_high">Highest Profit ($)</option>
              <option value="match_high">Match Confidence</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            <strong>Error:</strong> {error.message}
          </div>
        )}

        {loading && opportunities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400 mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400">Fetching market data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {processedOpportunities.length > 0 ? (
              processedOpportunities.map((opp, index) => (
                <OpportunityCard key={`${opp.kalshi.id}-${opp.polymarket.id}`} opportunity={opp} />
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400 text-lg">No arbitrage opportunities found.</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Try adjusting filters or refreshing.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
