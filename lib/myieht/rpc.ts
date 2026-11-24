import 'server-only';
import { database } from '@/lib/db';
export async function accountRpc(claims: {sub:string;aal?:string;session_id?:string}, schema: string, rpc: string, a: Record<string,unknown>={}) {
  const result = await database().begin(async tx => {
    await tx`select set_config('request.jwt.claims',${JSON.stringify({...claims,role:'authenticated'})},true)`;
    await tx`set local role authenticated`;
    const s = (key:string) => a[key] == null ? null : String(a[key]);
    const n = (key:string) => a[key] == null ? null : Number(a[key]);
    let rows;
    switch (`${schema}.${rpc}`) {
      case 'identity.update_my_profile': rows=await tx`select identity.update_my_profile(${s('p_name')},${s('p_phone')}) as value`; break;
      case 'identity.set_my_avatar': rows=await tx`select identity.set_my_avatar(${s('p_path')}) as value`; break;
      case 'identity.my_profile': rows=await tx`select jsonb_build_object('name',name,'email',email,'phone',phone,'avatar_url',avatar_url) as value from identity.profiles where id=playermanager.require_account()`; break;
      case 'playermanager.my_account': rows=await tx`select playermanager.my_account() as value`; break;
      case 'playermanager.my_players': rows=await tx`select playermanager.my_players() as value`; return rows.map(r=>r.value);
      case 'playermanager.other_accounts': rows=await tx`select playermanager.other_accounts(${s('p_player_number')}) as value`; return rows.map(r=>r.value);
      case 'playermanager.create_my_player': rows=await tx`select playermanager.create_my_player(${s('p_first_name')},${s('p_last_name')},${s('p_date_of_birth')}::date,${n('p_height_cm')}::numeric,${n('p_weight_kg')}::numeric,${s('p_shoots_catches')},${s('p_position')}) as value`; break;
      case 'playermanager.edit_my_player': rows=await tx`select playermanager.edit_my_player(${s('p_player_number')},${s('p_first_name')},${s('p_last_name')},${s('p_date_of_birth')}::date,${n('p_height_cm')}::numeric,${n('p_weight_kg')}::numeric,${s('p_shoots_catches')},${s('p_position')}) as value`; break;
      case 'playermanager.link_my_player': rows=await tx`select playermanager.link_my_player(${s('p_player_number')},${s('p_first_name')},${s('p_last_name')},${s('p_date_of_birth')}::date) as value`; break;
      case 'playermanager.set_other_account_access': rows=await tx`select playermanager.set_other_account_access(${s('p_player_number')},${s('p_link_handle')}::uuid,${a.p_allow===true}) as value`; break;
      case 'registrations.customer_registrations': rows=await tx`select registrations.customer_registrations() as value`; return rows.map(r=>r.value);
      case 'registrations.customer_calendar': rows=await tx`select registrations.customer_calendar() as value`; return rows.map(r=>r.value);
      case 'registrations.customer_billing': rows=await tx`select registrations.customer_billing() as value`; return rows.map(r=>r.value);
      case 'registrations.customer_programs': rows=await tx`select registrations.customer_programs() as value`; return rows.map(r=>r.value);
      case 'registrations.customer_enrol': rows=await tx`select registrations.customer_enrol(${s('p_offering')}::uuid,${s('p_player_number')}) as value`; break;
      case 'registrations.customer_cancel': rows=await tx`select registrations.customer_cancel(${s('p_enrolment')}::uuid) as value`; break;
      default: throw new Error('Unknown account operation');
    }
    return rows[0]?.value;
  });
  return result===undefined ? null : JSON.parse(JSON.stringify(result));
}
