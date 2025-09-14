import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Using CoinGecko API for more reliable data
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false',
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Transform the data to match the expected format
    const transformedData = data.map(coin => ({
      id: coin.id,
      symbol: coin.symbol.toUpperCase(),
      baseAsset: coin.name,
      price: coin.current_price,
      priceChange: coin.price_change_24h,
      priceChangePercent: coin.price_change_percentage_24h,
      volume: coin.total_volume,
      quoteVolume: coin.total_volume * coin.current_price,
      high: coin.high_24h,
      low: coin.low_24h,
      openPrice: coin.current_price - coin.price_change_24h,
      count: Math.floor(Math.random() * 100000),
      logo: coin.image
    }));

    return NextResponse.json({
      success: true,
      data: transformedData,
      timestamp: new Date().toISOString(),
      source: 'CoinGecko'
    });

  } catch (error) {
    console.error('Error fetching crypto data:', error);
    
    // Return mock data as fallback
    const mockData = [
      { id: 1, symbol: 'BTC', baseAsset: 'Bitcoin', price: 56623.54, priceChange: 815.45, priceChangePercent: 1.45, volume: 35000000000, quoteVolume: 1970000000000, high: 57200, low: 55800, openPrice: 55808.09, count: 85000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png' },
      { id: 1027, symbol: 'ETH', baseAsset: 'Ethereum', price: 4231.89, priceChange: -22.11, priceChangePercent: -0.52, volume: 22000000000, quoteVolume: 93000000000, high: 4300, low: 4180, openPrice: 4254, count: 72000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png' },
      { id: 1839, symbol: 'BNB', baseAsset: 'Binance Coin', price: 632.12, priceChange: 13.45, priceChangePercent: 2.18, volume: 1800000000, quoteVolume: 1140000000, high: 640, low: 620, openPrice: 618.67, count: 45000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1839.png' },
      { id: 5426, symbol: 'SOL', baseAsset: 'Solana', price: 245.67, priceChange: -8.92, priceChangePercent: -3.45, volume: 3200000000, quoteVolume: 785000000, high: 255, low: 238, openPrice: 254.6, count: 38000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/5426.png' },
      { id: 2010, symbol: 'ADA', baseAsset: 'Cardano', price: 2.15, priceChange: 0.02, priceChangePercent: 0.89, volume: 1200000000, quoteVolume: 258000000, high: 2.18, low: 2.12, openPrice: 2.13, count: 32000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/2010.png' },
      { id: 74, symbol: 'DOGE', baseAsset: 'Dogecoin', price: 0.25, priceChange: 0.01, priceChangePercent: 5.67, volume: 800000000, quoteVolume: 200000000, high: 0.26, low: 0.24, openPrice: 0.24, count: 28000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/74.png' },
      { id: 6636, symbol: 'DOT', baseAsset: 'Polkadot', price: 28.45, priceChange: -0.61, priceChangePercent: -2.11, volume: 600000000, quoteVolume: 17100000, high: 29.1, low: 27.9, openPrice: 29.06, count: 25000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/6636.png' },
      { id: 5805, symbol: 'AVAX', baseAsset: 'Avalanche', price: 68.90, priceChange: -1.32, priceChangePercent: -1.89, volume: 500000000, quoteVolume: 34500000, high: 70.2, low: 67.8, openPrice: 70.22, count: 22000, logo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/5805.png' }
    ];

    return NextResponse.json({
      success: true,
      data: mockData,
      timestamp: new Date().toISOString(),
      source: 'Mock Data',
      error: error.message
    });
  }
}