export const uid = () => `${Date.now().toString(36)}-${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const initials = name => String(name || '?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
export const dateText = value => value ? new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'}).format(new Date(value)) : '—';
export const dateTimeText = value => value ? new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(value)) : '—';
export const durationText = (start,end) => { const mins=Math.max(0,Math.round(((end||Date.now())-start)/60000)); return mins < 60 ? `${mins} min` : `${Math.floor(mins/60)} hr ${mins%60} min`; };
export const formatScore = n => Number(n || 0).toLocaleString(undefined,{maximumFractionDigits:2});
export function toast(message) { const el=document.querySelector('#toast'); el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600); }
export const escapeAttr = esc;
