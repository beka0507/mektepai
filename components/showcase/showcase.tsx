"use client";
import Link from "next/link";
import {useEffect,useState,type FormEvent} from "react";
import { Activity, ArrowRight, Bell, BookOpen, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, GraduationCap, LayoutDashboard, MapPin, Menu, Plus, Search, ShieldCheck, Sparkles, Users, X } from "lucide-react";
import {roles,people,labels,pages,pageTitle,type Role,type Row} from "@/lib/showcase/data";
import styles from "./showcase.module.css";

type Store=Record<string,Row[]>;
const storageKey="mektepai-showcase-v1";
const fresh=():Store=>{
 const state:Store=Object.fromEntries(Object.entries(pages).map(([k,p])=>[k,p.rows.map(r=>({id:r.id,values:[...r.values]}))]));
 for(const role of Object.keys(roles) as Role[])state["profile-"+role]=pages.profile.rows.map((r,i)=>({id:r.id,values:i===0?[r.values[0],people[role]]:[...r.values]}));
 return state;
};
const isAdmin=(role:Role)=>role==="director"||role==="deputy";
const url=(role:Role,key="home")=>"/demo/"+role+(key==="home"?"":"/"+key);
const iconFor=(key:string)=>key==="home"?LayoutDashboard:key==="schedule"||key==="lessons"||key==="events"?CalendarDays:key==="notifications"||key==="announcements"?Bell:key==="map"?MapPin:["assistant","tutor","studio"].includes(key)?Sparkles:["teachers","students","parents","classes","children","my-class","enrollment"].includes(key)?Users:["assignments","grades","attendance"].includes(key)?ClipboardList:["progress","analytics"].includes(key)?Activity:BookOpen;
const newId=()=>typeof crypto!=="undefined"&&typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now().toString(36);
const initial=(role:Role)=>people[role].split(" ")[0];
const avg=(values:number[])=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):0;
const dateLabel=()=>new Intl.DateTimeFormat("kk-KZ",{dateStyle:"medium",timeZone:"Asia/Almaty"}).format(new Date());

function canEdit(role:Role,key:string){
 if(isAdmin(role))return !["audit","notifications","children","achievements","grades","assignments","profile","messages"].includes(key);
 if(role==="teacher")return ["assignments","attendance","materials","knowledge-base","profile","messages"].includes(key);
 if(role==="parent")return ["messages","profile"].includes(key);
 return ["community","profile"].includes(key);
}

export function Showcase({role,section}:{role:Role;section:string}){
 const [store,setStore]=useState<Store>(fresh);
 const [ready,setReady]=useState(false);
 const [menu,setMenu]=useState(false);
 const [query,setQuery]=useState("");
 const [notice,setNotice]=useState("");
 const [editor,setEditor]=useState<{id:string|null;values:string[]}|null>(null);
 const [detail,setDetail]=useState<Row|null>(null);
 const [response,setResponse]=useState("");
 const [score,setScore]=useState("95");
 const [feedback,setFeedback]=useState("");
 const [day,setDay]=useState("Барлығы");
 const [floor,setFloor]=useState("Барлығы");
 const [chat,setChat]=useState<{who:string;text:string}[]>([]);
 const [prompt,setPrompt]=useState("");
 const [topic,setTopic]=useState("Квадрат теңдеулер");
 const [lesson,setLesson]=useState("");
 useEffect(()=>{
  const defaults=fresh();
  try{
   const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
   if(saved&&typeof saved==="object")for(const k of Object.keys(defaults)){
    if(Array.isArray(saved[k])&&saved[k].every((r:Row)=>r&&typeof r.id==="string"&&Array.isArray(r.values)&&r.values.length===(pages[k]?.columns.length||2)&&r.values.every(v=>typeof v==="string")))defaults[k]=saved[k];
    for(const k of Object.keys(saved))if(k.startsWith("answer-")&&Array.isArray(saved[k])&&saved[k].length===1&&Array.isArray(saved[k][0]?.values)&&typeof saved[k][0].values[0]==="string")defaults[k]=saved[k];
   }
  }catch{}
  setStore(defaults);setReady(true);
 },[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify(store))}catch{}},[ready,store]);
 useEffect(()=>{setQuery("");setDetail(null);setEditor(null);setMenu(false);setDay("Барлығы");setNotice("");setChat([]);setLesson("");},[role,section]);
 const list=(k:string)=>store[k]||[];
 const activeKey=section==="lessons"?"schedule":section==="my-class"?"students":section;
 const storeKey=activeKey==="profile"?"profile-"+role:activeKey;
 const page=pages[activeKey];
 const admin=isAdmin(role);
 
 const attendanceRows=list("attendance").filter(r=>r.values[1]==="Әлихан Демо");
 const gradeAverage=avg(list("grades").map(r=>Number(r.values[2])).filter(Number.isFinite));
 const present=attendanceRows.length?Math.round(attendanceRows.filter(r=>["Қатысты","Кешікті"].includes(r.values[3])).length/attendanceRows.length*100):0;
 const pending=list("assignments").filter(r=>r.values[4]==="Орындалуда").length;
 const reviewCount=list("assignments").filter(r=>r.values[4]==="Тапсырылды").length;
 const newCount=list("notifications").filter(r=>r.values[3]==="Жаңа").length;
 const name=list("profile-"+role)[0]?.values[1]||people[role];
 function mutate(key:string,fn:(r:Row[])=>Row[],message:string){
  setStore(old=>({...old,[key]:fn(old[key]||[])}));setNotice(message);setDetail(null);setEditor(null);
 }
 function audit(action:string){
  setStore(old=>({...old,audit:[{id:newId(),values:[people[role],action,pageTitle(activeKey),dateLabel()]},...(old.audit||[])]}));
 }
 function save(e:FormEvent){
  e.preventDefault();if(!editor||!page)return;
  const values=editor.values.map(x=>x.trim());if(values.some(x=>!x))return;
  if(activeKey==="assignments"&&values[5]!=="—"&&(!Number.isFinite(Number(values[5]))||Number(values[5])<0||Number(values[5])>100)){setNotice("Балл 0–100 аралығында болуы тиіс.");return;}
  if(activeKey==="schedule"){
   const time=/^(\d{2}:\d{2})[–-](\d{2}:\d{2})$/.exec(values[1]);
   if(!time||time[1]>=time[2]){setNotice("Уақытты 08:00–08:45 форматында енгізіңіз.");return;}
   const conflict=list("schedule").some(r=>{const t=/^(\d{2}:\d{2})[–-](\d{2}:\d{2})$/.exec(r.values[1]);return r.id!==editor.id&&r.values[0]===values[0]&&t&&time[1]<t[2]&&time[2]>t[1]&&(r.values[3]===values[3]||r.values[4]===values[4]||r.values[5]===values[5]);});
   if(conflict){setNotice("Кесте қайшылығы: мұғалім, сынып немесе кабинет бос емес.");return;}
  }
  const id=editor.id||newId();
  mutate(storeKey,rows=>editor.id?rows.map(r=>r.id===id?{id,values}:r):[{id,values},...rows],"Демо жазба сақталды.");audit(editor.id?"Жазба жаңартылды":"Жаңа жазба қосылды");
 }
 function changeStatus(row:Row,index:number,value:string){
  if(activeKey==="enrollment"&&value==="Мақұлданды"){
    const [name,kind,details]=row.values;
    setStore(old=>{const key=kind==="Оқушы"?"students":kind==="Мұғалім"?"teachers":kind==="Ата-ана"?"parents":null;
      if(!key||old[key].some(r=>r.values[0]===name))return old;
      const values=key==="students"?[name,details,"—","Белсенді"]:key==="teachers"?[name,details,"Бекітілмеген","Белсенді"]:[name,details,"8А","Расталған"];
      return {...old,[key]:[{id:newId(),values},...old[key]]};});
  }
  mutate(activeKey,rows=>rows.map(r=>r.id===row.id?{...r,values:r.values.map((v,i)=>i===index?value:v)}:r),"Демо күйі жаңартылды.");audit(value);
 }
 function submitWork(row:Row){
  if(!response.trim())return;
  setStore(old=>({...old,assignments:old.assignments.map(r=>r.id===row.id?{...r,values:r.values.map((v,i)=>i===4?"Тапсырылды":v)}:r),["answer-"+row.id]:[{id:row.id,values:[response]}],notifications:[{id:newId(),values:["Тапсырма тапсырылды",row.values[0],"Бүгін","Жаңа"]},...old.notifications]}));setNotice("Жауап демо мұғалімге жіберілді.");setResponse("");setDetail(null);
 }
 function gradeWork(row:Row){
  if(!score.trim()||!Number.isFinite(Number(score))||Number(score)<0||Number(score)>100){setNotice("Балл 0–100 аралығында болуы тиіс.");return;}
  setStore(old=>({...old,assignments:old.assignments.map(r=>r.id===row.id?{...r,values:r.values.map((v,i)=>i===4?"Бағаланды":i===5?score:v)}:r),grades:[{id:"grade-"+row.id,values:[row.values[1],row.values[0],score,"2026-12-02",feedback||"Жақсы жұмыс"]},...old.grades.filter(r=>r.id!=="grade-"+row.id)],notifications:[{id:newId(),values:["Жаңа баға",row.values[0]+" · "+score+" балл","Бүгін","Жаңа"]},...old.notifications]}));setNotice("Баға сақталды. Оқушы және ата-ана демо кабинеттерінде көрінеді.");setDetail(null);setFeedback("");
 }
 function reset(){if(!window.confirm("Демо өзгерістерді бастапқы күйге қайтару керек пе?"))return;setStore(fresh());setNotice("Демо деректер қалпына келтірілді.");setDetail(null);setEditor(null);}
 function exportCsv(){
  if(!page)return;
  const csv=[page.columns,...visible.map(r=>r.values)].map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(";")).join("\n");
  const href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=href;a.download="mektepai-demo-"+activeKey+".csv";a.click();URL.revokeObjectURL(href);
 }
 const rows=list(storeKey);
 const visible=rows.filter(r=>{
  if(["student","parent"].includes(role)&&activeKey==="attendance"&&r.values[1]!=="Әлихан Демо")return false;
  if(["student","parent"].includes(role)&&["schedule","assignments"].includes(activeKey)&&r.values[activeKey==="schedule"?4:2]!=="8А")return false;
  if(section==="lessons"&&role==="teacher"&&r.values[3]!=="Дана Демо")return false;
  if(section==="my-class"&&r.values[1]!=="8А")return false;
  if(section==="classes"&&role==="teacher"&&!list("teachers").find(t=>t.values[0]==="Дана Демо")?.values[2].split(",").map(x=>x.trim()).includes(r.values[0]))return false;
  if(activeKey==="schedule"&&day!=="Барлығы"&&r.values[0]!==day)return false;
  return r.values.join(" ").toLowerCase().includes(query.toLowerCase());
 });
 const cards:Record<Role,[string,string,string][]>={student:[["Үлгерім",gradeAverage+"%","grades"],["Тапсырмалар",String(pending),"assignments"],["Қатысу",present+"%","attendance"],["Жетістіктер",String(list("achievements").length),"achievements"]],teacher:[["Менің сыныптарым",String(list("teachers").find(t=>t.values[0]==="Дана Демо")?.values[2].split(",").filter(x=>x.trim()).length||0),"classes"],["Тексерілетін жұмыс",String(reviewCount),"assignments"],["Сабақтар",String(list("schedule").filter(r=>r.values[3]==="Дана Демо").length),"lessons"],["Оқу материалдары",String(list("materials").length),"materials"]],parent:[["Баланың үлгерімі",gradeAverage+"%","grades"],["Қатысу",present+"%","attendance"],["Тапсырмалар",String(pending),"assignments"],["Хабарламалар",String(newCount),"notifications"]],director:[["Оқушылар",String(list("students").length),"students"],["Мұғалімдер",String(list("teachers").length),"teachers"],["Сыныптар",String(list("classes").length),"classes"],["Өтінімдер",String(list("enrollment").filter(r=>r.values[3]==="Қаралуда").length),"enrollment"]],deputy:[["Сыныптар",String(list("classes").length),"classes"],["Мұғалімдер",String(list("teachers").length),"teachers"],["Сабақтар",String(list("schedule").length),"schedule"],["Қатысу",present+"%","attendance"]]};
 function bars(){return <div className={styles.bars}>{list("grades").map(r=><div key={r.id} className={styles.barRow}><span>{r.values[0]}</span><div className={styles.track}><i style={{width:Math.min(100,Math.max(0,Number(r.values[2])||0))+"%"}}/></div><b>{r.values[2]}%</b></div>)}</div>}
 function smallRows(key:string,limit=4){return <div className={styles.smallRows}>{list(key).slice(0,limit).map(r=><div key={r.id}><span><b>{r.values[0]}</b><small>{r.values.slice(1,3).join(" · ")}</small></span><span className={styles.tag}>{r.values[r.values.length-1]}</span></div>)}</div>}
 function ask(e:FormEvent){e.preventDefault();const q=prompt.trim();if(!q)return;const lower=q.toLowerCase();const reply=lower.includes("кесте")?"8А сыныбының үлгі кестесі: дүйсенбі 08:00 математика, 08:55 информатика. Толық кестені мәзірден ашыңыз.":lower.includes("теңдеу")?"Квадрат теңдеуді ax²+bx+c=0 түріне келтіріңіз. D=b²−4ac. Мысалы, x²−5x+6=0 үшін D=1, түбірлері 2 және 3.":lower.includes("python")?"Python тілінде for циклі тізім элементтерін кезекпен өңдейді. Мысалы: for i in range(5): print(i).":"Бұл демонстрациялық көмекші. Кесте, квадрат теңдеу немесе Python туралы сұрап көріңіз.";setChat(old=>[...old,{who:"Сіз",text:q},{who:"Демо көмекші",text:reply}]);setPrompt("");}
 function generate(e:FormEvent){e.preventDefault();setLesson("Сабақ тақырыбы: "+topic+"\nМақсат: тақырыптың негізгі ұғымдарын түсіндіру және қолдану.\n5 мин — ұйымдастыру және өткенді қайталау.\n15 мин — жаңа тақырып, мұғалімнің мысалы.\n15 мин — жұптық деңгейлік тапсырма.\n10 мин — қалыптастырушы бағалау және рефлексия.\nДескриптор: негізгі ережені атайды; мысалды түсіндіреді; тапсырманы дербес орындайды.\nҮй жұмысы: тақырып бойынша үш тапсырма құрастыру.")}
 return <main className={styles.root}>
  <header className={styles.top}><Link href="/login" className={styles.brand}><span><Sparkles size={19}/></span>Mektep<b>AI</b></Link><div className={styles.topRight}><span className={styles.demoTag}>ДЕМО · ҮЛГІ ДЕРЕКТЕР</span><select aria-label="Демо рөл" value={role} onChange={e=>{window.location.href=url(e.target.value as Role)}}>{Object.entries(labels).map(([r,l])=><option key={r} value={r}>{l}</option>)}</select><Link className={styles.exit} href="/login">Шығу</Link><button className={styles.mobile} onClick={()=>setMenu(!menu)} aria-label="Мәзір">{menu?<X/>:<Menu/>}</button></div></header>
  <div className={styles.shell}>
   <aside className={styles.sidebar+" "+(menu?styles.open:"")}><div className={styles.school}><span className={styles.avatar}><GraduationCap/></span><div><b>MektepAI мектебі</b><small>{labels[role]} кеңістігі · Демо</small></div></div><p className={styles.navCaption}>ЖҰМЫС КЕҢІСТІГІ</p><nav>{roles[role].map(key=>{const Icon=iconFor(key);return <Link key={key} href={url(role,key)} aria-current={key===section?"page":undefined} className={key===section?styles.selected:""}><Icon size={18}/><span>{pageTitle(key)}</span>{key==="notifications"&&newCount>0&&<i>{newCount}</i>}</Link>})}</nav><div className={styles.user}><span className={styles.avatar}>{initial(role)[0]}</span><div><b>{name}</b><small>{labels[role]}</small></div></div><button className={styles.reset} onClick={reset}>Демо деректерді қалпына келтіру</button></aside>
   <section className={styles.content}><div className={styles.crumb}>{labels[role]} <ChevronRight size={13}/> {pageTitle(section)}</div><div className={styles.banner}><ShieldCheck size={19}/><span><b>Демонстрациялық орта.</b> Бұл нақты мектеп емес. Өзгерістер осы браузерде ғана сақталады.</span></div>
   <div className={styles.heading}><div><h1>{section==="home"?"Сәлем, "+initial(role)+"!":pageTitle(section)}</h1><p>{section==="home"?"Бүгінгі жұмыс кеңістігі":page?.desc||"Мектептің интеллектуалды цифрлық ортасы"}</p></div><span className={styles.year}>2026–2027 · 2-тоқсан</span></div>
   {notice&&<div role="status" className={styles.notice}><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice("")} aria-label="Жабу"><X size={16}/></button></div>}
   {section==="home"?<>
    <div className={styles.hero}><div><span>MEKTEPAI / {labels[role].toUpperCase()}</span><h2>{role==="student"?"Білімге бір қадам алға":role==="teacher"?"Сабаққа дайын жұмыс кеңістігі":role==="parent"?"Балаңыздың оқу жолы":role==="director"?"Мектепті бір жерден басқарыңыз":"Оқу процесін үйлестіру"}</h2><p>{role==="student"?"Сабақ, тапсырма және жеке оқу көмекшісі.":role==="teacher"?"Тапсырма жариялап, жұмыстарды бағалаңыз.":role==="parent"?"Бағалар мен қатысуды бақылаңыз.":"Мектеп құрылымы, өтінімдер және аналитика."}</p><Link href={url(role,admin?"enrollment":role==="teacher"?"assignments":role==="parent"?"grades":"schedule")}>Жұмысты бастау <ArrowRight size={17}/></Link></div><div className={styles.heroIcon}><GraduationCap size={90}/></div></div>
    <div className={styles.stats}>{cards[role].map(([label,value,key])=>{const Icon=iconFor(key);return <Link className={styles.stat} key={key} href={url(role,key)}><Icon size={21}/><span>{label}</span><strong>{value}</strong><small>Үлгі көрсеткіш <ArrowRight size={13}/></small></Link>})}</div>
    <div className={styles.two}><article className={styles.panel}><h2>{admin?"Соңғы өтінімдер":"Оқу тапсырмалары"}</h2>{smallRows(admin?"enrollment":"assignments")}<Link className={styles.more} href={url(role,admin?"enrollment":"assignments")}>Барлығын көру <ArrowRight size={15}/></Link></article><article className={styles.panel}><h2>{role==="teacher"?"Сабақ кестесі":"Үлгерім динамикасы"}</h2>{role==="teacher"?smallRows("schedule"):bars()}</article></div>
    <article className={styles.panel}><h2>Мектеп жаңалықтары</h2>{smallRows("announcements")}</article>
   </>:section==="progress"||section==="analytics"?<><div className={styles.stats}>{cards[role].map(([l,v,k])=><Link className={styles.stat} href={url(role,k)} key={k}><span>{l}</span><strong>{v}</strong></Link>)}</div><div className={styles.two}><article className={styles.panel}><h2>Пәндер бойынша үлгерім</h2>{bars()}</article><article className={styles.panel}><h2>Қатысу және тапсырмалар</h2><div className={styles.ring} style={{background:"conic-gradient(#267d77 "+present+"%,#e0e9e7 0)"}}><span>{present}%</span></div><p>Үлгі қатысу · {pending} орындалмаған тапсырма</p></article></div><article className={styles.panel}><h2>Ұсыныс</h2><p>Математика есептерін қайталау, тапсырмаларды мерзімінде орындау және сабаққа қатысуды тұрақты бақылау.</p></article></>:section==="map"?<article className={styles.panel}><h2>Кабинеттер картасы</h2><div className={styles.filters}>{["Барлығы","1","2","3"].map(f=><button key={f} className={floor===f?styles.activeFilter:""} onClick={()=>setFloor(f)}>{f==="Барлығы"?f:f+"-қабат"}</button>)}</div><div className={styles.map}>{list("rooms").filter(r=>floor==="Барлығы"||r.values[2]===floor).map(r=><button key={r.id} onClick={()=>setNotice(r.values[0]+" кабинет · "+r.values[2]+"-қабат · "+r.values[1])}><MapPin/><strong>{r.values[0]}</strong>{r.values[1]}<small>{r.values[2]}-қабат</small></button>)}</div><p>Бұл шартты жоспар, нақты ғимарат картасы емес.</p></article>:section==="assistant"||section==="tutor"?<article className={styles.panel}><h2><Sparkles size={20}/> Демо AI көмекші</h2><p>Алдын ала дайындалған жауаптар. Сыртқы AI қызметіне сұрау жіберілмейді.</p><div className={styles.chat}>{chat.length?chat.map((m,i)=><div key={i} className={m.who==="Сіз"?styles.mine:styles.bot}><b>{m.who}</b><p>{m.text}</p></div>):<p>Сабақ кестесі, квадрат теңдеу немесе Python туралы сұраңыз.</p>}</div><form className={styles.inlineForm} onSubmit={ask}><input aria-label="Сұрақ" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Сұрағыңызды жазыңыз" required/><button className={styles.primary}>Жіберу</button></form></article>:section==="studio"?<article className={styles.panel}><h2>ҚМЖ үлгісін құрастыру</h2><p>Дайын шаблон негізіндегі демонстрация. Нақты AI генерациясы емес.</p><form className={styles.inlineForm} onSubmit={generate}><input aria-label="Сабақ тақырыбы" value={topic} onChange={e=>setTopic(e.target.value)} required/><button className={styles.primary}>Жоспар жасау</button></form>{lesson&&<><pre className={styles.lesson}>{lesson}</pre><button className={styles.primary} onClick={()=>{mutate("materials",r=>[{id:newId(),values:[topic+" · ҚМЖ","Информатика","Мәтін","Жарияланды"]},...r],"ҚМЖ үлгісі материалдарға қосылды.");}}>Материалға сақтау</button></>}</article>:page?<article className={styles.panel}>
    <div className={styles.tableHead}><h2>{page.title} <span className={styles.count}>{visible.length}</span></h2><div className={styles.actions}><button className={styles.secondary} onClick={exportCsv}>CSV экспорт</button>{canEdit(role,activeKey)&&<button className={styles.primary} onClick={()=>{setDetail(null);setEditor({id:null,values:page.columns.map((_,i)=>activeKey==="assignments"&&i===4?"Орындалуда":activeKey==="assignments"&&i===5?"—":"")})}}><Plus size={16}/>{page.action}</button>}</div></div>
    <label className={styles.search}><Search size={17}/><input aria-label="Іздеу" placeholder="Іздеу..." value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {activeKey==="schedule"&&<div className={styles.filters}>{["Барлығы","Дүйсенбі","Сейсенбі","Сәрсенбі","Бейсенбі","Жұма"].map(d=><button key={d} className={day===d?styles.activeFilter:""} onClick={()=>setDay(d)}>{d}</button>)}</div>}
    {editor&&<form className={styles.editor} onSubmit={save}><h3>{editor.id?"Жазбаны өзгерту":page.action}</h3><div className={styles.formGrid}>{page.columns.map((column,i)=><label key={column}>{column}<input required maxLength={500} value={editor.values[i]||""} onChange={e=>setEditor({...editor,values:editor.values.map((v,j)=>i===j?e.target.value:v)})}/></label>)}</div><div className={styles.actions}><button className={styles.primary}>Сақтау</button><button type="button" className={styles.secondary} onClick={()=>setEditor(null)}>Бас тарту</button></div></form>}
    <div className={styles.tableWrap}><table><thead><tr>{page.columns.map(c=><th key={c}>{c}</th>)}<th>Әрекет</th></tr></thead><tbody>{visible.map(r=><tr key={r.id}>{r.values.map((v,i)=><td key={i}>{["Күйі","Байланыс"].includes(page.columns[i])?<span className={styles.tag}>{v}</span>:v}</td>)}<td><button className={styles.linkButton} onClick={()=>{setEditor(null);setDetail(r);setResponse("");setScore(r.values[5]&&r.values[5]!=="—"?r.values[5]:"95");setFeedback("")}}>Ашу <ChevronRight size={14}/></button></td></tr>)}</tbody></table>{!visible.length&&<p className={styles.empty}>Сәйкес жазба табылмады.</p>}</div>
    {detail&&<div className={styles.editor}><div className={styles.tableHead}><h3>{detail.values[0]}</h3><button className={styles.secondary} onClick={()=>setDetail(null)}>Жабу</button></div><dl>{page.columns.map((c,i)=><div key={c}><dt>{c}</dt><dd>{detail.values[i]}</dd></div>)}</dl>
      {activeKey==="enrollment"&&admin&&detail.values[3]==="Қаралуда"&&<div className={styles.actions}><button className={styles.primary} onClick={()=>changeStatus(detail,3,"Мақұлданды")}>Мақұлдау</button><button className={styles.secondary} onClick={()=>changeStatus(detail,3,"Қабылданбады")}>Қабылдамау</button></div>}
      {activeKey==="notifications"&&<button className={styles.primary} onClick={()=>changeStatus(detail,3,"Оқылды")}>Оқылды деп белгілеу</button>}
      {activeKey==="community"&&role==="student"&&<button className={styles.primary} onClick={()=>changeStatus(detail,3,"Қосылды")}>Қатысу / қосылу</button>}
      {activeKey==="assignments"&&role==="student"&&detail.values[4]==="Орындалуда"&&<form onSubmit={e=>{e.preventDefault();submitWork(detail)}}><label>Жауабыңыз<textarea required value={response} onChange={e=>setResponse(e.target.value)}/></label><button className={styles.primary}>Тапсырманы жіберу</button></form>}
      {activeKey==="assignments"&&role==="teacher"&&["Тапсырылды","Бағаланды"].includes(detail.values[4])&&<form onSubmit={e=>{e.preventDefault();gradeWork(detail)}}><p><b>Оқушы жауабы:</b> {list("answer-"+detail.id)[0]?.values[0]||"Үлгі жауап: тапсырма орындалды, шешу жолы көрсетілді."}</p><label>Балл<input type="number" min="0" max="100" required value={score} onChange={e=>setScore(e.target.value)}/></label><label>Кері байланыс<textarea value={feedback} onChange={e=>setFeedback(e.target.value)}/></label><button className={styles.primary}>Бағалау</button></form>}
      {activeKey==="children"&&<Link className={styles.primary} href={url(role,"grades")}>Баланың бағаларын ашу</Link>}
      {["materials","knowledge-base"].includes(activeKey)&&<p className={styles.document}>Үлгі құжат: {detail.values[0]}. Бұл материал оқу процесін ұйымдастыруға арналған демонстрациялық жазба. Нақты файл тіркелмеген.</p>}
      {canEdit(role,activeKey)&&<div className={styles.actions}><button className={styles.secondary} onClick={()=>{setEditor({id:detail.id,values:[...detail.values]});setDetail(null)}}>Өңдеу</button><button className={styles.danger} onClick={()=>{if(window.confirm("Демо жазбаны өшіру керек пе?")){mutate(storeKey,r=>r.filter(x=>x.id!==detail.id),"Демо жазба өшірілді.");audit("Жазба өшірілді");}}}>Өшіру</button></div>}
    </div>}
   </article>:null}
   <footer className={styles.footer}>MektepAI · таныстыру нұсқасы · Нақты аккаунттар мен мектеп базасынан бөлек</footer>
   </section>
  </div>
 </main>
}
