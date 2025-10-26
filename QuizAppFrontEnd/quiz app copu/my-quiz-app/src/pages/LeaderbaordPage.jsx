import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import '../styles/leaderboard.css'; // Import the new CSS

export default function LeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || !userInfo.token) {
          throw new Error('You must be logged in to view the leaderboard.');
        }

        const response = await fetch('http://localhost:4000/api/leaderboard/top', {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch leaderboard data.');
        }

        const data = await response.json();
        setLeaderboardData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <>
      <Header />
      <main className="leaderboard-container">
        <h1>Leaderboard</h1>
        {loading && <p className="leaderboard-loading">Loading...</p>}
        {error && <p className="leaderboard-loading">{error}</p>}
        {!loading && !error && (
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>XP</th>
              </tr>
            </thead>
            <tbody>
              {leaderboardData.map((user) => (
                <tr key={user.rank}>
                  <td>#{user.rank}</td>
                  <td>{`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Anonymous'}</td>
                  <td>{user.xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  );
}