export function totalsFor(rounds, playerIds) { const out=Object.fromEntries(playerIds.map(id=>[id,0])); for(const r of rounds) for(const id of playerIds) out[id]=(out[id]||0)+Number(r.scores[id]||0); return out; }
export function rankPlayers(game, rounds) {
  const totals=totalsFor(rounds,game.participantIds);
  const sorted=game.participantIds.map((id,i)=>({id,name:game.participantNameSnapshots[id]||'Player',score:totals[id],index:i}))
    .sort((a,b)=>game.winningCondition==='lowest' ? a.score-b.score || a.index-b.index : b.score-a.score || a.index-b.index);
  sorted.forEach((p,i)=>{p.rank=i===0?1:(p.score===sorted[i-1].score?sorted[i-1].rank:i+1);});
  return sorted;
}
export function winnersFor(game, rounds) { if (!rounds.length) return []; const ranked=rankPlayers(game,rounds); return ranked.filter(p=>p.rank===1); }
export function caboLosers(game, rounds) { if (!rounds.length) return []; const ranked=rankPlayers({...game,winningCondition:'highest'},rounds); return ranked.filter(p=>p.rank===1); }
export function caboReachedPlayers(game, rounds) {
  if (!game.cabo && game.presetKey!=='cabo') return [];
  const totals=totalsFor(rounds,game.participantIds),threshold=Number(game.targetScore||101);
  return game.participantIds.filter(id=>totals[id]>=threshold).map(id=>({id,name:game.participantNameSnapshots[id]||'Player',score:totals[id]}));
}
export function caboCompletionRound(game, rounds) {
  for(let i=0;i<rounds.length;i++) if(caboReachedPlayers(game,rounds.slice(0,i+1)).length)return i+1;
  return 0;
}
export function falseCaboCall(scores, participantIds, callerId) {
  if (!callerId || !participantIds.includes(callerId)) return false;
  const callerScore=Number(scores[callerId]);
  return participantIds.some(id=>id!==callerId&&Number(scores[id])<=callerScore);
}
export function endingReached(game, rounds) {
  if (!rounds.length) return false;
  if (game.cabo || game.presetKey==='cabo') return caboReachedPlayers(game,rounds).length>0;
  if (game.maximumRounds && rounds.length>=Number(game.maximumRounds)) return true;
  if (game.targetScore && rounds.length) { const t=totalsFor(rounds,game.participantIds); return Object.values(t).some(v=>game.winningCondition==='lowest'?v<=Number(game.targetScore):v>=Number(game.targetScore)); }
  return false;
}
