import React, { useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const TokensTable = ({ tokens, onAddToTeam, isPanelOpen }) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <div
      className="bg-gray-900 text-white p-6 rounded-lg transition-all duration-300 ease-in-out"
      style={{ width: isPanelOpen ? 'calc(100% - 16rem)' : '100%' }}
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Choose Your Token</h2>
          <p className="text-gray-400">The overall market gets 2x points. Vice Captain gets 1.5x points</p>
        </div>
        <button className="text-blue-400 hover:text-blue-300">See All Coins</button>
      </div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-4">
          {['View All', 'Metaverse', 'Entertainment', 'Energy', 'NFT', 'Gaming', 'Music'].map(filter => (
            <button key={filter} className="bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full">
              {filter}
            </button>
          ))}
        </div>
        <div className="w-1/4 relative">
          <input
            type="text"
            placeholder="Search Coin"
            className="w-full bg-gray-800 p-3 pl-10 rounded-full transition-all duration-300 focus:pl-4"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          <MagnifyingGlassIcon
            className={`absolute top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${isSearchFocused ? 'left-[calc(100%-2rem)]' : 'left-3'}`}
          />
        </div>
      </div>
      <table className="w-full">
        <thead>
          <tr className="text-left text-gray-400">
            <th className="p-3 w-1/12">#</th>
            <th className="p-3 w-3/12">Name</th>
            <th className="p-3 w-2/12">Last Price</th>
            <th className="p-3 w-2/12">24h %</th>
            <th className="p-3 w-2/12">Last 7 Days</th>
            <th className="p-3 w-2/12">Add To Team</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((token, index) => (
            <tr key={index} className="border-b border-gray-800">
              <td className="p-3">{index + 1}</td>
              <td className="p-3 flex items-center">
                <img src={token.logo} alt={token.name} className="w-8 h-8 rounded-full mr-3" />
                <span>{token.name}</span>
                <span className="text-gray-400 ml-2">{token.symbol}</span>
              </td>
              <td className="p-3">{token.price}</td>
              <td className={`p-3 ${token.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{token.change}</td>
              <td className="p-3">
                <div className="h-8 w-24 bg-gray-700 rounded"></div>
              </td>
              <td className="p-3 space-x-6">
                <button
                  onClick={() => onAddToTeam(token, 'negative')}
                  className="pill-button pill-button-red glowing-button-red"
                >
                  Short
                </button>
                <button
                  onClick={() => onAddToTeam(token, 'positive')}
                  className="pill-button pill-button-green glowing-button-green"
                >
                  Long
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TokensTable;
