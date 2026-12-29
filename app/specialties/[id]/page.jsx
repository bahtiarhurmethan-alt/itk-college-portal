import { notFound } from 'next/navigation'
import Page from '../../../components/Page'
import { specialties } from '../../../lib/data'
export const dynamicParams=false
export function generateStaticParams(){return specialties.map(({id})=>({id}))}
export default async function One({params}){const {id}=await params;const s=specialties.find(x=>x.id===id);if(!s)notFound();return <Page title={s.name}><div className="panel"><p>{s.text}</p></div></Page>}
