import React from 'react';

const TokenCard = ({ token, onAddToTeam }) => {
  const isPositive = token.change.startsWith('+');
  const changeColor = isPositive ? 'text-green-500' : 'text-red-500';

  return (
    <div className="bg-gray-800 p-4 rounded-lg w-64 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gray-700 rounded-full mr-3"></div>
          <div>
            <p className="font-bold">{token.name}</p>
            <p className="text-gray-400">{token.symbol}</p>
          </div>
        </div>
        <div className={`text-lg font-bold ${changeColor}`}>{token.change}</div>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold">{token.price}</p>
      </div>
      <div className="h-16 mt-2 bg-gray-700 rounded">
        {/* Placeholder for the graph */}
      </div>
      <div className="flex justify-between mt-4">
        <button onClick={() => onAddToTeam(token, 'positive')} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">
          Long
        </button>
        <button onClick={() => onAddToTeam(token, 'negative')} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">
          Short
        </button>
      </div>
    </div>
  );
};

export default TokenCard;