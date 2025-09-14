'use client';

import { useState, useEffect } from 'react';

export default function CaptainSelectionModal({ isOpen, onClose, selectedTokens, onProceed }) {
  const [captain, setCaptain] = useState(null);
  const [viceCaptain, setViceCaptain] = useState(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 300);
  };

  const handleSave = () => {
    const captainToken = selectedTokens.find(t => t.symbol === captain.symbol);
    const viceCaptainToken = selectedTokens.find(t => t.symbol === viceCaptain.symbol);
    captainToken.isCaptain = true;
    viceCaptainToken.isViceCaptain = true;
    setIsClosing(true);
    setTimeout(onProceed, 300);
  };

  const handleTokenClick = (token) => {
    if (captain && captain.symbol === token.symbol) {
      setCaptain(null);
      return;
    }
    if (viceCaptain && viceCaptain.symbol === token.symbol) {
      setViceCaptain(null);
      return;
    }

    if (!captain) {
      setCaptain(token);
    } else if (!viceCaptain) {
      setViceCaptain(token);
    } else {
      setViceCaptain(captain);
      setCaptain(token);
    }
  };

  const isSaveDisabled = !captain || !viceCaptain;

  return (
    <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'} ${!isOpen && 'pointer-events-none'}`}>
      <div
        className={`bg-gray-800/50 backdrop-blur-lg text-white p-8 rounded-3xl shadow-2xl w-full max-w-3xl border border-gray-700 ${isClosing ? 'modal-content-exit' : 'modal-content-enter'}`}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-3xl font-bold">Choose Your Captains</h2>
          <button onClick={handleClose} className="text-white text-4xl transition-all duration-300 hover:text-red-500 hover:scale-110">&times;</button>
        </div>
        <p className="text-gray-300 mb-6">Captain gets 2x points, Vice Captain gets 1.5x points. Click a token to select it as Captain, click another to select as Vice-Captain.</p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          {selectedTokens.map((token) => (
            <div
              key={token.symbol}
              onClick={() => handleTokenClick(token)}
              className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative border-2 ${
                captain && captain.symbol === token.symbol ? 'border-red-500 shadow-[0_0_15px_rgba(255,66,66,0.7)]' :
                viceCaptain && viceCaptain.symbol === token.symbol ? 'border-blue-500 shadow-[0_0_15px_rgba(0,221,255,0.7)]' :
                'border-gray-700 hover:border-gray-500'
              } bg-gray-900/50`}
            >
              {captain && captain.symbol === token.symbol && (
                <div className="absolute top-2 right-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">C</div>
              )}
              {viceCaptain && viceCaptain.symbol === token.symbol && (
                <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">VC</div>
              )}
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full mr-3"></div>
                <div>
                  <p className="font-bold text-lg">{token.name}</p>
                  <p className="text-sm text-gray-400">{token.symbol}</p>
                </div>
              </div>
              <p className={`text-lg font-bold ${token.trade === 'positive' ? 'text-green-400' : 'text-red-400'}`}>
                {token.trade === 'positive' ? 'Long' : 'Short'}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaveDisabled}
            className={`py-3 px-8 rounded-full font-bold text-lg transition-all duration-300 ${
              isSaveDisabled 
                ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                : 'glowing-button-green text-white'
            }`}
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
}