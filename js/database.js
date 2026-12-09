const DB_NAME = 'the-card-table';
export const DB_VERSION = 1;
const stores = ['players', 'games', 'rounds', 'presets', 'settings'];
let dbPromise;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('players')) {
        const s = db.createObjectStore('players', { keyPath: 'id' });
        s.createIndex('name', 'name'); s.createIndex('archived', 'archived');
      }
      if (!db.objectStoreNames.contains('games')) {
        const s = db.createObjectStore('games', { keyPath: 'id' });
        s.createIndex('status', 'status'); s.createIndex('startedAt', 'startedAt'); s.createIndex('completedAt', 'completedAt');
      }
      if (!db.objectStoreNames.contains('rounds')) {
        const s = db.createObjectStore('rounds', { keyPath: 'id' });
        s.createIndex('gameId', 'gameId'); s.createIndex('gameRound', ['gameId', 'roundNumber'], { unique: true });
      }
      if (!db.objectStoreNames.contains('presets')) db.createObjectStore('presets', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      request.transaction.objectStore('settings').put({ key: 'schemaVersion', value: DB_VERSION });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

export async function all(store) { const db = await openDB(); return req(db.transaction(store).objectStore(store).getAll()); }
export async function snapshotAll() {
  const db=await openDB(),tx=db.transaction(stores,'readonly'),out={};
  await Promise.all(stores.map(name=>new Promise((resolve,reject)=>{const request=tx.objectStore(name).getAll();request.onsuccess=()=>{out[name]=request.result;resolve();};request.onerror=()=>reject(request.error);}))); 
  return out;
}
export async function get(store, id) { const db = await openDB(); return req(db.transaction(store).objectStore(store).get(id)); }
export async function put(store, value) { const db = await openDB(); return req(db.transaction(store, 'readwrite').objectStore(store).put(value)); }
export async function remove(store, id) { const db = await openDB(); return req(db.transaction(store, 'readwrite').objectStore(store).delete(id)); }
export async function saveRound(game, round) {
  const db = await openDB(); const tx = db.transaction(['games', 'rounds'], 'readwrite');
  tx.objectStore('games').put(game); tx.objectStore('rounds').put(round); return done(tx);
}
export async function startGame(game, participantProfiles) {
  const db = await openDB(); const tx = db.transaction(['players', 'games'], 'readwrite');
  for (const player of participantProfiles) tx.objectStore('players').put(player);
  tx.objectStore('games').put(game); return done(tx);
}
export async function deleteRound(game, roundId) {
  const db = await openDB(); const tx = db.transaction(['games', 'rounds'], 'readwrite');
  tx.objectStore('rounds').delete(roundId); tx.objectStore('games').put(game); return done(tx);
}
export async function completeGame(game) {
  const db = await openDB(); const tx = db.transaction('games', 'readwrite'); tx.objectStore('games').put(game); return done(tx);
}
export async function deleteGame(gameId) {
  const db = await openDB(); const tx = db.transaction(['games', 'rounds'], 'readwrite');
  const index = tx.objectStore('rounds').index('gameId'); index.openCursor(IDBKeyRange.only(gameId)).onsuccess = e => { const c=e.target.result; if(c){c.delete();c.continue();} };
  tx.objectStore('games').delete(gameId); return done(tx);
}
export async function replaceAll(data) {
  const db = await openDB(); const tx = db.transaction(stores, 'readwrite');
  for (const name of stores) tx.objectStore(name).clear();
  for (const name of stores) for (const row of data[name] || []) tx.objectStore(name).put(row);
  return done(tx);
}
function req(request) { return new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);}); }
function done(tx) { return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Database transaction aborted'));}); }
