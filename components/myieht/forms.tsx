'use client';
import { useActionState, useState } from 'react';
import { portalMutation } from '@/app/myieht/actions';
import type { Player, Program } from '@/lib/myieht/types';
import { money } from '@/lib/myieht/types';
export function PortalForm({children,label,confirm}:{children:React.ReactNode;label:string;confirm?:string}) {
  const [state,action,pending]=useActionState(portalMutation,{});
  return <form action={action} className="portal-form" onSubmit={event=>{if(confirm&&!window.confirm(confirm))event.preventDefault();}}>
    {children}<div className="portal-actions"><button className="btn" disabled={pending} type="submit">{pending?'Saving…':label}</button></div>
    {state.error&&<p className="portal-notice error" role="alert">{state.error}</p>}{state.success&&<p role="status">{state.success}</p>}
  </form>;
}
export function PlayerFields({player}:{player?:Player}) {
  return <div className="portal-fields">
    <label>First name<input name="first_name" required maxLength={80} defaultValue={player?.first_name}/></label>
    <label>Last name<input name="last_name" required maxLength={80} defaultValue={player?.last_name}/></label>
    <label>Date of birth<input name="date_of_birth" type="date" min="1900-01-01" required max={new Date().toISOString().slice(0,10)} defaultValue={player?.date_of_birth}/></label>
    <label>Height (cm) <span>Optional</span><input name="height_cm" type="number" min={30} max={260} step="0.1" defaultValue={player?.height_cm??''}/></label>
    <label>Weight (kg) <span>Optional</span><input name="weight_kg" type="number" min={1} max={350} step="0.1" defaultValue={player?.weight_kg??''}/></label>
    <label>Shoots / catches<select name="shoots_catches" defaultValue={player?.shoots_catches??''}><option value="">Not specified</option><option value="left">Left</option><option value="right">Right</option></select></label>
    <label>Position<select name="position" defaultValue={player?.position??''}><option value="">Not specified</option><option value="goalie">Goalie</option><option value="defence">Defence</option><option value="forward">Forward</option></select></label>
  </div>;
}
export function LinkPlayerForm() {
  const [method,setMethod]=useState('number');
  return <PortalForm label="Link player"><input type="hidden" name="operation" value="link-player"/>
    <fieldset className="portal-choice"><legend>Find your player by</legend>{[['number','Eight-digit Player ID'],['identity','Name and date of birth']].map(([value,label])=><label key={value}><input type="radio" name="method" value={value} checked={method===value} onChange={()=>setMethod(value)}/>{label}</label>)}</fieldset>
    {method==='number'?<label>Player ID<input name="player_number" inputMode="numeric" pattern="[0-9]{8}" minLength={8} maxLength={8} placeholder="12345678" required/></label>:<div className="portal-fields"><label>First name<input name="first_name" required maxLength={80}/></label><label>Last name<input name="last_name" required maxLength={80}/></label><label>Date of birth<input name="date_of_birth" type="date" min="1900-01-01" required/></label></div>}
    <p className="portal-muted">An exact match links the player immediately. The player’s creator can see your account name and manage your access. Only link a player you are authorized to manage.</p>
  </PortalForm>;
}
export function EnrolForm({players,programs,selected}:{players:Player[];programs:Program[];selected?:string}) {
  const [programId,setProgramId]=useState(selected||'');
  const program=programs.find(p=>p.id===programId);
  return <PortalForm label="Submit registration" confirm="Register this player? Any charges will be recorded on an invoice in your account. No payment is collected by this form.">
    <input type="hidden" name="operation" value="enrol"/>
    <div className="portal-fields"><label>Player<select name="player_number" required><option value="">Choose a player</option>{players.map(p=><option key={p.player_number} value={p.player_number}>{p.first_name} {p.last_name} · {p.player_number}</option>)}</select></label>
    <label>Program<select name="offering_id" required value={programId} onChange={e=>setProgramId(e.target.value)}><option value="">Choose a program</option>{programs.map(p=><option key={p.id} value={p.id}>{p.name} · {p.season} {p.year}</option>)}</select></label></div>
    {program&&<div className="portal-notice"><strong>{program.name}</strong><p>{program.program_type==='team'?'Team registration · no scheduled sessions':'Clinic registration'} · {money(program.price_cents)}</p><p>{program.venue||'Venue to be confirmed'} · {program.enrolled_count>=program.capacity?'Full — registration joins the waitlist':`${Math.max(0,program.capacity-program.enrolled_count)} places available`}</p>{(program.birth_year_min||program.birth_year_max)&&<p>Birth years: {program.birth_year_min||'Any'}–{program.birth_year_max||'Any'}</p>}</div>}
    <p className="portal-muted">You will be the registration creator and payer. Other accounts linked to this player can see the registration, but only you can cancel it. Invoices and receipts are visible only to you. Waitlisted registrations are invoiced when confirmed.</p>
  </PortalForm>;
}
export function PrintButton(){return <button className="btn secondary print-hide" type="button" onClick={()=>window.print()}>Print / save PDF</button>;}
