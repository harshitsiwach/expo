'use client';

import { useState, useEffect } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function TeamSelectionPanel({
  isOpen,
  onClose,
  selectedTokens,
  teamName,
  setTeamName,
  onDone,
  onRemoveToken,
}) {
  const [removingToken, setRemovingToken] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 500); // Match animation duration
  };

  const handleRemove = (token) => {
    setRemovingToken(token);
    setTimeout(() => {
      onRemoveToken(token);
      setRemovingToken(null);
    }, 300);
  };

  const animationClass = isClosing ? 'translate-x-full' : 'translate-x-0';

  return (
    <div
      className={`fixed top-0 right-0 h-full w-96 bg-gray-800/50 backdrop-blur-lg text-white p-8 shadow-[0_10px_50px_rgba(0,0,0,0.5)] z-40 transform transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] rounded-tl-4xl rounded-bl-4xl ${animationClass} ${!isOpen && 'pointer-events-none'}`}
      style={{ top: '6rem' }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Team Selection</h2>
        <button onClick={handleClose} className="text-white text-3xl transition-all duration-300 hover:text-red-500 hover:scale-110">&times;</button>
      </div>
      <div className="mb-6">
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="Enter Team Name"
          className="w-full p-3 bg-gray-700 rounded-full"
        />
      </div>
      <div className="mb-6 relative">
        <input
          type="text"
          placeholder="Search Coin"
          className="w-full p-3 pl-10 bg-gray-700 rounded-full transition-all duration-300 focus:pl-4"
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
        />
        <MagnifyingGlassIcon
          className={`absolute top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400 transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${isSearchFocused ? 'left-[calc(100%-2.25rem)]' : 'left-3'}`}
        />
      </div>
      <div className="space-y-2">
        {selectedTokens.map((token) => (
          <div
            key={token.symbol}
            className={`flex items-center justify-between bg-gray-700 p-2 rounded-full team-selection-item ${
              removingToken === token ? 'remove-animation' : ''
            }`}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-600 rounded-full mr-2"></div>
              <div>
                <p className="font-bold">{token.name}</p>
                <p className="text-sm text-gray-400">{token.symbol}</p>
              </div>
            </div>
            <div className="group relative">
              <button
                className={`pill-button text-xs py-1 px-3 ${
                  token.trade === 'positive'
                    ? 'pill-button-green glowing-button-green'
                    : 'pill-button-red glowing-button-red'
                }`}
              >
                {token.trade === 'positive' ? 'Long' : 'Short'}
              </button>
              <div
                className="absolute inset-0 flex items-center justify-center bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer text-xs hover:shadow-lg hover:shadow-red-500/50"
                onClick={() => handleRemove(token)}
              >
                Remove
              </div>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={onDone}
        className="w-full mt-6 glowing-button-blue text-white font-bold py-3 px-4 rounded-full text-lg"
      >
        Done
      </button>
    </div>
  );
}