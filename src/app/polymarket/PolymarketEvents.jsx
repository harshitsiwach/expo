import React, { useState, useEffect } from 'react';
import { RefreshCw, TrendingUp, Calendar, Users, DollarSign, ExternalLink, AlertCircle } from 'lucide-react';

// Complete Polymarket API integration and component in one file
const POLYMARKET_API_BASE = '/api/polymarket';

// API Service Class
class PolymarketAPI {
  constructor() {
    this.baseURL = POLYMARKET_API_BASE;
  }

  async fetchEvents(options = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (options.limit) queryParams.append('limit', options.limit);
      if (options.offset) queryParams.append('offset', options.offset);
      if (options.order) queryParams.append('order', options.order);
      if (options.ascending !== undefined) queryParams.append('ascending', options.ascending);
      if (options.active !== undefined) queryParams.append('active', options.active);
      if (options.closed !== undefined) queryParams.append('closed', options.closed);
      if (options.archived !== undefined) queryParams.append('archived', options.archived);
      if (options.minLiquidity) queryParams.append('min_liquidity', options.minLiquidity);
      if (options.maxLiquidity) queryParams.append('max_liquidity', options.maxLiquidity);
      if (options.minVolume) queryParams.append('min_volume', options.minVolume);
      if (options.maxVolume) queryParams.append('max_volume', options.maxVolume);
      if (options.tagId) queryParams.append('tag_id', options.tagId);
      if (options.tagSlug) queryParams.append('tag_slug', options.tagSlug);

      const url = `${this.baseURL}?${queryParams.toString()}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
      
    } catch (error) {
      console.error('Error fetching Polymarket events:', error);
      throw error;
    }
  }

  async fetchEventMarkets(eventId) {
    try {
      const url = `/api/polymarket/markets/slug?event=${eventId}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
      
    } catch (error) {
      console.error('Error fetching event markets:', error);
      throw error;
    }
  }
}

// Main Component
const PolymarketEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('active');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventMarkets, setEventMarkets] = useState([]);
  const [loadingMarkets, setLoadingMarkets] = useState(false);

  const api = new PolymarketAPI();

  const fetchEvents = async (filterType = 'active') => {
    setLoading(true);
    setError(null);
    
    try {
      let options = {
        limit: 12,
        order: 'volume24hr',
        ascending: false
      };

      if (filterType === 'active') {
        options.active = true;
        options.archived = false;
      } else if (filterType === 'ending-soon') {
        options.active = true;
        options.order = 'end_date_iso';
        options.ascending = true;
      } else if (filterType === 'high-volume') {
        options.minVolume = 1000;
        options.order = 'volume24hr';
      } else if (filterType === 'politics') {
        options.tagSlug = 'politics';
        options.active = true;
      } else if (filterType === 'sports') {
        options.tagSlug = 'sports';
        options.active = true;
      }

      const data = await api.fetchEvents(options);
      setEvents(data || []);
    } catch (err) {
      setError(`Failed to fetch events: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventMarkets = async (eventId) => {
    setLoadingMarkets(true);
    try {
      const markets = await api.fetchEventMarkets(eventId);
      setEventMarkets(markets || []);
    } catch (err) {
      console.error('Failed to fetch event markets:', err);
      setEventMarkets([]);
    } finally {
      setLoadingMarkets(false);
    }
  };

  useEffect(() => {
    fetchEvents(filter);
  }, [filter]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No date';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid date';
    }
  };

  const formatVolume = (volume) => {
    if (!volume || volume === 0) return '$0';
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `$${(volume / 1000).toFixed(1)}K`;
    return `$${volume.toFixed(0)}`;
  };

  const getEventUrl = (eventSlug) => {
    return `https://polymarket.com/event/${eventSlug}`;
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
    fetchEventMarkets(event.id);
  };

  const EventCard = ({ event }) => (
    <div 
      className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer hover:scale-105"
      onClick={() => handleEventClick(event)}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1 mr-2">
          {event.title || 'Untitled Event'}
        </h3>
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            event.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}>
            {event.active ? 'Active' : 'Inactive'}
          </span>
          {event.slug && (
            <a 
              href={getEventUrl(event.slug)} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 p-1"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
      
      {event.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {event.description}
        </p>
      )}
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center text-gray-500">
          <Calendar className="w-4 h-4 mr-2" />
          <span>Ends: {formatDate(event.end_date_iso)}</span>
        </div>
        <div className="flex items-center text-gray-500">
          <DollarSign className="w-4 h-4 mr-2" />
          <span>Volume: {formatVolume(event.volume)}</span>
        </div>
        <div className="flex items-center text-gray-500">
          <Users className="w-4 h-4 mr-2" />
          <span>Markets: {event.markets_count || 0}</span>
        </div>
        <div className="flex items-center text-gray-500">
          <TrendingUp className="w-4 h-4 mr-2" />
          <span>24h Vol: {formatVolume(event.volume24hr)}</span>
        </div>
      </div>
      
      {event.tags && event.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {event.tags.slice(0, 3).map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {tag.label}
            </span>
          ))}
          {event.tags.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              +{event.tags.length - 3} more
            </span>
          )}
        </div>
      )}
    </div>
  );

  const MarketCard = ({ market }) => (
    <div className="bg-gray-50 rounded-lg p-4 border">
      <h4 className="font-medium text-gray-900 mb-2">{market.question}</h4>
      <div className="flex justify-between items-center text-sm text-gray-600">
        <span>Volume: {formatVolume(market.volume)}</span>
        {market.outcomes && market.outcomes.length > 0 && (
          <span>Price: {(market.outcomes[0].price * 100).toFixed(1)}¢</span>
        )}
      </div>
    </div>
  );

  const EventModal = () => (
    selectedEvent && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h2>
              <button 
                onClick={() => setSelectedEvent(null)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            {selectedEvent.description && (
              <p className="text-gray-600 mb-6">{selectedEvent.description}</p>
            )}
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{formatVolume(selectedEvent.volume)}</div>
                <div className="text-sm text-gray-500">Total Volume</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{selectedEvent.markets_count || 0}</div>
                <div className="text-sm text-gray-500">Markets</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{formatVolume(selectedEvent.volume24hr)}</div>
                <div className="text-sm text-gray-500">24h Volume</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-orange-600">{formatDate(selectedEvent.end_date_iso)}</div>
                <div className="text-sm text-gray-500">Ends</div>
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-3">Markets</h3>
              {loadingMarkets ? (
                <div className="flex justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : eventMarkets.length > 0 ? (
                <div className="grid gap-3">
                  {eventMarkets.slice(0, 5).map((market) => (
                    <MarketCard key={market.id} market={market} />
                  ))}
                  {eventMarkets.length > 5 && (
                    <div className="text-center text-gray-500 text-sm">
                      +{eventMarkets.length - 5} more markets
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                  No markets found for this event
                </div>
              )}
            </div>
            
            {selectedEvent.slug && (
              <div className="text-center">
                <a 
                  href={getEventUrl(selectedEvent.slug)} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  View on Polymarket <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  );

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Polymarket Events
        </h1>
        <p className="text-gray-600 mb-6">Live prediction market events from Polymarket</p>
        
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'active', label: 'Active Events' },
              { key: 'ending-soon', label: 'Ending Soon' },
              { key: 'high-volume', label: 'High Volume' },
              { key: 'politics', label: 'Politics' },
              { key: 'sports', label: 'Sports' }
            ].map((filterOption) => (
              <button
                key={filterOption.key}
                onClick={() => setFilter(filterOption.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === filterOption.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border'
                }`}
              >
                {filterOption.label}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => fetchEvents(filter)}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 animate-pulse">
              <div className="h-4 bg-gray-300 rounded mb-4"></div>
              <div className="h-3 bg-gray-300 rounded mb-2"></div>
              <div className="h-3 bg-gray-300 rounded mb-4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-3 bg-gray-300 rounded"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
                <div className="h-3 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.length > 0 ? (
            events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No events found for the selected filter.</p>
            </div>
          )}
        </div>
      )}

      <EventModal />
    </div>
  );
};

export default PolymarketEvents;