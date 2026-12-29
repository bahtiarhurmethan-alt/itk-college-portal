'use client'
import { useState, useEffect, useRef } from 'react'
const rosterNames = Array.from({length:25},(_,i)=>`Студент ${String(i+1).padStart(2,'0')}`)
const initialUsers = [
 ...rosterNames.map((name,i)=>({id:i+1,name,email:`student${String(i+1).padStart(2,'0')}@itk.kz`,password:'123456',role:'student',group:'D-24К'})),
 {id:100,name:'Оқытушы',email:'teacher@itk.kz',password:'123456',role:'teacher',group:'D-24К',assignedGroups:['D-24К'],subjects:['Фронтенд фреймворктері','Деректер қоры','Бағдарламалау негіздері']},
 {id:101,name:'Әкімші',email:'admin@itk.kz',password:'123456',role:'admin',group:'—'}
]
const initialGrades = []
const load=(key,fallback)=>{try{const x=localStorage.getItem(key);return x?JSON.parse(x):fallback}catch{return fallback}}
const DAILY='Күнделікті баға', SUBJECTS=['Фронтенд фреймворктері','Деректер қоры','Бағдарламалау негіздері']
const RUBEZH=['Рубеждік бақылау 1','Рубеждік бақылау 2']
const normalizeGrades=list=>{const map=new Map();for(const g of list.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''))){const daily=g.type===DAILY,item={...g};if(!daily)delete item.date;map.set([g.studentId,g.subject,g.type,daily?g.date:''].join('|'),item)}return [...map.values()]}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const formatDate=d=>d?d.split('-').reverse().join('.'):''
const averageOf=a=>a.length?Math.round(a.reduce((n,x)=>n+Number(x.score??x),0)/a.length):0
const tone=n=>n>=85?'good':n>=70?'mid':'low'
const byName=(a,b)=>a.name.localeCompare(b.name,'kk')
const Pill=({n})=><b className={'pill '+tone(n)}>{n} / 100</b>
const Heading=({eye,title,text})=><div className="page-heading"><span className="eyebrow">{eye}</span><h1>{title}</h1><p>{text}</p></div>
const Stat=({label,value,text})=><div className="stat"><small>{label}</small><b>{value}</b><span>{text}</span></div>
const Table=({head,children,st=true})=><div className={'table-wrap'+(st?' st':'')}><table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>

export default function App(){
 const [users,setUsers]=useState(()=>load('itk4-users',initialUsers))
 const [grades,setGrades]=useState(()=>normalizeGrades(load('itk4-grades',[])))
 const [attendance,setAttendance]=useState(()=>load('itk4-attendance',[]))
 const [current,setCurrent]=useState(()=>load('itk4-current',null))
 const [tab,setTab]=useState('overview'),[notice,setNotice]=useState('')
 const [login,setLogin]=useState({email:'',password:''})
 const [authMode,setAuthMode]=useState('login')
 const [reg,setReg]=useState({name:'',email:'',password:'',role:'student',group:'D-24К'})
 const [group,setGroup]=useState(current?.role==='teacher'?(current.assignedGroups||[current.group])[0]:'D-24К')
 const [subject,setSubject]=useState(SUBJECTS[0]),[assessment,setAssessment]=useState(DAILY)
 const [selectedDate,setSelectedDate]=useState(today)
 const [gradeDraft,setGradeDraft]=useState({}),[statusDraft,setStatusDraft]=useState({}),[minutesDraft,setMinutesDraft]=useState({}),[modeDraft,setModeDraft]=useState({})
 const [taskName,setTaskName]=useState(''),[search,setSearch]=useState(''),[filterGroup,setFilterGroup]=useState('Барлық топ')
 const lastDay=useRef(today())
 useEffect(()=>localStorage.setItem('itk4-users',JSON.stringify(users)),[users])
 useEffect(()=>localStorage.setItem('itk4-grades',JSON.stringify(grades)),[grades])
 useEffect(()=>localStorage.setItem('itk4-attendance',JSON.stringify(attendance)),[attendance])
 useEffect(()=>localStorage.setItem('itk4-current',JSON.stringify(current)),[current])
 useEffect(()=>{const sync=e=>{if(e.key==='itk4-users')setUsers(load(e.key,initialUsers));if(e.key==='itk4-grades')setGrades(normalizeGrades(load(e.key,[])));if(e.key==='itk4-attendance')setAttendance(load(e.key,[]))};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync)},[])

 const isDaily=assessment===DAILY, isRubezh=RUBEZH.includes(assessment)
 const students=users.filter(u=>u.role==='student'&&u.group===group).sort(byName)
 const resetDrafts=()=>{setGradeDraft({});setStatusDraft({});setMinutesDraft({});setModeDraft({})}
 useEffect(()=>{resetDrafts();setNotice('');setTaskName(grades.find(g=>g.task&&g.subject===subject&&g.type===assessment&&students.some(s=>s.id===g.studentId))?.task||'')},[group,subject,assessment,selectedDate])
 useEffect(()=>{const t=setInterval(()=>{const now=today(),old=lastDay.current;if(now===old||[gradeDraft,statusDraft,minutesDraft].some(d=>Object.keys(d).length))return;if(selectedDate===old)setSelectedDate(now);lastDay.current=now},30000);return()=>clearInterval(t)},[selectedDate,gradeDraft,statusDraft,minutesDraft])

 const groupNames=[...new Set(users.filter(u=>u.role==='student').map(u=>u.group))]
 const teacherGroups=current?.role==='teacher'?(current.assignedGroups||[current.group]):groupNames
 const managed=users.filter(u=>u.role==='student'&&(current?.role!=='teacher'||teacherGroups.includes(u.group)))
 const ownGrades=grades.filter(g=>g.studentId===current?.id)
 const ownAttendance=attendance.filter(a=>a.studentId===current?.id).sort((x,y)=>y.date.localeCompare(x.date))
 const autoScore=(sid,name)=>{const l=grades.filter(g=>g.studentId===sid&&g.subject===name&&g.type===DAILY);return l.length?averageOf(l):undefined}
 const subjectsOf=sid=>[...new Set(grades.filter(g=>g.studentId===sid).map(g=>g.subject))]
 const subjectAverage=(sid,name)=>{const saved=t=>grades.find(g=>g.studentId===sid&&g.subject===name&&g.type===t)?.score,auto=autoScore(sid,name);return averageOf([...RUBEZH.map(t=>saved(t)??auto),saved('Сессия')].filter(x=>x!==undefined))}
 const ownSubjects=subjectsOf(current?.id)
 const ownAverage=averageOf(ownSubjects.map(n=>subjectAverage(current.id,n)))
 const ownSession=averageOf(ownGrades.filter(g=>g.type==='Сессия'))
 const gradeAt=(sid,date)=>grades.find(g=>g.studentId===sid&&g.subject===subject&&g.type===assessment&&(!isDaily||g.date===date))?.score
 const attendanceAt=sid=>attendance.find(a=>a.studentId===sid&&a.date===selectedDate)
 const dates=isDaily?[...new Set([...grades.filter(g=>g.type===DAILY&&g.subject===subject&&students.some(s=>s.id===g.studentId)).map(g=>g.date),selectedDate,today()].filter(Boolean))].sort():[]
 const modeOf=sid=>modeDraft[sid]??(gradeAt(sid)===undefined?'auto':'manual')
 const draft=(set,sid,value)=>set(d=>({...d,[sid]:value}))
 const setMode=(sid,mode)=>{draft(setModeDraft,sid,mode);draft(setGradeDraft,sid,mode==='auto'?'':gradeAt(sid)??autoScore(sid,subject)??'')}
 const setStatus=(sid,value)=>{draft(setStatusDraft,sid,value);if(value!=='Кешікті')draft(setMinutesDraft,sid,0)}

 function signIn(e){e.preventDefault();const u=users.find(x=>x.email.toLowerCase()===login.email.trim().toLowerCase()&&x.password===login.password);if(!u){setNotice('Email немесе құпиясөз дұрыс емес.');return}setCurrent(u);setNotice('');setTab('overview');if(u.role==='teacher')setGroup((u.assignedGroups||[u.group])[0])}
 function signUp(e){e.preventDefault();if(!reg.name.trim()||!reg.email.includes('@')||reg.password.length<6){setNotice('Барлық өрісті толтырыңыз. Құпиясөз кемінде 6 таңба болуы керек.');return}if(users.some(u=>u.email.toLowerCase()===reg.email.toLowerCase())){setNotice('Бұл email тіркелген.');return}const t=false;const u={...reg,role:'student',id:Date.now(),name:reg.name.trim(),email:reg.email.trim(),assignedGroups:t?[reg.group]:undefined,subjects:t?SUBJECTS:undefined};setUsers([...users,u]);setCurrent(u);if(t)setGroup(reg.group);setAuthMode('login');setTab('overview');setNotice('Тіркелу сәтті аяқталды.')}
 const logout=()=>{setCurrent(null);setLogin({email:'',password:''});setTab('overview')}
 function save(){
  let next=grades.map(g=>({...g})),att=attendance.map(a=>({...a})),saved=0
  for(const s of students){
   const raw=gradeDraft[s.id],same=g=>g.studentId===s.id&&g.subject===subject&&g.type===assessment&&(!isDaily||g.date===selectedDate)
   if(raw===''&&!isDaily)next=next.filter(g=>!same(g))
   if(raw!==undefined&&raw!==''){const n=Number(raw);if(!Number.isFinite(n)||n<0||n>100){setNotice(`${s.name}: баға 0–100 аралығында болуы керек.`);return}const old=next.find(same);if(old)old.score=n;else next.push({id:Date.now()+saved,studentId:s.id,subject,type:assessment,score:n,...(isDaily?{date:selectedDate}:{})});saved++}
   const state=isDaily?statusDraft[s.id]:undefined
   if(state){const item={studentId:s.id,date:selectedDate,status:state,minutes:state==='Кешікті'?Number(minutesDraft[s.id]||0):0},old=att.find(a=>a.studentId===s.id&&a.date===selectedDate);if(old)Object.assign(old,item);else att.push({id:Date.now()+saved+Math.random(),...item})}
  }
  if(isRubezh)for(const g of next)if(g.subject===subject&&g.type===assessment&&students.some(s=>s.id===g.studentId))g.task=taskName.trim()
  setGrades(next);setAttendance(att);resetDrafts();setNotice(`Сақталды: ${saved} баға.${isDaily?' Қатысу белгілері де жаңартылды.':''}`)
 }
 const field=(obj,set,key,props)=><input value={obj[key]} onChange={e=>set({...obj,[key]:e.target.value})} required {...props}/>
 const options=list=>list.map(x=><option key={x}>{x}</option>)

 if(!current)return <div className="auth-page"><div className="auth-card">
  <img className="auth-logo" src="/college-logo.webp" alt="ITK College"/>
  <div className="eyebrow">ITK COLLEGE · БІЛІМ БЕРУ ПОРТАЛЫ</div>
  <h1>{authMode==='login'?'Жүйеге кіру':'Жеке кабинет ашу'}</h1>
  <p className="sub">Студенттер мен оқытушыларға арналған электронды жүйе</p>
  <div className="auth-tabs">{[['login','Кіру'],['register','Тіркелу']].map(([m,l])=><button key={m} className={authMode===m?'on':''} onClick={()=>{setAuthMode(m);setNotice('')}}>{l}</button>)}</div>
  {authMode==='login'?<form key="login" onSubmit={signIn} className="form">
   <label>Email{field(login,setLogin,'email',{type:'email',placeholder:'name@itk.kz'})}</label>
   <label>Құпиясөз{field(login,setLogin,'password',{type:'password',placeholder:'Құпиясөз'})}</label>
   <button className="primary full">Кіру</button></form>
  :<form key="reg" onSubmit={signUp} className="form">
   <label>Аты-жөні{field(reg,setReg,'name',{placeholder:'Аты-жөніңіз'})}</label>
   <label>Email{field(reg,setReg,'email',{type:'email',placeholder:'name@itk.kz'})}</label>
   <label>Құпиясөз{field(reg,setReg,'password',{type:'password',minLength:6,placeholder:'Кемінде 6 таңба'})}</label>
      <label>Тобы<select value={reg.group} onChange={e=>setReg({...reg,group:e.target.value})}>{options(['D-24К','D-23К','D-25К','ПО-24'])}</select></label>
   <button className="primary full">Тіркелу</button></form>}
  {notice&&<p className="notice">{notice}</p>}
  <p><a href="/">← Колледж туралы ашық беттер</a></p>
  <div className="demo"><b>Демо аккаунттар</b><span>Оқытушы: teacher@itk.kz / 123456</span><span>Студент: student01@itk.kz / 123456</span><small>Демо нұсқа: барлық 25 студенттің аккаунты student01–student25@itk.kz, құпиясөз — 123456.</small></div>
 </div></div>

 const role=current.role,isStudent=role==='student',isTeacher=role==='teacher'
 const titles={overview:'Басты бет',journal:'Электронды журнал',students:'Студенттер',mygrades:'Менің бағаларым',myattendance:'Қатысуым'}
 const nav=[['overview','⌂',true],['journal','▦',isTeacher],['students','♙',isTeacher||role==='admin'],['mygrades','▤',isStudent],['myattendance','◷',isStudent]]
 return <div className="app-shell">
  <aside className="sidebar">
   <div className="brand"><img src="/college-logo.webp" alt="ITK College"/><span>БІЛІМ БЕРУ ПОРТАЛЫ</span></div>
   <nav>{nav.filter(x=>x[2]).map(([id,icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><span>{icon}</span>{titles[id]}</button>)}</nav>
   <div className="side-account"><div className="avatar">{current.name.slice(0,1)}</div><div className="account-info"><b>{current.name}</b><small>{isTeacher?'Оқытушы':isStudent?'Студент':'Әкімші'}</small></div><button className="exit" onClick={logout} title="Шығу">↗</button></div>
  </aside>
  <main className="main">
   <header className="topbar"><div><span>ITK College</span><i>/</i>{titles[tab]}</div><div className="top-right">{new Date().toLocaleDateString('kk-KZ')} <span className="live-dot"></span> Жүйеде</div></header>
   <section className="content">
   {tab==='overview'&&<>
    <div className="hero"><div><span className="eyebrow">ЖЕКЕ КАБИНЕТ</span><h1>Қош келдіңіз, {current.name.split(' ')[0]}!</h1><p>{isTeacher?'Топ журналы мен студенттердің үлгерімін бір жерден басқарыңыз.':'Бағаларыңыз бен сабаққа қатысуыңызды бақылаңыз.'}</p></div><div className="hero-mark">ITK</div></div>
    <div className="stats"><Stat label={isStudent?'БАҒАЛАР САНЫ':'СТУДЕНТТЕР САНЫ'} value={isStudent?ownGrades.length:managed.length} text={isStudent?'Тіркелген баға':'Топтағы студенттер'}/><Stat label={isStudent?'ОРТАША БАЛЛ':'ТОПТАР САНЫ'} value={isStudent?ownAverage:teacherGroups.length} text={isStudent?'100 балдық жүйе':'Бекітілген топ'}/><Stat label={isStudent?'СЕССИЯ ОРТАШАСЫ':'КЕШІККЕНДЕР'} value={isStudent?ownSession:attendance.filter(a=>a.status==='Кешікті').length} text={isStudent?'Емтихан нәтижесі':'Белгіленген кешігу'}/></div>
    <div className="panel"><div className="panel-title"><div><h2>{isTeacher?'Журналға жылдам өту':'Соңғы бағаларым'}</h2><p>{isTeacher?'Баға қою және қатысуды белгілеу':'Оқытушы енгізген нәтижелер'}</p></div>{isTeacher?<button className="primary" onClick={()=>setTab('journal')}>Журналды ашу</button>:<button className="subtle-btn" onClick={()=>setTab('mygrades')}>Барлық баға →</button>}</div>
     {!isStudent?<div className="teacher-note">Электронды журналдан топты және пәнді таңдаңыз. Баға мен сабаққа қатысу бір кестеде сақталады.</div>:ownGrades.length?<Table head={['Пән','Түрі','Күні','Баға']}>{ownGrades.slice().reverse().slice(0,6).map(g=><tr key={g.id}><td>{g.subject}</td><td>{g.type}</td><td>{g.type===DAILY?formatDate(g.date):'—'}</td><td><Pill n={g.score}/></td></tr>)}</Table>:<div className="empty">Әзірге баға енгізілмеген.</div>}
    </div></>}
   {tab==='journal'&&<>
    <Heading eye="ОҚЫТУШЫ КАБИНЕТІ" title="Электронды журнал" text="Студенттер тізімі, бағалар және сабаққа қатысу."/>
    <div className="panel">
     <div className="filters"><label>Оқу тобы<select value={group} onChange={e=>setGroup(e.target.value)}>{options(teacherGroups)}</select></label><label>Пән<select value={subject} onChange={e=>setSubject(e.target.value)}>{options(SUBJECTS)}</select></label><label>Бағалау түрі<select value={assessment} onChange={e=>setAssessment(e.target.value)}>{options([DAILY,...RUBEZH,'Сессия'])}</select></label>{isRubezh&&<label>Практикалық тапсырма<input value={taskName} onChange={e=>setTaskName(e.target.value)} placeholder="Мысалы: №1 жұмыс"/></label>}{isDaily&&<label>Күн<input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></label>}</div>
     {isRubezh&&<div className="info-strip">Әр студентке таңдаңыз: «Орташа балл» немесе «Өзім қоямын». Қорытынды орташа балл рубежка 1, рубежка 2 және сессиядан есептеледі.</div>}
     {isDaily&&<div className="info-strip">Күн автоматты түрде бүгінгі күнмен қойылады. Қатыспаған студентті қызыл, кешіккен студентті сары түспен белгілеңіз.</div>}
     <div className="journal-head"><div><h2>{group} · {subject}</h2><p>{students.length} студент{isDaily&&' · '+formatDate(selectedDate)}</p></div><div className="legend"><span><i className="red-dot"></i> Келмеді</span><span><i className="yellow-dot"></i> Кешікті</span></div></div>
     <div className="table-wrap journal-wrap"><table className="journal"><thead><tr><th className="number-col">№</th><th className="name-col">Студенттің аты-жөні</th>{dates.map(d=><th key={d} className="date-col">{formatDate(d)}<small>{d===today()?'БҮГІН':'БАҒА'}</small></th>)}{!isDaily&&<th className="current-col">Баға</th>}{isDaily&&<><th>Қатысу</th><th>Кешігу, мин.</th></>}<th>Орташа балл</th></tr></thead><tbody>
     {students.map((s,i)=>{const a=attendanceAt(s.id),state=statusDraft[s.id]||a?.status,auto=isRubezh&&modeOf(s.id)==='auto'
      return <tr key={s.id} className={!isDaily?'':state==='Келмеді'?'row-absent':state==='Кешікті'?'row-late':''}>
       <td className="number-col">{i+1}</td><td className="name-col"><b>{s.name}</b><small>{s.email}</small></td>
       {dates.map(d=>{const g=gradeAt(s.id,d),sel=d===selectedDate
        return <td key={d} className="grade-cell" style={sel?undefined:{cursor:'pointer'}} title={sel?undefined:'Бағаны өзгерту үшін басыңыз'} onClick={()=>!sel&&setSelectedDate(d)}>{sel?<input type="number" min="0" max="100" placeholder="0–100" aria-label="Баға" value={gradeDraft[s.id]??g??''} onChange={e=>draft(setGradeDraft,s.id,e.target.value)}/>:g!==undefined?<span className={'grade-chip '+tone(g)}>{g}</span>:<span className="dash">—</span>}</td>})}
       {!isDaily&&<td className="grade-cell">{isRubezh&&<select className="status-select" value={modeOf(s.id)} onChange={e=>setMode(s.id,e.target.value)}><option value="auto">Орташа балл</option><option value="manual">Өзім қоямын</option></select>} <input type="number" min="0" max="100" placeholder="0–100" disabled={auto} value={auto?autoScore(s.id,subject)??'':gradeDraft[s.id]??gradeAt(s.id)??''} onChange={e=>draft(setGradeDraft,s.id,e.target.value)}/></td>}
       {isDaily&&<><td><select className={'status-select'+(state==='Келмеді'?' status-absent':state==='Кешікті'?' status-late':'')} value={statusDraft[s.id]??a?.status??'Қатысты'} onChange={e=>setStatus(s.id,e.target.value)}>{options(['Қатысты','Кешікті','Келмеді'])}</select></td>
       <td><input className="minutes-input" type="number" min="0" max="600" disabled={state!=='Кешікті'} value={minutesDraft[s.id]??''} onChange={e=>draft(setMinutesDraft,s.id,e.target.value)} placeholder={a?.minutes||'0'}/></td></>}
       <td><Pill n={subjectAverage(s.id,subject)}/></td></tr>})}
     </tbody></table></div>
     <div className="journal-actions"><span>Баға мен қатысу деректері сақталғаннан кейін студент кабинетінде көрінеді.</span><button className="primary" onClick={save}>Өзгерістерді сақтау</button></div>{notice&&<p className="notice">{notice}</p>}
    </div></>}
   {tab==='students'&&<>
    <Heading eye="ТОП ҚҰРАМЫ" title="Студенттер" text="Студенттердің жеке деректері және оқу үлгерімі."/>
    <div className="panel"><div className="student-tools"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Аты-жөні бойынша іздеу"/><select value={filterGroup} onChange={e=>setFilterGroup(e.target.value)}>{options(['Барлық топ',...groupNames])}</select></div>
     <Table st={false} head={['№','Аты-жөні','Email / аккаунт','Тобы','Орташа баға','Кешігу саны']}>{managed.filter(s=>(filterGroup==='Барлық топ'||s.group===filterGroup)&&s.name.toLowerCase().includes(search.toLowerCase())).sort(byName).map((s,i)=><tr key={s.id}><td>{i+1}</td><td><b>{s.name}</b></td><td>{s.email}</td><td>{s.group}</td><td>{subjectsOf(s.id).map(n=><div key={n}>{n}: <Pill n={subjectAverage(s.id,n)}/></div>)}{!subjectsOf(s.id).length&&<span>—</span>}</td><td>{attendance.filter(a=>a.studentId===s.id&&a.status==='Кешікті').length}</td></tr>)}</Table></div></>}
   {tab==='mygrades'&&<>
    <Heading eye="СТУДЕНТ КАБИНЕТІ" title="Менің бағаларым" text="Сіздің пәндер бойынша бағаларыңыз және орташа нәтиже."/>
    <div className="stats"><Stat label="ОРТАША БАЛЛ" value={ownAverage} text="Барлық пән"/><Stat label="СЕССИЯ ОРТАШАСЫ" value={ownSession} text="Сессия бағалары"/><Stat label="БАҒАЛАР САНЫ" value={ownGrades.length} text="Журналдағы бағалар"/></div>
    {ownSubjects.map(name=>{const items=ownGrades.filter(g=>g.subject===name).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),auto=autoScore(current.id,name)
     const rows=[...items,...RUBEZH.filter(t=>auto!==undefined&&!items.some(g=>g.type===t)).map(t=>({id:t,type:t,score:auto,auto:true}))]
     return <div key={name} className="panel"><div className="panel-title"><div><h2>{name}</h2><p>Пән бойынша орташа балл</p></div><Pill n={subjectAverage(current.id,name)}/></div><Table head={['Бағалау түрі','Күні','Баға']}>{rows.map(g=><tr key={g.id}><td>{g.type}{g.task?' · '+g.task:''}{g.auto?' (автомат)':''}</td><td>{g.type===DAILY?formatDate(g.date):'—'}</td><td><Pill n={g.score}/></td></tr>)}</Table></div>})}
    {!ownGrades.length&&<div className="panel"><div className="empty">Әзірге баға жоқ.</div></div>}</>}
   {tab==='myattendance'&&<>
    <Heading eye="САБАҚҚА ҚАТЫСУ" title="Қатысуым" text="Сабаққа қатысу және кешігу тарихы."/>
    <div className="panel"><Table head={['Күні','Мәртебе','Кешіккен уақыты']}>{ownAttendance.map(a=><tr key={a.id}><td>{formatDate(a.date)}</td><td><b className={'attendance-pill '+(a.status==='Келмеді'?'absent':a.status==='Кешікті'?'late':'present')}>{a.status}</b></td><td>{a.status==='Кешікті'?a.minutes+' минут':'—'}</td></tr>)}</Table>{!ownAttendance.length&&<div className="empty">Қатысу деректері әлі енгізілмеген.</div>}</div></>}
   </section>
   <footer>© 2026 ITK College · Электронды білім беру порталы</footer>
  </main>
 </div>
}
