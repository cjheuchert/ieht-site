import { EnrolPage } from '@/components/myieht/enrol-page';
export default async function NewRegistration({params}:{params:Promise<{id:string}>}){const {id}=await params;return <EnrolPage selected={id}/>;}
