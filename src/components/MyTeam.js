'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { useAppKitAccount } from '@reown/appkit/react';
import { calculateScore } from '../utils/scoring';

const MyTeam = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const { address, isConnected } = useAppKitAccount();

  const handleUpdateScores = async () => {
    setIsUpdating(true);
    try {
      // Check last update time
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/update-prices`);
      const data = await res.json();

      if (data.success && data.last_update) {
        const lastUpdate = new Date(data.last_update);
        const now = new Date();
        const diff = now.getTime() - lastUpdate.getTime();
        const minutes = Math.floor(diff / 60000);

        if (minutes < 2) {
          alert(`Prices were last updated ${minutes} minutes ago. Please wait at least 2 minutes between updates.`);
          setIsUpdating(false);
          return;
        }
      }

      // Proceed with update
      const postRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/update-prices`, { method: 'POST' });
      const postData = await postRes.json();

      if (postData.success) {
        alert('Prices updated successfully!');
        // Optionally, re-fetch team data to show updated scores
        fetchTeamData();
      } else {
        alert(`Failed to update prices: ${postData.message}`);
      }
    } catch (error) {
      console.error('Error updating scores:', error);
      alert('An error occurred while updating scores.');
    } finally {
      setIsUpdating(false);
    }
  };

  const fetchTeamData = async () => {
    if (!isConnected || !address) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select('*')
        .ilike('wallet_address', address)
        .order('created_at', { ascending: false });

      if (teamError) throw teamError;

      if (teamData && teamData.length > 0) {
        const { data: currentPrices, error: pricesError } = await supabase
          .from('current_token_prices')
          .select('token_symbol, current_price');

        if (pricesError) throw pricesError;

        const priceMap = new Map(currentPrices.map(p => [p.token_symbol, p.current_price]));

        const teamsWithTokens = await Promise.all(teamData.map(async (team) => {
          const { data: teamTokensData, error: tokensError } = await supabase
            .from('team_tokens')
            .select('*')
            .eq('team_id', team.id);

          if (tokensError) throw tokensError;

          let totalScore = 0;
          const tokensWithScores = teamTokensData.map(token => {
            const currentPrice = priceMap.get(token.token_symbol) || token.token_price;
            const score = calculateScore(token.token_price, currentPrice, token.prediction);
            totalScore += score;
            return { ...token, score, currentPrice };
          });

          const captain = tokensWithScores.find(token => token.token_symbol === team.captain_token_symbol);
          const viceCaptain = tokensWithScores.find(token => token.token_symbol === team.vice_captain_token_symbol);
          
          if (captain) totalScore += captain.score; // Double points for captain
          if (viceCaptain) totalScore += viceCaptain.score * 0.5; // 1.5x points for vice-captain

          return {
            name: team.team_name,
            totalScore,
            captains: [
              { name: captain?.token_symbol, value: `$${captain?.token_price?.toLocaleString()}`, priceChange: `${(((captain?.currentPrice - captain?.token_price) / captain?.token_price) * 100).toFixed(2)}%` },
              { name: viceCaptain?.token_symbol, value: `$${viceCaptain?.token_price?.toLocaleString()}`, priceChange: `${(((viceCaptain?.currentPrice - viceCaptain?.token_price) / viceCaptain?.token_price) * 100).toFixed(2)}%` }
            ],
            tokens: tokensWithScores.map(token => ({
              name: token.token_symbol,
              value: `$${token.token_price?.toLocaleString()}`,
              change: `${(((token.currentPrice - token.token_price) / token.token_price) * 100).toFixed(2)}%`,
              score: token.score.toFixed(2),
              prediction: token.prediction
            })),
          };
        }));
        setTeams(teamsWithTokens);
      }
    } catch (error) {
      console.error('Error fetching team data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [address, isConnected]);

  if (loading) return <div>Loading team data...</div>;
  if (!isConnected) return <div>Please connect your wallet to view your teams.</div>;
  if (teams.length === 0) return <div>No teams found for this wallet address.</div>;

  return (
    <div className="bg-gray-900 text-white p-8">
      <div className="flex justify-end mb-4">
        <button
          onClick={handleUpdateScores}
          disabled={isUpdating}
          className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-full disabled:bg-gray-600"
        >
          {isUpdating ? 'Updating...' : 'Update Scores'}
        </button>
      </div>
      {teams.map((team, index) => (
        <div key={index} className="mb-8">
          <h2 className="text-3xl font-bold mb-4">{team.name}</h2>
          <div className="border-2 border-cyan-400 rounded-lg p-6">
            <div className="bg-gray-800 rounded-lg p-4 mb-6 flex justify-between items-center">
              <div>
                <div className="text-gray-400">Total Score</div>
                <div className="text-2xl font-bold">{team.totalScore.toFixed(2)}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {team.captains.map((captain, i) => (
                <div key={i} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <span className="text-red-500 mr-2">👑</span>
                    <span>{i === 0 ? 'Captain (2x points)' : 'Vice Captain (1.5x points)'}</span>
                  </div>
                  <div className="text-xl font-bold">{captain.name}</div>
                  <div>{captain.value} <span className={parseFloat(captain.priceChange) >= 0 ? 'text-green-400' : 'text-red-400'}>({captain.priceChange})</span></div>
                </div>
              ))}
            </div>
            <h3 className="text-xl font-bold mb-4">Tokens ({team.tokens.length})</h3>
            <div className="grid grid-cols-5 gap-4 mb-6">
              {team.tokens.map((token, i) => (
                <div key={i} className="bg-gray-800 rounded-lg p-4 text-center">
                  <div className="w-12 h-12 bg-white rounded-full mx-auto mb-2"></div>
                  <div className="font-bold">{token.name}</div>
                  <div>{token.value} <span className={parseFloat(token.change) >= 0 ? 'text-green-400' : 'text-red-400'}>({token.change})</span></div>
                  <div className={token.prediction === 'positive' ? 'text-green-400' : 'text-red-400'}>
                    {token.prediction}
                  </div>
                  <div className="text-cyan-400 font-bold mt-2">Score: {token.score}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyTeam;