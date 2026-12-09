import { snapshotAll, replaceAll, DB_VERSION } from './database.js';
export async function exportBackup() {
  const data=await snapshotAll();
  return {app:'The Card Table',schemaVersion:DB_VERSION,exportedAt:new Date().toISOString(),...data};
}
export function validateBackup(data) {
  if(!data||data.app!=='The Card Table'||!Number.isInteger(data.schemaVersion)||data.schemaVersion<1||data.schemaVersion>DB_VERSION)throw new Error('This file is not a compatible Card Table backup.');
  for(const key of ['players','games','rounds','presets','settings'])if(!Array.isArray(data[key]))throw new Error(`Backup is missing its ${key} records.`);
  const ids=new Set(data.players.map(p=>p.id));
  if(ids.size!==data.players.length||data.players.some(p=>typeof p.id!=='string'||!p.id||typeof p.name!=='string'||!p.createdAt))throw new Error('The backup contains invalid player records.');
  const gameIds=new Set(data.games.map(g=>g.id));
  if(gameIds.size!==data.games.length||data.games.some(g=>typeof g.id!=='string'||!['active','completed','abandoned'].includes(g.status)||!Array.isArray(g.participantIds)||g.participantIds.length<2||new Set(g.participantIds).size!==g.participantIds.length||g.participantIds.some(id=>!ids.has(id))||!g.participantNameSnapshots||typeof g.participantNameSnapshots!=='object'))throw new Error('The backup contains invalid player or game records.');
  const roundIds=new Set(data.rounds.map(r=>r.id));
  if(roundIds.size!==data.rounds.length||data.rounds.some(r=>typeof r.id!=='string'||!gameIds.has(r.gameId)||!Number.isInteger(r.roundNumber)||r.roundNumber<1||!r.scores||typeof r.scores!=='object'||Object.values(r.scores).some(v=>!Number.isFinite(Number(v)))))throw new Error('The backup contains invalid round records.');
  return true;
}
export async function importBackup(data) { validateBackup(data); await replaceAll(data); }
