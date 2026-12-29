import Page from '../../components/Page'
import { news } from '../../lib/data'
export const dynamic='force-dynamic'
export default function News(){return <Page title="Жаңалықтар"><p>Серверде жасалған уақыты: {new Date().toLocaleString('kk-KZ',{timeZone:'Asia/Almaty'})}</p>{news.map(n=><div className="panel" key={n.id}><small>{n.date}</small><h2>{n.title}</h2></div>)}</Page>}
