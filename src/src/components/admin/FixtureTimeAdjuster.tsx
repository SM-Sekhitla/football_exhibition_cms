import { fieldLabel } from '@/lib/fields';
import { useState } from 'react';
import { Clock } from 'lucide-react';
import { repository } from '@/lib/storage';
import { shiftFixtureTime } from '@/lib/fixtureTimes';
import { Dialog } from '@/components/shared/Dialog';
import { FormField } from './AdminUi';
import { toast } from '@/components/shared/Toast';

export default function FixtureTimeAdjuster({fixtureId}:{fixtureId?:string}) {
  const [open,setOpen]=useState(false),[minutes,setMinutes]=useState(30),[direction,setDirection]=useState(1);
  const [scope,setScope]=useState('all'),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const fixtures=repository.getFixtures(), teams=repository.getTeams();
  const targets=fixtures.filter(f=>f.status==='Upcoming' && (fixtureId?f.id===fixtureId:scope==='all'||(scope==='league'?f.stage==='League':['Quarter Final','Semi Final','Final'].includes(f.stage))));
  const unavailable=targets.length===0;
  return <><button type="button" className="btn-secondary" disabled={!fixtures.some(f=>f.status==='Upcoming' && (!fixtureId || f.id===fixtureId))} onClick={()=>{setError('');setOpen(true);}}><Clock size={16} aria-hidden="true"/>{fixtureId?'Adjust time':'Adjust fixture times'}</button>
    {open && <Dialog label="Adjust fixture times" onClose={()=>{if(!busy)setOpen(false);}}><form className="panel max-w-2xl space-y-5" onSubmit={async e=>{
      e.preventDefault();if(busy || unavailable)return;setBusy(true);setError('');
      try {
        const ids=new Set(targets.map(f=>f.id));
        await repository.saveFixtures(fixtures.map(f=>ids.has(f.id)?shiftFixtureTime(f,direction*minutes):f));
        toast.success('Kick-off times updated',`${targets.length} upcoming ${targets.length===1?'match':'matches'} moved ${minutes} minutes ${direction===1?'later':'earlier'}.`);setOpen(false);
      } catch(err){setError(err instanceof Error?err.message:'Could not update times. Please try again.');}
      finally{setBusy(false);}
    }}><h2 className="display text-3xl font-bold">Adjust fixture times</h2>
      {error && <p role="alert" className="form-error">{error}</p>}
      {!fixtureId && <FormField label="Matches to update"><select className="field" disabled={busy} value={scope} onChange={e=>setScope(e.target.value)}><option value="all">All upcoming matches</option><option value="league">Upcoming league matches</option><option value="knockout">Upcoming knockout matches</option></select></FormField>}
      <FormField label="Move kick-offs"><select className="field" disabled={busy} value={direction} onChange={e=>setDirection(Number(e.target.value))}><option value={1}>Later</option><option value={-1}>Earlier</option></select></FormField>
      <div className="flex flex-wrap gap-3" aria-label="Time adjustment">{[[5,'5 minutes'],[30,'30 minutes'],[60,'1 hour']].map(([value,label])=><button key={value} type="button" disabled={busy} aria-pressed={minutes===value} className={minutes===value?'btn-primary':'btn-secondary'} onClick={()=>setMinutes(Number(value))}>{label}</button>)}</div>
      <p className="text-sm text-white/70">{targets.length} upcoming {targets.length===1?'match':'matches'} will move {minutes} minutes {direction===1?'later':'earlier'}. Live, completed and cancelled matches stay as they are. Times crossing midnight move to the adjacent date. This applies to the selected scope, regardless of the list’s status filter.</p>
      <p className="text-sm text-amber-200">Check the afternoon break and team recovery time before applying. A partial shift may change the gaps between matches.</p>
      <div className="max-h-64 space-y-3 overflow-y-auto rounded-xl bg-white/5 p-4" aria-label="Kick-off changes">{targets.map(f=>{
        let after;try{after=shiftFixtureTime(f,direction*minutes);}catch{return <p key={f.id} className="text-red-300">Invalid date or time: {f.id}. Edit this fixture first.</p>;}
        return <div key={f.id} className="text-sm"><b>{teams.find(t=>t.id===f.homeId)?.name || f.homeLabel || 'TBC'} vs {teams.find(t=>t.id===f.awayId)?.name || f.awayLabel || 'TBC'}</b><p className="mt-1 text-white/65">{f.date} {f.time} → <span className="text-[#c8ff4b]">{after.date} {after.time}</span> · {fieldLabel(f.pitch)}</p></div>;
      })}</div>
      <div className="flex flex-wrap gap-3"><button type="button" className="btn-secondary" disabled={busy} onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={busy || unavailable}>{busy?'Updating…':`Update ${targets.length} ${targets.length===1?'kick-off':'kick-offs'}`}</button></div>
    </form></Dialog>}
  </>;
}
