import { esc } from './utils.js';
import { totalsFor } from './scoring.js';
import { falseCaboCall } from './scoring.js';
const strokes=['#191919','#726B60','#A69D8E','#4B4944','#C3BBAE','#878176','#302E2A','#D0C8BA'];
export function progressionSVG(game,rounds,focus='') {
  if(!rounds.length)return '<div class="empty-chart">Score progression will appear after the first round.</div>';
  const ids=game.participantIds,n=rounds.length+1,w=640,h=220,pad={l:38,r:18,t:16,b:30};let running=Object.fromEntries(ids.map(id=>[id,0]));
  const series=ids.map((id,k)=>{const vals=[0];for(const r of rounds){running[id]+=Number(r.scores[id]||0);vals.push(running[id]);}return{id,name:game.participantNameSnapshots[id],vals,color:strokes[k%strokes.length]};});
  let all=series.flatMap(s=>s.vals),min=Math.min(...all),max=Math.max(...all);if(min===max){min-=1;max+=1;}const x=i=>pad.l+i*(w-pad.l-pad.r)/Math.max(1,n-1),y=v=>pad.t+(max-v)*(h-pad.t-pad.b)/(max-min);
  const lines=series.map(s=>`<polyline points="${s.vals.map((v,i)=>`${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="${focus&&focus!==s.id?1.3:2.5}" opacity="${focus&&focus!==s.id ? .24 : 1}" stroke-dasharray="${series.indexOf(s)>3?'5 4':'none'}"/>`).join('');
  return `<svg class="progress-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Cumulative score progression by round"><line x1="${pad.l}" y1="${h-pad.b}" x2="${w-pad.r}" y2="${h-pad.b}" stroke="#CFC7B9"/>${lines}<text x="${pad.l}" y="${h-7}" class="chart-label">0</text><text x="${w-pad.r}" y="${h-7}" text-anchor="end" class="chart-label">Round ${rounds.length}</text></svg><div class="chart-legend">${series.map(s=>`<button class="legend-item ${focus===s.id?'selected':''}" data-focus="${esc(s.id)}"><i style="--line:${s.color}"></i>${esc(s.name)}</button>`).join('')}</div>`;
}
export function scoreTable(game,rounds) {
  const ids=game.participantIds;const total=totalsFor(rounds,ids);
  const editIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5V20h3.5L19.8 7.7a1.8 1.8 0 0 0-3.5-1L4 18.9M14.8 6.2l3 3"/></svg>';
  const trashIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v6m4-6v6"/></svg>';
  return `<div class="table-scroll"><table class="score-table"><thead><tr><th>Round</th>${ids.map(id=>`<th>${esc(game.participantNameSnapshots[id])}</th>`).join('')}<th></th></tr></thead><tbody>${rounds.map((r,i)=>`<tr><th>${i+1}${r.caboCallerId?`<small class="round-mark">♛ ${esc(game.participantNameSnapshots[r.caboCallerId]||'Player')}${falseCaboCall(r.scores,ids,r.caboCallerId)?' · False Cabo':''}</small>`:''}</th>${ids.map(id=>`<td>${Number(r.scores[id]||0)}</td>`).join('')}<td class="round-actions"><button class="round-action" data-edit-round="${esc(r.id)}" aria-label="Edit round ${i+1}" title="Edit round">${editIcon}</button><button class="round-action" data-delete-round="${esc(r.id)}" aria-label="Delete round ${i+1}" title="Delete round">${trashIcon}</button></td></tr>`).join('')}<tr class="total-row"><th>Total</th>${ids.map(id=>`<td>${total[id]}</td>`).join('')}<td></td></tr></tbody></table></div>`;
}
