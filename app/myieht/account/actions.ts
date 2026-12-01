'use server';
import { redirect } from 'next/navigation';
import { requirePortal } from '@/lib/myieht/auth';
export type AccountState={error?:string;success?:string};
export async function changePassword(_previous:AccountState,form:FormData):Promise<AccountState>{
 const {client}=await requirePortal('/myieht/account');
 const password=String(form.get('password')||''),confirm=String(form.get('confirm_password')||'');
 if(password.length<8||password.length>128)return {error:'Use a password between 8 and 128 characters.'};
 if(password!==confirm)return {error:'Passwords do not match.'};
 const {error}=await client.auth.updateUser({password});
 if(error)return {error:'Could not update your password. You may need to sign in again before changing it.'};
 return {success:'Password updated.'};
}
export async function signOutAll():Promise<AccountState>{const {client}=await requirePortal('/myieht/account');const {error}=await client.auth.signOut({scope:'global'});return error?{error:'Could not sign out. Please try again.'}:{success:'Signed out.'};}

export async function signOutAccount(){const {client}=await requirePortal('/myieht/account');const {error}=await client.auth.signOut({scope:'global'});if(error)throw new Error('Could not sign out. Please try again.');redirect('/');}
