import Page from '../../components/Page'
import { specialties } from '../../lib/data'
export default function S(){return <Page title="Мамандықтар">{specialties.map(s=><div className="panel" key={s.id}><h2><a href={'/specialties/'+s.id}>{s.name}</a></h2></div>)}</Page>}
