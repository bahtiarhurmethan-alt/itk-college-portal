import Page from '../../components/Page'
import { schedule } from '../../lib/data'
export const dynamic='force-dynamic'
export default async function Schedule({searchParams}){const {group='D-24К'}=await searchParams;const rows=Object.hasOwn(schedule,group)?schedule[group]:[]
return <Page title="Сабақ кестесі"><form><select name="group" defaultValue={group}>{Object.keys(schedule).map(g=><option key={g}>{g}</option>)}</select> <button className="primary">Көрсету</button></form><div className="panel">{rows.length?<ul>{rows.map(r=><li key={r}>{r}</li>)}</ul>:<p>Бұл топқа кесте жоқ.</p>}</div></Page>}
