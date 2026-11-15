import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useI18n } from '@/lib/i18n';
export function SessionGate({children,role}:{children:ReactNode;role?:string}){const {isLoading,isAuthed,user}=useAuth();const {t,href}=useI18n();if(isLoading)return <main className="loading-block">{t('authWait')}</main>;if(!isAuthed)return <main className="rail empty-state" style={{marginBlock:50}}><p>{t('signInRequired')}</p><Link className="btn btn-navy" to={href('/login')}>{t('login')}</Link></main>;if(role&&user?.role!==role)return <main className="rail empty-state" style={{marginBlock:50}}><p>{t('adminOnly')}</p><Link className="btn btn-navy" to={href('/dashboard')}>{t('dashboard')}</Link></main>;return children;}
