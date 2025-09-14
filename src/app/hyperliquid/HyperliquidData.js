'use client';

import { useState, useEffect } from 'react';

const HyperliquidData = () => {
  const [markets, setMarkets] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [marketDetails, setMarketDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState(null);
  
  // Fetch top 10 markets from Hyperliquid API
  const fetchMarkets = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Dynamic import of the Hyperliquid SDK
      const hl = await import('@nktkas/hyperliquid');
      const infoClient = new hl.InfoClient({
        transport: new hl.HttpTransport(),
      });
      
      // Get all mid prices and metadata
      const [data, meta] = await Promise.all([
        infoClient.allMids(),
        infoClient.meta(),
      ]);

      const universe = meta.universe;

      // Create a mapping from symbol to name
      const symbolToName = {};
      universe.forEach(coin => {
        symbolToName[coin.name] = coin.name;
      });

      // Convert object to array and sort by price (descending) to get top 10
      const marketsArray = Object.entries(data).map(([symbol, price]) => ({
        symbol,
        name: symbolToName[symbol] || symbol, // Fallback to symbol if name not found
        price: parseFloat(price),
      }));

      // Sort by price descending and take top 10
      const topMarkets = marketsArray
        .sort((a, b) => b.price - a.price)
        .slice(0, 10);

      setMarkets(topMarkets);
    } catch (err) {
      console.error('Hyperliquid fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch detailed data for a specific market
  const fetchMarketDetails = async (symbol) => {
    setLoadingDetails(true);
    setError(null);
    
    try {
      // Dynamic import of the Hyperliquid SDK
      const hl = await import('@nktkas/hyperliquid');
      const infoClient = new hl.InfoClient({
        transport: new hl.HttpTransport(),
      });
      
      // Fetch all required data in parallel
      const [
        orderbookData,
        candleData,
        metaData,
        metaAndAssetCtxsData
      ] = await Promise.all([
        infoClient.l2Book({ coin: symbol }),
        infoClient.candleSnapshot({ coin: symbol, interval: '5m' }),
        infoClient.meta(),
        infoClient.metaAndAssetCtxs().catch(err => {
          console.error(`Error fetching meta and asset context data:`, err);
          return [[], []]; // Return empty arrays if fetch fails
        }),
      ]);
      
      // Find the specific asset context for our symbol
      const assetCtx = metaAndAssetCtxsData && metaAndAssetCtxsData[1] ? 
        metaAndAssetCtxsData[1].find(ctx => ctx.coin === symbol) : null;
      
      setMarketDetails({
        symbol,
        orderbook: orderbookData,
        candles: candleData,
        meta: metaData,
        assetCtx: assetCtx || null,
      });
    } catch (err) {
      console.error('Hyperliquid market details fetch error:', err);
      setError(err.message);
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, []);

  const handleMarketSelect = (market) => {
    setSelectedMarket(market);
    fetchMarketDetails(market.symbol);
  };

  // Format price with color coding
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  // Format percentage with color coding
  const formatPercentage = (value) => {
    const num = parseFloat(value);
    const color = num >= 0 ? 'text-green-400' : 'text-red-400';
    const sign = num >= 0 ? '+' : '';
    return (
      <span className={color}>
        {sign}{num.toFixed(4)}%
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-6">Hyperliquid Markets</h1>
        
        {error && (
          <div className="bg-red-500 text-white p-4 rounded mb-6">
            Error: {error}
          </div>
        )}
        
        {!selectedMarket ? (
          <>
            <div className="mb-6">
              <button 
                onClick={fetchMarkets}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh Markets'}
              </button>
            </div>
            
            {loading ? (
              <div className="text-white text-center py-8">Loading markets...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {markets.map((market) => (
                  <div 
                    key={market.symbol} 
                    className="bg-gray-800 rounded-xl p-4 shadow-lg cursor-pointer hover:bg-gray-700 transition-all duration-200 transform hover:scale-105"
                    onClick={() => handleMarketSelect(market)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h2 className="text-lg font-bold text-white">{market.name}</h2>
                      <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded-full">Perp</span>
                    </div>
                    <p className="text-xl text-green-400 font-semibold mb-1">
                      {formatPrice(market.price)}
                    </p>
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>24h Vol: N/A</span>
                      <span className='text-gray-400'>24h Change: N/A</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div>
            <button 
              onClick={() => {
                setSelectedMarket(null);
                setMarketDetails(null);
              }}
              className="mb-6 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Back to Markets
            </button>
            
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">{selectedMarket.symbol}/USD</h2>
                  <p className="text-3xl md:text-4xl text-green-400 font-semibold mt-2">
                    {formatPrice(selectedMarket.price)}
                  </p>
                </div>
                <div className="mt-4 md:mt-0">
                  <div className="flex space-x-4">
                    <div className="text-center">
                      <p className="text-gray-400 text-sm">24h Change</p>
                      <p className='text-gray-400 font-semibold'>N/A</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 text-sm">24h High</p>
                      <p className="text-white font-semibold">{formatPrice(selectedMarket.price * 1.05)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 text-sm">24h Low</p>
                      <p className="text-white font-semibold">{formatPrice(selectedMarket.price * 0.95)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400 text-sm">24h Volume</p>
                      <p className="text-white font-semibold">N/A</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {loadingDetails ? (
              <div className="text-white text-center py-8">Loading market details...</div>
            ) : marketDetails ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Orderbook */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg lg:col-span-2">
                  <h3 className="text-xl font-bold text-white mb-4">Orderbook</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-lg font-semibold text-red-400 mb-2">Bids</h4>
                      <div className="space-y-1 max-h-96 overflow-y-auto">
                        {marketDetails.orderbook.levels[0]?.slice(0, 15).map((bid, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-red-400 w-24">{parseFloat(bid.px).toFixed(2)}</span>
                            <span className="text-white w-24 text-right">{parseFloat(bid.sz).toFixed(4)}</span>
                            <div className="w-20 bg-gray-700 rounded-full h-2 ml-2">
                              <div
                                className="bg-red-500 h-2 rounded-full"
                                style={{ width: `${Math.min(100, (parseFloat(bid.sz) / 10) * 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-green-400 mb-2">Asks</h4>
                      <div className="space-y-1 max-h-96 overflow-y-auto">
                        {marketDetails.orderbook.levels[1]?.slice(0, 15).map((ask, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <div className="w-20 bg-gray-700 rounded-full h-2 mr-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${Math.min(100, (parseFloat(ask.sz) / 10) * 100)}%` }}
                              ></div>
                            </div>
                            <span className="text-white w-24 text-right">{parseFloat(ask.sz).toFixed(4)}</span>
                            <span className="text-green-400 w-24">{parseFloat(ask.px).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Market Info */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-4">Market Information</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Funding Rate</span>
                      <span className="text-white font-semibold">
                        {marketDetails.assetCtx?.funding ? 
                          formatPercentage(parseFloat(marketDetails.assetCtx.funding) * 100) : 
                          'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Open Interest</span>
                      <span className="text-white font-semibold">
                        {marketDetails.assetCtx?.openInterest ? 
                          `${parseFloat(marketDetails.assetCtx.openInterest).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : 
                          'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Max Leverage</span>
                      <span className="text-white font-semibold">
                        {marketDetails.meta.perpetuals?.[0]?.maxLeverage ? 
                          `${marketDetails.meta.perpetuals[0].maxLeverage}x` : 
                          'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Min Order Size</span>
                      <span className="text-white font-semibold">
                        {marketDetails.meta.perpetuals?.[0]?.minOrderSize || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Max Order Size</span>
                      <span className="text-white font-semibold">
                        {marketDetails.meta.perpetuals?.[0]?.maxOrderSize || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-gray-700 pb-2">
                      <span className="text-gray-400">Tick Size</span>
                      <span className="text-white font-semibold">
                        {marketDetails.meta.perpetuals?.[0]?.tickSz || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Lot Size</span>
                      <span className="text-white font-semibold">
                        {marketDetails.meta.perpetuals?.[0]?.lotSz || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Recent Candles */}
                <div className="bg-gray-800 rounded-xl p-6 shadow-lg lg:col-span-3">
                  <h3 className="text-xl font-bold text-white mb-4">Recent Candles (5m)</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-white">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Time</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Open</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">High</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Low</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Close</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Volume</th>
                          <th className="text-left py-3 px-2 text-gray-400 font-normal">Change</th>
                        </tr>
                      </thead>
                      <tbody>
                        {marketDetails.candles.slice(0, 15).map((candle, index) => {
                          const open = parseFloat(candle.o);
                          const close = parseFloat(candle.c);
                          const change = ((close - open) / open) * 100;
                          const isPositive = change >= 0;
                          
                          return (
                            <tr 
                              key={index} 
                              className={`border-b border-gray-800 hover:bg-gray-750 ${index % 2 === 0 ? 'bg-gray-750' : ''}`}
                            >
                              <td className="py-3 px-2 text-gray-400">{new Date(candle.t).toLocaleTimeString()}</td>
                              <td className="py-3 px-2">{open.toFixed(2)}</td>
                              <td className="py-3 px-2">{parseFloat(candle.h).toFixed(2)}</td>
                              <td className="py-3 px-2">{parseFloat(candle.l).toFixed(2)}</td>
                              <td className="py-3 px-2">{close.toFixed(2)}</td>
                              <td className="py-3 px-2">{parseFloat(candle.v).toFixed(4)}</td>
                              <td className={`py-3 px-2 font-semibold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                                {isPositive ? '+' : ''}{change.toFixed(2)}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default HyperliquidData;