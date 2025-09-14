'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import { calculateScore } from '../utils/scoring';

const Ranking = () => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRankings = async () => {
      setLoading(true);
      try {
        // Check last update time and update if necessary
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/update-prices`);
        const data = await res.json();

        if (data.success && data.last_update) {
          const lastUpdate = new Date(data.last_update);
          const now = new Date();
          const diff = now.getTime() - lastUpdate.getTime();
          const minutes = Math.floor(diff / 60000);

          if (minutes > 10) {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/update-prices`, { method: 'POST' });
          }
        } else {
          // If no last_update time, force update
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/update-prices`, { method: 'POST' });
        }

        // Fetch all teams and their tokens
        const { data: teams, error: teamsError } = await supabase
          .from('teams')
          .select(`
            *,
            team_tokens (
              *
            )
          `);

        if (teamsError) throw teamsError;

        // Fetch current prices
        const { data: currentPrices, error: pricesError } = await supabase
          .from('current_token_prices')
          .select('token_symbol, current_price');

        if (pricesError) throw pricesError;
        const priceMap = new Map(currentPrices.map(p => [p.token_symbol, p.current_price]));

        // Calculate scores for each team
        const teamsWithScores = teams.map(team => {
          let totalScore = 0;
          team.team_tokens.forEach(token => {
            const currentPrice = priceMap.get(token.token_symbol) || token.token_price;
            const score = calculateScore(token.token_price, currentPrice, token.prediction);
            totalScore += score;
            if (token.token_symbol === team.captain_token_symbol) totalScore += score;
            if (token.token_symbol === team.vice_captain_token_symbol) totalScore += score * 0.5;
          });
          return { ...team, totalScore };
        });

        // Sort teams by score
        teamsWithScores.sort((a, b) => b.totalScore - a.totalScore);

        setRankings(teamsWithScores);
      } catch (error) {
        console.error('Error fetching rankings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, []);

  if (loading) {
    return <div>Loading rankings...</div>;
  }

  return (
    <div className="bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold mb-8 text-center">Leaderboard</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-gray-800 rounded-lg">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-700">
              <th className="p-4">Rank</th>
              <th className="p-4">Team Name</th>
              <th className="p-4">Wallet Address</th>
              <th className="p-4">Score</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((team, index) => (
              <tr key={team.id} className="border-b border-gray-700 hover:bg-gray-700">
                <td className="p-4">{index + 1}</td>
                <td className="p-4">{team.team_name}</td>
                <td className="p-4">{`${team.wallet_address.slice(0, 6)}...${team.wallet_address.slice(-4)}`}</td>
                <td className="p-4 font-bold text-cyan-400">{team.totalScore.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Ranking;