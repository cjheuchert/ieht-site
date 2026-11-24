'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { accountRpc } from '@/lib/myieht/rpc';
import { requirePortal } from '@/lib/myieht/auth';
export type FormState = { error?: string; success?: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const playerNumber = /^\d{8}$/;
const text = (form: FormData,key:string) => String(form.get(key)||'').trim();
const number = (form: FormData,key:string) => text(form,key) ? Number(text(form,key)) : null;
const messages: Record<string,string> = { not_found_or_ambiguous: 'We could not find a unique player with those details. Check them and try again.', link_revoked:'Your access to this player was removed. Ask the player’s creator to restore it.', rate_limited:'Too many attempts. Please wait before trying again.', invalid_input:'Check the information and try again.', not_allowed:'You do not have permission to make this change.', use_exact_link:'A player with those details already exists. Use Link existing player instead.' };
export async function portalMutation(_previous: FormState, form: FormData): Promise<FormState> {
  const { claims } = await requirePortal();
  const operation = text(form,'operation');
  let schema: 'playermanager'|'registrations' = 'playermanager', rpc='', args: Record<string,unknown>={}, destination='';
  const p = text(form,'player_number');
  if (operation==='create-player'||operation==='edit-player') {
    if (operation==='edit-player' && !playerNumber.test(p)) return {error:'Enter an eight-digit Player ID.'};
    rpc=operation==='create-player'?'create_my_player':'edit_my_player';
    args={p_first_name:text(form,'first_name'),p_last_name:text(form,'last_name'),p_date_of_birth:text(form,'date_of_birth'),p_height_cm:number(form,'height_cm'),p_weight_kg:number(form,'weight_kg'),p_shoots_catches:text(form,'shoots_catches')||null,p_position:text(form,'position')||null};
    if(operation==='edit-player') args.p_player_number=p;
    destination='/myieht/players';
  } else if(operation==='link-player') {
    const method=text(form,'method');
    if(method==='number'&&!playerNumber.test(p)) return {error:'Enter an eight-digit Player ID.'};
    if(!['number','identity'].includes(method)) return {error:'Choose a linking method.'};
    rpc='link_my_player'; args=method==='number'?{p_player_number:p}:{p_first_name:text(form,'first_name'),p_last_name:text(form,'last_name'),p_date_of_birth:text(form,'date_of_birth')}; destination='/myieht/players';
  } else if(operation==='account-access') {
    const handle=text(form,'link_handle'), allow=text(form,'allow');
    if(!playerNumber.test(p)||!uuid.test(handle)||!['true','false'].includes(allow)) return {error:'Invalid account link.'};
    rpc='set_other_account_access';args={p_player_number:p,p_link_handle:handle,p_allow:allow==='true'};
  } else if(operation==='enrol') {
    schema='registrations';rpc='customer_enrol';const offering=text(form,'offering_id');
    if(!uuid.test(offering)||!playerNumber.test(p)) return {error:'Choose a player and program.'};
    args={p_offering:offering,p_player_number:p};destination='/myieht/registrations';
  } else if(operation==='cancel') {
    schema='registrations';rpc='customer_cancel';const id=text(form,'registration_id');
    if(!uuid.test(id)) return {error:'Invalid registration.'};args={p_enrolment:id};
  } else return {error:'Unknown action.'};
  let data;
  try { data = await accountRpc(claims,schema,rpc,args); } catch { return {error:'We could not complete this request. Check your details and eligibility, then try again or contact Inside Edge.'}; }
  if(data && typeof data==='object' && data.ok===false) return {error:messages[data.code]||'We could not complete this request.'};
  revalidatePath('/myieht','layout');
  if(destination) redirect(destination);
  return {success:'Saved.'};
}
