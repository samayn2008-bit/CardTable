import { all } from './database.js';
import { winnersFor, rankPlayers, falseCaboCall } from './scoring.js';
export async function playerStats() {
  const [players,games,rounds]=await Promise.all([all('players'),all('games'),all('rounds')]);
  return players.map(player=>{
    const played=games.filter(g=>g.status==='completed'&&g.participantIds.includes(player.id));
    const relevant=played.map(g=>({game:g,rounds:rounds.filter(r=>r.gameId===g.id)})).sort((a,b)=>new Date(b.game.completedAt)-new Date(a.game.completedAt));
    let wins=0,ties=0,streak=0,longest=0,stillStreak=true;
    for(const {game,rounds:rs} of relevant){const ws=winnersFor(game,rs).map(w=>w.id);if(ws.length>1&&ws.includes(player.id))ties++;if(ws.length===1&&ws[0]===player.id){wins++;if(stillStreak)streak++;longest++;}else{stillStreak=false;longest=0;} if(longest>player._longest)player._longest=longest;}
    const freq={}; for(const {game} of relevant)freq[game.name]=(freq[game.name]||0)+1;
    const favorite=Object.entries(freq).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
    const falseCaboCalls=relevant.filter(({game})=>game.presetKey==='cabo').flatMap(({game,rounds:rs})=>rs.filter(r=>r.caboCallerId===player.id&&falseCaboCall(r.scores,game.participantIds,r.caboCallerId))).length;
    return {...player,played:played.length,wins,ties,losses:played.length-wins-ties,winPct:played.length?Math.round(wins/played.length*100):0,streak,longest:Math.max(player._longest||0,0),favorite,falseCaboCalls,recent:relevant.slice(0,8).map(({game,rounds:rs})=>({game,winnerIds:winnersFor(game,rs).map(w=>w.id),rank:rankPlayers(game,rs).find(p=>p.id===player.id)?.rank}))};
  });
}
export function h2h(a,b,games,rounds) {
  const shared=games.filter(g=>g.status==='completed'&&g.participantIds.includes(a)&&g.participantIds.includes(b));let aheadA=0,aheadB=0,ties=0;
  for(const g of shared){const rs=rounds.filter(r=>r.gameId===g.id),r=rankPlayers(g,rs),ra=r.find(p=>p.id===a)?.rank,rb=r.find(p=>p.id===b)?.rank;if(ra<rb)aheadA++;else if(rb<ra)aheadB++;else ties++;}
  return {count:shared.length,aheadA,aheadB,ties};
}
