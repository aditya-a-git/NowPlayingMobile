// src/services/liveSportsAPI.js
import axios from 'axios';

// IMPORTANT: Insert your TheSportsDB free API key here
const API_KEY = "123"; 
const BASE_URL = "https://www.thesportsdb.com/api/v1/json";

export const fetchLiveMatches = async () => {
  try {
    if (API_KEY === "YOUR_THESPORTSDB_KEY") {
      throw new Error("Missing API Key. Please provide a real key in liveSportsAPI.js");
    }

    // Endpoints array for gathering Today's matches + historical matches to fully populate all tabs natively
    const todayDate = new Date().toISOString().split('T')[0];
    const endpoints = [
      `/eventsday.php?d=${todayDate}`,
      `/eventspastleague.php?id=4328`, // English Premier League (Football)
      `/eventspastleague.php?id=4387`, // NBA (Basketball)
      `/eventspastleague.php?id=4380`, // NHL (Hockey)
      `/eventspastleague.php?id=4370`, // Formula 1
      `/eventspastleague.php?id=4424`, // MLB (Baseball)
      `/eventspastleague.php?id=4614`, // Lega Serie A (Volleyball)
      `/eventspastleague.php?id=4414`, // Super Rugby
      `/eventspastleague.php?id=4314`  // Indian Premier League (Cricket)
    ];

    let allEvents = [];

    // Fetch sequentially to prevent strict Cloudflare "Error 1015" rate limiting from TheSportsDB
    for (const endpoint of endpoints) {
      try {
        const response = await axios.get(`${BASE_URL}/${API_KEY}${endpoint}`);
        if (response.data && response.data.events) {
          allEvents = [...allEvents, ...response.data.events];
        }
        // Small organic delay between requests
        await new Promise(r => setTimeout(r, 200));
      } catch (err) {
        console.warn(`Failed to fetch ${endpoint}. You may be rate limited:`, err.message);
      }
    }
    
    // Deduplicate any overlapping events
    const uniqueEventsMap = new Map();
    allEvents.forEach(e => {
      uniqueEventsMap.set(e.idEvent, e);
    });
    allEvents = Array.from(uniqueEventsMap.values());

    const todayString = todayDate;

    let results = allEvents.map(match => {
      let mappedSport = match.strSport;
      if (mappedSport === 'Soccer') mappedSport = 'Football';
      else if (mappedSport === 'Ice Hockey') mappedSport = 'Hockey';
      else if (mappedSport === 'Motorsport') mappedSport = 'Formula 1';

      const eventDateStr = match.dateEvent || '';
      let matchStatus = 'UPCOMING';
      if (['Match Finished', 'Finished', 'FT'].includes(match.strStatus)) {
        matchStatus = 'FT';
      } else if (eventDateStr && eventDateStr < todayString && match.intHomeScore !== null) {
        matchStatus = 'FT';
      } else if (match.intHomeScore !== null && match.intHomeScore !== "") {
        matchStatus = 'LIVE';
      }

      return {
        id: match.idEvent,
        sport: mappedSport,
        league: match.strLeague,
        team1: { 
          name: match.strHomeTeam, 
          logo: match.strHomeTeamBadge || `https://ui-avatars.com/api/?name=${encodeURIComponent(match.strHomeTeam || 'T1')}&background=1A237E&color=fff`, 
          score: match.intHomeScore 
        },
        team2: { 
          name: match.strAwayTeam, 
          logo: match.strAwayTeamBadge || `https://ui-avatars.com/api/?name=${encodeURIComponent(match.strAwayTeam || 'T2')}&background=FF3D00&color=fff`, 
          score: match.intAwayScore 
        },
        status: matchStatus,
        time: match.strTime || match.strStatus || eventDateStr,
        location: match.strVenue || 'TBD'
      };
    });
    
    return results;

  } catch (error) {
    console.warn("TheSportsDB API Fetch Error: ", error.message);
    throw error;
  }
};
