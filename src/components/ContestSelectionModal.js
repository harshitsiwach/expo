'use client';

import { useState } from 'react';

export default function ContestSelectionModal({ isOpen, onClose, contests, onSelectContest }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Select a Contest</h2>
        <div className="space-y-4">
          {contests.map(contest => (
            <div
              key={contest.id}
              className="p-4 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600"
              onClick={() => onSelectContest(contest.id)}
            >
              <p className="font-bold">{contest.name}</p>
              <p className="text-sm text-gray-400">Prize Pool: {contest.prizePool}</p>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-full"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}