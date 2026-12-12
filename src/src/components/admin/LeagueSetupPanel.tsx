import { useState } from 'react';
import { api, applySnapshot, readCache, resourceRevisions, type Snapshot } from '@/lib/api';
import { repository } from '@/lib/storage';
import { FormField } from './AdminUi';
import { confirmAction } from '@/components/shared/Confirm';
import { toast } from '@/components/shared/Toast';

export interface LeagueRow { teamId: string; name: string; p: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; pts: number; headToHead: number; unresolved: boolean; }
const names = ['Boca Legends','Mandem','Shoe Shine & Piano','New Castle FC','Clueless','Morabaraba FC','Choko Choko'];

export default function LeagueSetupPanel() {
  const teams = repository.getTeams(), fixtures = repository.getFixtures();
  const league = repository.getSettings().competitionFormat === 'League';
  const rows = readCache<LeagueRow[]>('leagueTable', []);
  const complete = readCache<boolean>('leagueComplete', false);
  const [date,setDate] = useState('2026-12-19');
  const [ids,setIds] = useState<string[]>(() => names.map(name => teams.find(t => t.name.trim().toLowerCase() === name.toLowerCase())?.id || ''));
  const [ranking,setRanking] = useState<string[]>([]), [note,setNote] = useState('');
  const [archiveExisting,setArchiveExisting] = useState(false);
  const [busy,setBusy] = useState(false), [error,setError] = useState('');
  const send = async (path: string, body: unknown) => {
    setBusy(true); setError('');
    try { applySnapshot(await api<Snapshot>(path, { method:'POST',body:JSON.stringify(body) })); toast.success('League updated'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not update league.'); }
    finally { setBusy(false); }
  };
  const tied = rows.some(row => row.unresolved);
  return <section className="panel mb-8 space-y-5" aria-label="Seven-team league setup">
    <h2 className="display text-3xl font-bold">{league ? 'League qualification' : 'Set up the seven-team league'}</h2>
    <p className="text-sm leading-7 text-white/70">Original programme: 21 league matches, 15 minutes each with 5-minute changeovers. First kick-off 11:00; last league kick-off 15:00. Break 15:30–18:00. Semi-finals 18:00 on both fields; final 18:40 on Field A. Knockouts: two 10-minute halves and a 5-minute half-time. For revised kick-off times, check the fixture cards below.</p>
    {error && <p role="alert" className="form-error">{error}</p>}
    {!league ? <><p className="text-sm">Match the seven names to your approved teams. This uses their existing logos and squads, sets capacity to seven, and creates 24 fixtures. No registrations or teams are deleted.</p>
      <FormField label="League match date"><input type="date" required className="field" value={date} onChange={e=>setDate(e.target.value)}/></FormField>
      <div className="grid gap-4 sm:grid-cols-2">{names.map((name,i)=><FormField key={name} label={name}><select className="field" value={ids[i]} onChange={e=>setIds(ids.map((id,j)=>j===i?e.target.value:id))}><option value="">Choose official team</option>{teams.map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select></FormField>)}</div>
      {teams.length!==7 && <p className="text-sm text-amber-200">Exactly seven official teams are required. Currently: {teams.length}.</p>}
      {fixtures.length>0 && <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={archiveExisting} onChange={e=>setArchiveExisting(e.target.checked)}/>Archive the {fixtures.length} existing fixtures and results before publishing the new league. They will be preserved in an admin-only downloadable backup.</label>}
      <button className="btn-primary" disabled={busy || (fixtures.length>0 && !archiveExisting) || teams.length!==7 || ids.some(id=>!id) || new Set(ids).size!==7 || !date} onClick={async()=>{
        if (await confirmAction(`Create the league for ${date} with these seven teams? This sets the event date, capacity and league format and publishes 24 fixtures. Any existing fixtures will be archived.`)) await send('/admin/league/setup',{teamIds:ids,date,revisions:resourceRevisions(),archiveExisting});
      }}>{busy?'Saving…':'Create league schedule'}</button>
    </> : <>
      <p className="text-sm text-white/70">{complete?'All league results are complete.':'Finish all 21 league matches before assigning the top four.'} Win 3 · Draw 1 · Loss 0. Ties: goal difference, goals scored, then head-to-head points among tied teams.</p>
      {complete && tied && <div className="space-y-3"><p className="text-amber-200">A tie remains. Resolve it by playoff or lottery, then enter the final order. Only tied teams can change places.</p>{rows.map((_,i)=><FormField key={i} label={`Confirmed position ${i+1}`}><select className="field" value={(ranking.length?ranking:rows.map(r=>r.teamId))[i]} onChange={e=>{const order=ranking.length?[...ranking]:rows.map(r=>r.teamId);order[i]=e.target.value;setRanking(order);}}>{rows.map(row=><option key={row.teamId} value={row.teamId}>{row.name}</option>)}</select></FormField>)}<FormField label="Tie resolution note"><textarea className="field" value={note} onChange={e=>setNote(e.target.value)} placeholder="Record the playoff or lottery decision"/></FormField></div>}
      <div className="flex flex-wrap gap-3"><button className="btn-primary" disabled={busy || !complete || fixtures.some(f=>f.stage==='Semi Final' && !!f.homeId) || (tied && !note.trim())} onClick={()=>void send('/admin/league/advance',{stage:'semis',revision:resourceRevisions().fixtures,...(tied?{ranking:ranking.length?ranking:rows.map(r=>r.teamId),note}:{})})}>Assign top four to semi-finals</button>
      <button className="btn-secondary" disabled={busy || fixtures.filter(f=>f.stage==='Semi Final' && f.status==='Full Time').length!==2 || fixtures.some(f=>f.stage==='Final' && !!f.homeId)} onClick={()=>void send('/admin/league/advance',{stage:'final',revision:resourceRevisions().fixtures})}>Assign semi-final winners to final</button></div>
      {readCache<boolean>('leagueArchiveAvailable',false) && <button className="btn-secondary" disabled={busy} onClick={async()=>{setError('');try{const data=await api<unknown>('/admin/league/archive');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='best5-previous-competition.json';anchor.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(err){setError(err instanceof Error?err.message:'Could not download archive.');}}}>Download previous competition backup</button>}
      <p className="text-xs text-white/60">For a drawn knockout match, record the match score and select the tiebreak winner in the match editor. To correct qualifying results after assignment, first clear downstream participants in upcoming knockout fixtures.</p>
    </>}
  </section>;
}
