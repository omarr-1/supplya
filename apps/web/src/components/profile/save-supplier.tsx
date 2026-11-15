import { Bookmark } from 'lucide-react';
import { Link } from 'react-router';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { usePocketbaseRecords } from '@/hooks/use-pocketbase-records';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { useI18n } from '@/lib/i18n';
export function SaveSupplier({supplierId}:{supplierId:string}){const {t,href}=useI18n();const auth=useAuth();const [busy,setBusy]=useState(false);const [error,setError]=useState('');const records=usePocketbaseRecords('saved_suppliers',{filter:pb.filter('owner = {:owner} && supplier = {:supplier}',{owner:auth.user?.id||'',supplier:supplierId}),enabled:auth.isAuthed});const saved=records.records.length>0;async function toggle(){if(!auth.isAuthed){setError(t('signInRequired'));return;}setBusy(true);setError('');try{if(saved)await records.remove(records.records[0].id);else await records.create({owner:auth.user!.id,supplier:supplierId});}catch{setError(t('error'));}finally{setBusy(false);}}return <div className="profile-save"><button className="btn btn-outline" disabled={busy||auth.isLoading} onClick={toggle}><Bookmark size={16} fill={saved?'currentColor':'none'}/>{t(saved?'saved':'save')}</button>{error&&<p className="form-error">{error} {!auth.isAuthed&&<Link to={href('/login')}>{t('login')}</Link>}</p>}</div>}
