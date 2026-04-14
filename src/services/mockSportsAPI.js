// src/services/mockSportsAPI.js
export const SPORTS_CATEGORIES = ['All', 'Football', 'Basketball', 'Hockey', 'NBA', 'Formula 1', 'Volleyball'];

const MOCK_MATCHES = [
  {
    id: 'm1',
    sport: 'Football',
    league: 'Premier League',
    team1: { name: 'Arsenal', logo: 'https://ui-avatars.com/api/?name=AR&background=f00&color=fff', score: 2 },
    team2: { name: 'Chelsea', logo: 'https://ui-avatars.com/api/?name=CH&background=00f&color=fff', score: 1 },
    status: 'LIVE',
    time: "72'",
    location: 'Emirates Stadium'
  },
  {
    id: 'm2',
    sport: 'Basketball',
    league: 'NBA',
    team1: { name: 'Lakers', logo: 'https://ui-avatars.com/api/?name=LAL&background=552583&color=FDB927', score: 102 },
    team2: { name: 'Warriors', logo: 'https://ui-avatars.com/api/?name=GSW&background=1D428A&color=ffc72c', score: 98 },
    status: 'LIVE',
    time: "Q4 2:10",
    location: 'Crypto.com Arena'
  },
  {
    id: 'm3',
    sport: 'Formula 1',
    league: 'F1 2026',
    title: 'Monaco Grand Prix',
    status: 'UPCOMING',
    time: "Tomorrow 14:00",
    location: 'Circuit de Monaco'
  },
  {
    id: 'm4',
    sport: 'Hockey',
    league: 'NHL',
    team1: { name: 'Rangers', logo: 'https://ui-avatars.com/api/?name=NYR&background=0038A8&color=fff', score: 3 },
    team2: { name: 'Bruins', logo: 'https://ui-avatars.com/api/?name=BOS&background=000&color=FFB81C', score: 3 },
    status: 'LIVE',
    time: "P3 10:00",
    location: 'Madison Square Garden'
  },
  {
    id: 'm5',
    sport: 'Volleyball',
    league: 'FIVB',
    team1: { name: 'Brazil', logo: 'https://ui-avatars.com/api/?name=BRA&background=009c3b&color=ffdf00', score: 2 },
    team2: { name: 'Italy', logo: 'https://ui-avatars.com/api/?name=ITA&background=009246&color=fff', score: 1 },
    status: 'LIVE',
    time: "Set 4",
    location: 'Maracanãzinho'
  }
];

export const fetchLiveMatches = async (sport) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate real-time score changes randomly
      const liveMatches = MOCK_MATCHES.map(m => {
        if (m.status === 'LIVE' && m.team1.score !== undefined) {
          return {
            ...m,
            team1: { ...m.team1, score: m.team1.score + (Math.random() > 0.8 ? 1 : 0) },
            team2: { ...m.team2, score: m.team2.score + (Math.random() > 0.8 ? 1 : 0) }
          };
        }
        return m;
      });
      
      if (sport && sport !== 'All') {
        resolve(liveMatches.filter(m => m.sport === sport));
      } else {
        resolve(liveMatches);
      }
    }, 800);
  });
};
