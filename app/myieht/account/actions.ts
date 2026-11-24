'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requirePortal } from '@/lib/myieht/auth';
import { accountRpc } from '@/lib/myieht/rpc';
import { PROFILE_PICTURE_BUCKET, PROFILE_PICTURE_MAX_BYTES, validProfilePicture, ownedProfilePicturePath } from '@/lib/myieht/profile-picture';
export type AccountState={error?:string;success?:string};
export async function saveAccount(_previous:AccountState,form:FormData):Promise<AccountState>{
 const {claims}=await requirePortal('/myieht/account');
 const name=String(form.get('name')||'').trim(),phone=String(form.get('phone')||'').trim();
 if(!name||name.length>120||/[\x00-\x1f]/.test(name)||phone.length>40)return {error:'Enter a name up to 120 characters and a valid phone number.'};
 try{await accountRpc(claims,'identity','update_my_profile',{p_name:name,p_phone:phone||null});}catch{return {error:'Your profile could not be saved. Please try again.'};}
 revalidatePath('/','layout');return {success:'Profile updated.'};
}
export async function changePassword(_previous:AccountState,form:FormData):Promise<AccountState>{
 const {client}=await requirePortal('/myieht/account');
 const password=String(form.get('password')||''),confirm=String(form.get('confirm_password')||'');
 if(password.length<8||password.length>128)return {error:'Use a password between 8 and 128 characters.'};
 if(password!==confirm)return {error:'Passwords do not match.'};
 const {error}=await client.auth.updateUser({password});
 if(error)return {error:'Could not update your password. You may need to sign in again before changing it.'};
 return {success:'Password updated.'};
}
export async function saveAccountPicture(form:FormData):Promise<AccountState>{
 const {client,claims}=await requirePortal('/myieht/account');
 const remove=form.get('remove')==='true';let bytes:Uint8Array|undefined;
 if(!remove){const file=form.get('file');if(!(file instanceof File)||file.size>PROFILE_PICTURE_MAX_BYTES)return {error:'Choose a profile picture smaller than 750 KB.'};bytes=new Uint8Array(await file.arrayBuffer());if(!validProfilePicture(bytes,file.type))return {error:'Choose a valid WebP profile picture.'};}
 const storage=client.storage.from(PROFILE_PICTURE_BUCKET),path=remove?null:`${claims.sub}/${randomUUID()}.webp`;

 if(path&&bytes){const {error}=await storage.upload(path,bytes,{contentType:'image/webp',upsert:false});if(error)return {error:'Your picture could not be uploaded. Please try again.'};}
 let previous:string|null=null;
 try{const result=await accountRpc(claims,'identity','set_my_avatar',{p_path:path});previous=result?.previous_avatar_url||null;}catch{if(path)await storage.remove([path]).catch(()=>{});return {error:'Your picture could not be saved. Please try again.'};}
 const old=ownedProfilePicturePath(previous,process.env.NEXT_PUBLIC_SUPABASE_URL!,claims.sub);if(old)await storage.remove([old]).catch(()=>{});
 revalidatePath('/','layout');return {success:remove?'Profile picture removed.':'Profile picture saved.'};
}
export async function signOutAll():Promise<AccountState>{const {client}=await requirePortal('/myieht/account');const {error}=await client.auth.signOut({scope:'global'});return error?{error:'Could not sign out. Please try again.'}:{success:'Signed out.'};}

export async function signOutAccount(){const {client}=await requirePortal('/myieht/account');const {error}=await client.auth.signOut({scope:'global'});if(error)throw new Error('Could not sign out. Please try again.');redirect('/');}
