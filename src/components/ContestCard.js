import React from 'react';

const ContestCard = ({ contest }) => {
  const progressBarColor = contest.progress > 70 ? 'progress-bar-red' : 'progress-bar-green';

  return (
    <div className="contest-card bg-transparent border-2 border-cyan-400 p-6 rounded-3xl w-96 flex-shrink-0 text-white/80">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p>Prize Pool:</p>
          <p className="text-3xl font-bold" style={{ color: '#58BD7D' }}>{contest.prizePool}</p>
        </div>
        <div className="live-indicator font-bold">LIVE</div>
      </div>
      <div className="flex justify-between items-center text-sm mb-4">
        <p><span>Winners:</span> {contest.winners}</p>
      </div>
      <div className="mb-2">
        <p className="font-bold text-lg">{contest.name}</p>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2">
        <div className={`${progressBarColor} h-2.5 rounded-full`} style={{ width: `${contest.progress}%` }}></div>
      </div>
      <div className="flex justify-between text-xs">
        <span>{contest.teamsLeft} teams left</span>
        <span>{contest.totalTeams} teams</span>
      </div>
    </div>
  );
};

export default ContestCard;