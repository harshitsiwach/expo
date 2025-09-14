# hyperliquid api structure

Favorite: No
Keys: Inbox
Created: September 8, 2025
Edited: September 8, 2025 10:28 AM
Archive: No
Pin: No

```solidity
Here’s a **comprehensive README for Hyperliquid integration**—including requested API endpoints, sample request/response structures (outcomes), and an optimal UI structure you should follow:

***

## Hyperliquid API Integration Guide

### Overview

This guide details how to fetch and display free, public market data for the top 10 markets on Hyperliquid, including prices, orderbooks, charts, and market analytics.  
All API calls are POST requests to:  
`https://api.hyperliquid.xyz/info`  
Content-Type: `application/json`

No authentication is required for public market data.

***

### What Data Can Be Displayed

Fetch and show the following for each market (e.g., BTC, ETH, SOL, etc.):

- **Asset Name** (symbol)
- **Current Price** (mid price)
- **Market Type** (perpetual or spot)
- **Orderbook (L2 snapshot)**: top 20 bids/asks with price and size
- **Recent Trades**: price, size, time, direction (if available)
- **Candlestick/Chart Data**: OHLCV for 1m, 5m, 1h, 1d, etc.
- **Market Meta Info**: min/max order size, tick/lot size, leverage
- **Funding Rate** (for perps)
- **Open Interest**

***

### How To Fetch Top 10 Markets & All Info

#### 1. Get All Mid Prices (Choose Top 10 Markets)

**Request:**
```json
{ "type": "allMids" }
```
**Response:**
```json
{
  "BTC": "69150.78",
  "ETH": "3895.22",
  ...
}
```
Pick your top 10 markets here by symbol or price/volume.

***

#### 2. For Each Top Market (replace "BTC" as needed):

**A. L2 Orderbook**
```json
{ "type": "l2Book", "coin": "BTC" }
```
**Response:**
```json
{
  "coin": "BTC",
  "time": 1754450974231,
  "levels": [
    [
      { "px": "113377.0", "sz": "7.6699", "n": 17 },
      { "px": "113376.0", "sz": "4.13714", "n": 8 }
    ],
    [
      { "px": "113397.0", "sz": "0.11543", "n": 3 }
    ]
  ]
}
```
- `levels`: bids; `levels`: asks; each entry is `{ "px": price, "sz": size, "n": orderCount }`[1]

***

**B. Candlestick/Chart Data**
```json
{
  "type": "candleSnapshot",
  "req": { "coin": "BTC", "interval": "5m" }
}
```
**Response:**
```json
[
  {
    "T": 1681924499999,
    "c": "29258.0",
    "h": "29309.0",
    "i": "5m",
    "l": "29250.0",
    "n": 189,
    "o": "29295.0",
    "s": "BTC",
    "t": 1681923600000,
    "v": "0.98639"
  },
  ...
]
```

***

**C. Market Meta Info**
```json
{ "type": "meta", "coin": "BTC" }
```
**Response:**
```json
{
  "perpetuals": [
    {
      "name": "BTC",
      "szDecimals": 3,
      "minOrderSize": "0.001",
      "maxOrderSize": "1000",
      "tickSz": "0.5",
      "lotSz": "0.001",
      "maxLeverage": "50",
      ...
    }
  ]
}
```

***

**D. Funding Rate**
```json
{"type": "fundingRates", "coins": ["BTC"]}
```
**Response:**
```json
{
  "BTC": {
    "rate": "0.0000622",
    "time": 1754450974231
  }
}
```

***

**E. Open Interest**
```json
{"type": "openInterests", "coins": ["BTC"]}
```
**Response:**
```json
{
  "BTC": {
    "oi": "235.12",
    "nextFundingTime": 1754453774231
  }
}
```

***

### UI Structure to Follow

#### **Markets Home/List**
- Show: Symbol, Current Price, 24h Change (from candles), Volume, Type (perp/spot)

#### **Market Detail / Trading Screen**
- **Header:** Symbol, Price
- **Chart:** Candlestick chart (user-selectable interval)
- **Orderbook:** L2 Depth (top bids/asks with price/size)
- **Recent Trades**: List or streaming (if implemented)
- **Market Stats:** Funding Rate, Open Interest, Meta Info (min/max, leverage, tick/lot size)
- **Tabs/Sections:** Overview, Depth, Trades, Info

**Each API field and response shown above maps directly to a widget or data-point in this UI structure.**

***

### Additional Notes

- All fields are JSON strings unless otherwise documented.
- Parse numerical fields as numbers for calculations/charting.
- For real-time, update orderbook/price widgets with polling or websockets (if available).
- User-specific features (orders, fills, PnL) need wallet authentication and are not covered here.

***

With this README, your model and developers can confidently fetch all supported Hyperliquid public data, know the expected response shapes, and build a UI that presents this data clearly and interactively to end users!

[1](comet://newtab/)
```