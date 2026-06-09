import { useState, useRef, useEffect } from "react";

// Add print styles for PDF export
const printStyles = `
@media print {
  body * { visibility: hidden !important; }
  .quote-print-area, .quote-print-area * { visibility: visible !important; }
  .quote-print-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: white !important; padding: 20px !important; }
  .no-print { display: none !important; }
}
`;

const today = new Date();
const fmt = d => d.toISOString().split("T")[0];
const daysLeft = end => Math.ceil((new Date(end) - today) / 86400000);
const ROLES = ["אינסטלטור","חשמלאי","צבעי","נגר","טייח","גבס","ריצוף","מזגנים","אלומיניום","שיש","גגות","מנעולן","גינון","פועל כללי","אחר"];

const initialJobs = [
  { id:1, client:"דוד כהן", phone:"054-1234567", phone2:"", phone3:"", email:"", address:"תל אביב, דיזנגוף 12", works:["שיפוץ מטבח","החלפת ריצוף"], total:18000, paid:10000,
    start:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()-5)),
    end:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+3)),
    workers:[{id:1,name:"יוסי",role:"אינסטלטור",salary:2000},{id:2,name:"מוטי",role:"צבעי",salary:1500}],
    materials:[{id:1,name:"אריחים",from:"ACE",price:2000,bought:true},{id:2,name:"צבע",from:"רנגו",price:500,bought:false}],
    notes:"הלקוח רוצה גמר עד שישי",
    quoteItems:[{id:1,desc:"פירוק מטבח ישן",qty:1,price:2000},{id:2,desc:"אינסטלציה חדשה",qty:1,price:5000},{id:3,desc:"ריצוף",qty:20,price:400}],
    paymentTerms:"30% מקדמה בחתימה\n70% בסיום העבודה\nהצעה תקפה ל-30 יום",
    photos:[], signature:null, completed:false
  },
  { id:2, client:"שרה לוי", phone:"052-9876543", phone2:"", phone3:"", email:"sara@email.com", address:"רעננה, השרון 5", works:["שיפוץ חדר אמבטיה"], total:9500, paid:9500,
    start:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()-20)),
    end:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()-2)),
    workers:[{id:1,name:"אבי",role:"אינסטלטור",salary:3000}],
    materials:[{id:1,name:"כלים סניטריים",from:"סנהדריה",price:3000,bought:true}],
    notes:"", quoteItems:[{id:1,desc:"חדר אמבטיה מלא",qty:1,price:9500}],
    paymentTerms:"שולם במלואו",
    photos:[], signature:"signed", completed:true
  },
  { id:3, client:"משה ישראלי", phone:"050-5554443", phone2:"050-1112223", phone3:"", email:"moshe@gmail.com", address:"חיפה, הרצל 3", works:["בניית מרפסת"], total:25000, paid:5000,
    start:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+2)),
    end:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+30)),
    workers:[], materials:[{id:1,name:"ברזל",from:"כץ חומרי בניין",price:8000,bought:false}],
    notes:"לאשר תוכניות לפני התחלה", quoteItems:[],
    paymentTerms:"30% מקדמה\n70% בסיום",
    photos:[], signature:null, completed:false
  }
];

export default function App() {
  // Inject print styles on mount
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = printStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const [screen, setScreen] = useState("login");
  const [mainTab, setMainTab] = useState("jobs");
  const [userName, setUserName] = useState("משה קבלן");
  const [jobs, setJobs] = useState(initialJobs);
  const [selected, setSelected] = useState(null);
  const [detailTab, setDetailTab] = useState("info");
  const [showAddJob, setShowAddJob] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [showSigPad, setShowSigPad] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [guideStep, setGuideStep] = useState(0);
  const [guideSeen, setGuideSeen] = useState(false);
  const [trialDays, setTrialDays] = useState(23);
  const [subscribed, setSubscribed] = useState(false);
  const [autoRenew, setAutoRenew] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [renewalDate, setRenewalDate] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [remoteSignUrl, setRemoteSignUrl] = useState(null);
  const [form, setForm] = useState({client:"",phone:"",phone2:"",phone3:"",email:"",address:"",works:[""],total:"",paid:"",start:"",end:"",notes:""});
  const [newWorker, setNewWorker] = useState({name:"",role:ROLES[0],salary:""});
  const [newMat, setNewMat] = useState({name:"",from:"",price:""});
  const [newItem, setNewItem] = useState({desc:"",qty:"1",price:""});
  const [saved, setSaved] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [completedFilter, setCompletedFilter] = useState({from:"",to:""});
  const [quotesFilter, setQuotesFilter] = useState({from:"",to:""});
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState({name:"משה קבלן",phone:"050-1234567",email:"moshe@example.com",license:"12345",address:"תל אביב",logo:null});
  const [editProfile, setEditProfile] = useState({...profile});
  // New states for device management, storage, grace period
  const [devices, setDevices] = useState([{id:1,name:"Samsung Galaxy S23",lastActive:"היום",current:true}]);
  const [storageUsed, setStorageUsed] = useState(120); // MB
  const [storageLimit, setStorageLimit] = useState(500); // MB for Solo plan
  const [gracePeriod, setGracePeriod] = useState(0); // days remaining in grace period
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [showDevices, setShowDevices] = useState(false);
  const [showOfflineError, setShowOfflineError] = useState(false);
  const [paywallReason, setPaywallReason] = useState("trial"); // trial, storage, jobs, quotes, subscription
  const sigCanvas = useRef(null);
  const sigDrawing = useRef(false);
  const fileRef = useRef(null);
  const logoRef = useRef(null);

  function prevMonth(){if(currentMonth===0){setCurrentMonth(11);setCurrentYear(y=>y-1);}else setCurrentMonth(m=>m-1);}
  function nextMonth(){if(currentMonth===11){setCurrentMonth(0);setCurrentYear(y=>y+1);}else setCurrentMonth(m=>m+1);}
  // Job appears in all months it spans (from start to end date)
  const monthJobs=jobs.filter(j=>{
    if(j.completed)return false;
    const monthStart = new Date(currentYear, currentMonth, 1);
    const monthEnd = new Date(currentYear, currentMonth + 1, 0); // Last day of month
    const jobStart = j.start ? new Date(j.start) : new Date(j.end);
    const jobEnd = new Date(j.end);
    // Job appears if it overlaps with this month
    return jobStart <= monthEnd && jobEnd >= monthStart;
  });
  const monthName=new Date(currentYear,currentMonth,1).toLocaleDateString("he-IL",{month:"long",year:"numeric"});
  const monthTotal=monthJobs.reduce((s,j)=>s+j.total,0);
  const monthPaid=monthJobs.reduce((s,j)=>s+j.paid,0);
  const monthWorkerCost=monthJobs.reduce((s,j)=>(j.workers||[]).reduce((ws,w)=>ws+(w.salary||0),0)+s,0);
  const monthMatCost=monthJobs.reduce((s,j)=>(j.materials||[]).reduce((ms,m)=>ms+m.price,0)+s,0);
  const monthCost=monthWorkerCost+monthMatCost;

  function buildNotifications(){
    const n=[];
    jobs.forEach(j=>{
      const dl=daysLeft(j.end);
      if(!j.completed&&j.paid<j.total){
        if(dl<0)n.push({jobId:j.id,type:"late",msg:`${j.client} — עבודה באיחור!`,color:"#ef4444"});
        else if(dl<=3)n.push({jobId:j.id,type:"soon",msg:`${j.client} — נותרו ${dl} ימים לסיום`,color:"#f97316"});
      }
    });
    return n;
  }

  function handleGoogleLogin(){
    // Check if trial expired - show paywall
    if(trialDays <= 0 && !subscribed){
      setShowPaywall(true);
      setScreen("home");
      return;
    }
    setUserName("משה קבלן");
    setNotifications(buildNotifications());
    // Only show guide if not seen before
    if(!guideSeen){
      setShowGuide(true);
    }
    setScreen("home");
    setMainTab("jobs");
  }

  function handleLogoUpload(e){
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{
      setEditProfile(p=>({...p,logo:ev.target.result}));
      if(!editingProfile){setProfile(p=>({...p,logo:ev.target.result}));}
    };
    reader.readAsDataURL(file);
  }

  function sendRemoteSignature(){
    const signId=Math.random().toString(36).substring(2,8);
    const url=`https://buildflow.co.il/sign/${signId}`;
    setRemoteSignUrl(url);
    const phone=(selected.phone||"").replace(/-/g,"").substring(1);
    const msg=`שלום ${selected.client}, אנא חתום על הצעת המחיר בקישור:\n${url}`;
    window.open(`https://wa.me/972${phone}?text=${encodeURIComponent(msg)}`,"_blank");
    // Simulate signature received after 3 seconds
    setTimeout(()=>{
      updateSelected({...selected,signature:"signed"});
      alert("✅ חתימה התקבלה מהלקוח!");
    },3000);
  }

  function printQuote(){
    window.print();
  }

  function downloadPDF(){
    // Trigger print dialog for PDF save
    window.print();
    alert("💾 לשמירת PDF: בחר \"Save as PDF\" בחלון ההדפסה");
  }

  // Paywall check - blocks features if trial expired, storage full, or read-only mode
  function checkPaywall(){
    // Check read-only mode first
    if(readOnlyMode){
      setPaywallReason("subscription");
      setShowPaywall(true);
      return false;
    }
    // Check storage limit
    if(storageUsed >= storageLimit){
      setPaywallReason("storage");
      setShowPaywall(true);
      return false;
    }
    // Check trial expired
    if(!subscribed && trialDays <= 0){
      setPaywallReason("trial");
      setShowPaywall(true);
      return false;
    }
    return true;
  }

  // Tab switch with paywall check (settings always allowed)
  function switchTab(tab){
    if(tab !== "settings" && !checkPaywall()) return;
    setMainTab(tab);
  }

  function openJob(job){if(!checkPaywall())return;setSelected({...job});setDetailTab("info");setScreen("detail");}
  function updateSelected(u){setSelected(u);setJobs(j=>j.map(x=>x.id===u.id?u:x));}
  function deleteJob(){if(window.confirm("למחוק עבודה זו?")){setJobs(j=>j.filter(x=>x.id!==selected.id));setScreen("home");}}
  function deleteCompletedJob(jobId){if(window.confirm("למחוק עבודה זו?")){setJobs(j=>j.filter(x=>x.id!==jobId));}}
  // Delete quote also deletes the associated job (#35)
  function deleteQuote(jobId){if(window.confirm("למחוק את ההצעה והעבודה?")){setJobs(j=>j.filter(x=>x.id!==jobId));}}

  function addJob(){
    if(!checkPaywall())return;
    if(!form.client||!form.total)return;
    // Default end date to today if not set - so job appears in current month dashboard
    const today = new Date().toISOString().split('T')[0];
    const newJob = {
      id:Date.now(),
      ...form,
      works:form.works.filter(w=>w),
      total:Number(form.total),
      paid:Number(form.paid)||0,
      start: form.start || today,
      end: form.end || today,
      workers:[],
      materials:[],
      quoteItems:[],
      paymentTerms:"30% מקדמה\n70% בסיום",
      photos:[],
      signature:null,
      completed:false
    };
    setJobs(p=>[...p,newJob]);
    setForm({client:"",phone:"",phone2:"",phone3:"",email:"",address:"",works:[""],total:"",paid:"",start:"",end:"",notes:""});
    setSaved(true);
    setTimeout(()=>{setSaved(false);setShowAddJob(false);},1200);
  }

  function addWorker(){if(!checkPaywall())return;if(!newWorker.name)return;updateSelected({...selected,workers:[...selected.workers,{id:Date.now(),...newWorker,salary:Number(newWorker.salary)||0}]});setNewWorker({name:"",role:ROLES[0],salary:""});}
  function deleteWorker(wid){updateSelected({...selected,workers:selected.workers.filter(w=>w.id!==wid)});}
  function toggleMat(mid){updateSelected({...selected,materials:selected.materials.map(m=>m.id===mid?{...m,bought:!m.bought}:m)});}
  function addMat(){if(!checkPaywall())return;if(!newMat.name)return;updateSelected({...selected,materials:[...selected.materials,{id:Date.now(),...newMat,price:Number(newMat.price)||0,bought:false}]});setNewMat({name:"",from:"",price:""});}
  function deleteMat(mid){updateSelected({...selected,materials:selected.materials.filter(m=>m.id!==mid)});}
  function addPayment(amt){if(!checkPaywall())return;updateSelected({...selected,paid:Math.min(selected.total,selected.paid+amt)});}
  function addQuoteItem(){
    if(!checkPaywall())return;
    if(!newItem.desc||!newItem.price)return;
    const item={id:Date.now(),desc:newItem.desc,qty:Number(newItem.qty)||1,price:Number(newItem.price)};
    const items=[...(selected.quoteItems||[]),item];
    updateSelected({...selected,quoteItems:items});
    setNewItem({desc:"",qty:"1",price:""});
  }
  function removeQuoteItem(iid){updateSelected({...selected,quoteItems:(selected.quoteItems||[]).filter(i=>i.id!==iid)});}
  function deleteWorkItem(idx){
    const ws=(selected.works||[]).filter((_,i)=>i!==idx);
    const amounts={...(selected.workAmounts||{})};
    delete amounts[idx];
    // Reindex amounts
    const newAmounts={};
    ws.forEach((_,i)=>{
      if(amounts[i]!==undefined) newAmounts[i]=amounts[i];
    });
    updateSelected({...selected,works:ws.length?ws:[""],workAmounts:newAmounts});
  }

  // Validate quote has items before sending (either quoteItems or workAmounts)
  function canSendQuote(){
    if(!selected) return false;
    const hasQuoteItems = (selected.quoteItems||[]).length > 0;
    const hasWorkAmounts = Object.keys(selected.workAmounts||{}).length > 0;
    return hasQuoteItems || hasWorkAmounts;
  }
  function validateAndSendQuote(action){
    if(!canSendQuote()){
      alert("⚠️ לא ניתן לשלוח הצעה ריקה!\nיש להוסיף לפחות פריט אחד להצעת המחיר.");
      return false;
    }
    if(action) action();
    return true;
  }
  function handlePhoto(e){
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>updateSelected({...selected,photos:[...(selected.photos||[]),{id:Date.now(),url:ev.target.result,date:new Date().toLocaleDateString("he-IL")}]});
    reader.readAsDataURL(file);
  }
  function removePhoto(pid){updateSelected({...selected,photos:(selected.photos||[]).filter(p=>p.id!==pid)});}

  function startDraw(e){
    sigDrawing.current=true;
    const c=sigCanvas.current,r=c.getBoundingClientRect(),ctx=c.getContext("2d");
    ctx.beginPath();
    ctx.moveTo((e.touches?e.touches[0].clientX:e.clientX)-r.left,(e.touches?e.touches[0].clientY:e.clientY)-r.top);
  }
  function draw(e){
    if(!sigDrawing.current)return;
    const c=sigCanvas.current,r=c.getBoundingClientRect(),ctx=c.getContext("2d");
    ctx.strokeStyle="#1d4ed8";ctx.lineWidth=2;ctx.lineCap="round";
    ctx.lineTo((e.touches?e.touches[0].clientX:e.clientX)-r.left,(e.touches?e.touches[0].clientY:e.clientY)-r.top);
    ctx.stroke();
  }
  function endDraw(){sigDrawing.current=false;}
  function clearSig(){sigCanvas.current.getContext("2d").clearRect(0,0,sigCanvas.current.width,sigCanvas.current.height);}
  function saveSig(){updateSelected({...selected,signature:sigCanvas.current.toDataURL()});setShowSigPad(false);}

  const jobStatus=job=>{
    const dl=daysLeft(job.end);
    if(job.paid>=job.total)return{label:"הושלם ✅",color:"#22c55e"};
    if(dl<0)return{label:"באיחור ⚠️",color:"#ef4444"};
    if(dl<=3)return{label:`${dl} ימים 🔴`,color:"#f97316"};
    return{label:"פעיל",color:"#3b82f6"};
  };

  const jobProfit=job=>{
    const matCost=(job.materials||[]).reduce((s,m)=>s+m.price,0);
    const workerCost=(job.workers||[]).reduce((s,w)=>s+(w.salary||0),0);
    const cost=matCost+workerCost;
    return{matCost,workerCost,cost,profit:job.total-cost,pct:job.total>0?Math.round(((job.total-cost)/job.total)*100):0};
  };

  const inp=(ph,key,type="text")=>(
    <input type={type} placeholder={ph} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
      style={{width:"100%",padding:12,marginBottom:9,borderRadius:11,border:"1px solid #e5e7eb",fontSize:14,boxSizing:"border-box",background:"#f9fafb"}}/>
  );

  // All jobs stats
  const allJobs=jobs;
  const completedJobs=allJobs.filter(j=>j.completed);
  const activeJobs=allJobs.filter(j=>!j.completed);

  const guideSteps=[
    {icon:"🏗️",title:"ברוך הבא ל-BuildFlow IL!",desc:"האפליקציה לניהול עבודות לקבלנים. פשוט, מהיר, הכל במקום אחד."},
    {icon:"🏠",title:"עבודות",desc:"בדף הראשי תראה את כל העבודות החודשיות שלך עם דשבורד רווחים ותשלומים."},
    {icon:"💰",title:"כסף",desc:"עקוב אחרי תשלומים, עלות חומרים ופועלים, ורווח נטו לכל עבודה."},
    {icon:"📄",title:"הצעות מחיר",desc:"בנה הצעות מחיר מקצועיות, שלח ללקוח בWhatsApp וקבל חתימה דיגיטלית."},
    {icon:"✅",title:"מוכן להתחיל!",desc:"יש לך 30 יום חינם. בהצלחה! 🚀"},
  ];

  // GUIDE POPUP with Skip button
  const Guide=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#fff",borderRadius:20,padding:28,maxWidth:340,width:"100%",textAlign:"center"}}>
        <div style={{fontSize:52,marginBottom:12}}>{guideSteps[guideStep].icon}</div>
        <div style={{fontWeight:700,fontSize:18,marginBottom:8,color:"#1d4ed8"}}>{guideSteps[guideStep].title}</div>
        <div style={{fontSize:14,color:"#6b7280",marginBottom:24,lineHeight:1.6}}>{guideSteps[guideStep].desc}</div>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:20}}>
          {guideSteps.map((_,i)=>(
            <div key={i} style={{width:8,height:8,borderRadius:20,background:i===guideStep?"#1d4ed8":"#e5e7eb"}}/>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          {guideStep>0&&<button onClick={()=>setGuideStep(s=>s-1)} style={{flex:1,background:"#f3f4f6",color:"#374151",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>← חזרה</button>}
          {guideStep<guideSteps.length-1
            ?<button onClick={()=>setGuideStep(s=>s+1)} style={{flex:2,background:"#1d4ed8",color:"#fff",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>הבא →</button>
            :<button onClick={()=>{setShowGuide(false);setGuideStep(0);setGuideSeen(true);}} style={{flex:2,background:"#22c55e",color:"#fff",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>יאללה נתחיל! 🚀</button>
          }
        </div>
        {/* Skip button */}
        <button onClick={()=>{setShowGuide(false);setGuideStep(0);setGuideSeen(true);}} style={{marginTop:12,background:"transparent",color:"#9ca3af",border:"none",fontSize:13,cursor:"pointer",textDecoration:"underline"}}>
          דלג על המדריך
        </button>
      </div>
    </div>
  );

  // PAYWALL with clearer plan details and messages (#41-43)
  const paywallMessages = {
    trial: "תקופת הניסיון הסתיימה! שדרג כדי להמשיך",
    storage: "נגמר לך המקום! שדרג כדי להמשיך",
    jobs: "הגעת למגבלת העבודות! שדרג כדי להמשיך",
    quotes: "הגעת למגבלת ההצעות! שדרג כדי להמשיך",
    subscription: "המנוי שלך פג! חדש את המנוי כדי להמשיך"
  };
  const Paywall=()=>(
    <div style={{position:"fixed",inset:0,background:"#f3f4f6",zIndex:998,overflowY:"auto"}}>
      <div style={{background:"#1d4ed8",padding:"30px 20px",textAlign:"center"}}>
        <div style={{fontSize:40}}>🔒</div>
        <div style={{color:"#fff",fontSize:20,fontWeight:700,marginTop:8}}>{paywallMessages[paywallReason]}</div>
        <div style={{color:"#93c5fd",fontSize:14,marginTop:4}}>בחר מנוי להמשך השימוש</div>
      </div>
      <div style={{padding:20}}>
        {/* Free trial comparison */}
        <div style={{background:"#fef3c7",borderRadius:14,padding:12,marginBottom:12,border:"1px solid #fcd34d"}}>
          <div style={{fontWeight:700,fontSize:13,color:"#92400e",marginBottom:6}}>תקופת ניסיון (30 יום) - חינם</div>
          <div style={{fontSize:12,color:"#a16207"}}>• 10 עבודות • 10 הצעות מחיר</div>
          <div style={{fontSize:12,color:"#a16207"}}>• מכשיר אחד בלבד (חסימה ב-2)</div>
        </div>
        {[
          {plan:"basic",label:"בסיסי",price:"₪150",per:"לחודש",desc:"קבלן בודד",features:["50 עבודות בחודש","50 הצעות מחיר","3 מכשירים (חסימה ב-4)","500MB אחסון","תמיכה WhatsApp 24/7"]}
        ].map(p=>(
          <div key={p.plan} onClick={()=>setSelectedPlan(p.plan)}
            style={{background:"#fff",borderRadius:14,padding:16,marginBottom:12,border:`2px solid ${selectedPlan===p.plan?"#1d4ed8":"#e5e7eb"}`,cursor:"pointer"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div><div style={{fontWeight:700,fontSize:16}}>{p.label}</div><div style={{fontSize:12,color:"#6b7280"}}>{p.desc}</div></div>
              <div style={{textAlign:"right"}}><div style={{fontWeight:700,fontSize:22,color:"#1d4ed8"}}>{p.price}</div><div style={{fontSize:11,color:"#6b7280"}}>{p.per}</div></div>
            </div>
            {p.features.map(f=><div key={f} style={{fontSize:13,color:"#374151",marginBottom:3}}>✓ {f}</div>)}
          </div>
        ))}
        <button onClick={()=>{
          if(selectedPlan){
            setSubscribed(true);
            setAutoRenew(true);
            setReadOnlyMode(false);
            setGracePeriod(0);
            // Set renewal date to 30 days from now
            const renewal = new Date();
            renewal.setDate(renewal.getDate() + 30);
            setRenewalDate(renewal.toLocaleDateString("he-IL"));
            setShowPaywall(false);
            alert("✅ התשלום התקבל! תודה שבחרת ב-BuildFlow\n📅 המנוי שלך מתחדש ב: " + renewal.toLocaleDateString("he-IL"));
          }
        }}
          style={{width:"100%",background:selectedPlan?"#1d4ed8":"#9ca3af",color:"#fff",border:"none",borderRadius:12,padding:14,fontSize:16,fontWeight:700,cursor:"pointer",marginBottom:10}}>
          {selectedPlan?"רכוש מנוי עכשיו":"בחר תוכנית תחילה"}
        </button>
        <button onClick={()=>{setShowPaywall(false);setScreen("login");}} style={{width:"100%",background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:12,padding:12,fontSize:14,fontWeight:700,cursor:"pointer"}}>
          🚪 התנתק
        </button>
      </div>
    </div>
  );

  // QUOTE MODAL with updated buttons
  const QuoteModal=()=>{
    if(!selected)return null;
    // Use quoteItems if they exist, otherwise generate from workAmounts
    let items = selected.quoteItems||[];
    if(items.length === 0 && selected.workAmounts){
      // Auto-generate items from work items with amounts
      items = (selected.works||[]).map((work,i)=>{
        const amount = (selected.workAmounts||{})[i]||0;
        if(amount > 0){
          return {id:i,desc:work||`עבודה ${i+1}`,qty:1,price:amount};
        }
        return null;
      }).filter(x=>x!==null);
    }
    const sub=items.reduce((s,i)=>s+i.qty*i.price,0);
    const vat=Math.round(sub*0.18);
    const total=sub+vat;
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:999,overflowY:"auto",padding:10}} className="quote-print-area">
        <div style={{maxWidth:390,margin:"0 auto"}}>
          <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}} className="no-print">
            <button onClick={()=>validateAndSendQuote(printQuote)}
              style={{flex:1,background:canSendQuote()?"#6366f1":"#9ca3af",color:"#fff",border:"none",borderRadius:10,padding:"10px",fontWeight:700,fontSize:12,cursor:"pointer",minWidth:60}}>🖨️ הדפס</button>
            <button onClick={()=>validateAndSendQuote(downloadPDF)}
              style={{flex:1,background:canSendQuote()?"#8b5cf6":"#9ca3af",color:"#fff",border:"none",borderRadius:10,padding:"10px",fontWeight:700,fontSize:12,cursor:"pointer",minWidth:60}}>💾 PDF</button>
            <button onClick={()=>validateAndSendQuote(sendRemoteSignature)}
              style={{flex:1,background:canSendQuote()?"#22c55e":"#9ca3af",color:"#fff",border:"none",borderRadius:10,padding:"10px",fontWeight:700,fontSize:12,cursor:"pointer",minWidth:90}}>שלח לחתימה בוואצאפ</button>
            <button onClick={()=>{setShowQuote(false);setRemoteSignUrl(null);}} style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:10,padding:"10px",fontWeight:700,fontSize:13,cursor:"pointer"}}>✕</button>
          </div>
          {/* Simulate button */}
          <button onClick={()=>{updateSelected({...selected,signature:"signed"});setShowQuote(false);alert("✅ חתימה התקבלה! (סימולציה)");}}
            style={{width:"100%",background:"#f97316",color:"#fff",border:"none",borderRadius:10,padding:"8px",fontWeight:700,fontSize:12,cursor:"pointer",marginBottom:10}} className="no-print">🧪 סמלץ חתימה</button>
          {!canSendQuote()&&(
            <div style={{background:"#fef3c7",border:"1px solid #fcd34d",borderRadius:10,padding:10,marginBottom:10,direction:"rtl"}} className="no-print">
              <div style={{fontSize:12,fontWeight:700,color:"#92400e"}}>⚠️ הצעה ריקה</div>
              <div style={{fontSize:11,color:"#a16207"}}>יש להוסיף לפחות פריט אחד לפני שליחה</div>
            </div>
          )}
          {remoteSignUrl&&(
            <div style={{background:"#f0fdf4",border:"1px solid #86efac",borderRadius:10,padding:12,marginBottom:10,direction:"rtl"}} className="no-print">
              <div style={{fontSize:12,fontWeight:700,color:"#166534",marginBottom:4}}>🔗 קישור לחתימה נשלח ללקוח:</div>
              <div style={{fontSize:11,color:"#15803d",wordBreak:"break-all",background:"#dcfce7",padding:8,borderRadius:6}}>{remoteSignUrl}</div>
              <div style={{fontSize:10,color:"#6b7280",marginTop:6}}>⏳ ממתין לחתימת הלקוח...</div>
            </div>
          )}
          <div style={{background:"#fff",borderRadius:8,fontFamily:"Arial,sans-serif",direction:"rtl"}}>
            <div style={{background:"#1d4ed8",padding:"20px 24px",borderRadius:"8px 8px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                {profile.logo?(
                  <img src={profile.logo} alt="לוגו" style={{width:50,height:50,objectFit:"contain",borderRadius:8,background:"#fff",padding:4}}/>
                ):(
                  <span style={{fontSize:36}}>🏗️</span>
                )}
                <div>
                  <div style={{color:"#fff",fontSize:18,fontWeight:900}}>{profile.name}</div>
                  <div style={{color:"#93c5fd",fontSize:11}}>קבלן מורשה | רישיון: {profile.license}</div>
                  <div style={{color:"#93c5fd",fontSize:11}}>📱 {profile.phone}</div>
                </div>
              </div>
              <div style={{background:"rgba(255,255,255,0.15)",borderRadius:10,padding:"10px 14px",textAlign:"center"}}>
                <div style={{color:"#fff",fontSize:11,opacity:0.8}}>הצעה מס׳</div>
                <div style={{color:"#fff",fontSize:18,fontWeight:700}}>#{selected.id.toString().slice(-4)}</div>
                <div style={{color:"#93c5fd",fontSize:11}}>{today.toLocaleDateString("he-IL")}</div>
              </div>
            </div>
            <div style={{padding:"16px 20px"}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                <div style={{background:"#f0f7ff",borderRadius:10,padding:10,borderRight:"3px solid #1d4ed8"}}>
                  <div style={{fontSize:10,color:"#6b7280",fontWeight:700,marginBottom:4}}>לכבוד הלקוח</div>
                  <div style={{fontWeight:700,fontSize:13}}>{selected.client}</div>
                  <div style={{fontSize:11,color:"#6b7280"}}>📍 {selected.address}</div>
                  <div style={{fontSize:11,color:"#6b7280"}}>📱 {selected.phone}</div>
                  {selected.email&&<div style={{fontSize:11,color:"#6b7280"}}>📧 {selected.email}</div>}
                </div>
                <div style={{background:"#f8fafc",borderRadius:10,padding:10,borderRight:"3px solid #6b7280"}}>
                  <div style={{fontSize:10,color:"#6b7280",fontWeight:700,marginBottom:4}}>פרטי העבודה</div>
                  <div style={{fontWeight:700,fontSize:12}}>🔨 {(selected.works||[]).join(", ")}</div>
                  <div style={{fontSize:11,color:"#6b7280"}}>📅 {selected.start} — {selected.end}</div>
                </div>
              </div>
              <div style={{marginBottom:16}}>
                <div style={{background:"#1e3a6e",display:"grid",gridTemplateColumns:"1fr 50px 70px 70px",padding:"8px 10px",borderRadius:"8px 8px 0 0",gap:4}}>
                  {["תיאור","כמות","מחיר יח׳","סה״כ"].map(h=><div key={h} style={{color:"#fff",fontSize:11,fontWeight:700,textAlign:"center"}}>{h}</div>)}
                </div>
                {items.length===0&&<div style={{padding:16,textAlign:"center",color:"#6b7280",fontSize:13,background:"#f9fafb",border:"1px solid #e5e7eb"}}>אין פריטים</div>}
                {items.map((item,i)=>(
                  <div key={item.id} style={{display:"grid",gridTemplateColumns:"1fr 50px 70px 70px",padding:"8px 10px",background:i%2===0?"#f9fafb":"#fff",borderBottom:"1px solid #e5e7eb",gap:4,alignItems:"center"}}>
                    <div style={{fontSize:12}}>{item.desc}</div>
                    <div style={{fontSize:12,textAlign:"center",color:"#6b7280"}}>{item.qty}</div>
                    <div style={{fontSize:12,textAlign:"center"}}>₪{item.price.toLocaleString()}</div>
                    <div style={{fontSize:12,textAlign:"center",fontWeight:700,color:"#1d4ed8"}}>₪{(item.qty*item.price).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}>
                <div style={{width:"55%",border:"1px solid #e5e7eb",borderRadius:10,overflow:"hidden"}}>
                  {[["לפני מע״מ",`₪${sub.toLocaleString()}`],["מע״מ 18%",`₪${vat.toLocaleString()}`]].map(([l,v])=>(
                    <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"7px 12px",background:"#f9fafb",borderBottom:"1px solid #e5e7eb"}}>
                      <span style={{fontSize:12,color:"#6b7280"}}>{l}</span><span style={{fontSize:12,fontWeight:600}}>{v}</span>
                    </div>
                  ))}
                  <div style={{display:"flex",justifyContent:"space-between",padding:"9px 12px",background:"#1d4ed8"}}>
                    <span style={{fontSize:13,color:"#fff",fontWeight:700}}>סה״כ לתשלום</span>
                    <span style={{fontSize:15,color:"#fff",fontWeight:900}}>₪{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div style={{background:"#fef9c3",borderRadius:10,padding:10,marginBottom:16,border:"1px solid #fde68a"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#854d0e",marginBottom:4}}>📋 תנאי תשלום</div>
                {(selected.paymentTerms||"").split("\n").map((line,i)=><div key={i} style={{fontSize:11,color:"#854d0e"}}>• {line}</div>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                <div style={{border:"1px solid #e5e7eb",borderRadius:10,padding:10,textAlign:"center"}}>
                  <div style={{fontSize:10,color:"#6b7280",marginBottom:6}}>חתימת הקבלן</div>
                  <div style={{height:40,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🏗️</div>
                  <div style={{borderTop:"1px solid #e5e7eb",paddingTop:4,fontSize:10,color:"#6b7280"}}>{profile.name}</div>
                </div>
                <div style={{border:`1px solid ${selected.signature?"#22c55e":"#e5e7eb"}`,borderRadius:10,padding:10,textAlign:"center",background:selected.signature?"#f0fdf4":"#fff"}}>
                  <div style={{fontSize:10,color:"#6b7280",marginBottom:4}}>חתימת הלקוח</div>
                  {selected.signature&&selected.signature!=="signed"
                    ?<img src={selected.signature} style={{height:40,maxWidth:"100%",objectFit:"contain"}}/>
                    :selected.signature==="signed"
                    ?<div style={{height:40,display:"flex",alignItems:"center",justifyContent:"center",color:"#22c55e",fontSize:20}}>✅</div>
                    :<div onClick={()=>{setShowQuote(false);setShowSigPad(true);}} style={{height:40,display:"flex",alignItems:"center",justifyContent:"center",color:"#ef4444",fontSize:11,cursor:"pointer",fontWeight:700,flexDirection:"column",gap:2}}>
                      <span style={{fontSize:18}}>✍️</span>לחץ לחתימה
                    </div>
                  }
                  <div style={{borderTop:`1px solid ${selected.signature?"#22c55e":"#e5e7eb"}`,paddingTop:4,fontSize:10,color:selected.signature?"#22c55e":"#6b7280"}}>
                    {selected.signature?"חתום ✅":"טרם חתם"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SigPad=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:999,display:"flex",alignItems:"flex-end"}}>
      <div style={{background:"#fff",borderRadius:"20px 20px 0 0",padding:20,width:"100%",maxWidth:390,margin:"0 auto"}}>
        <div style={{fontWeight:700,fontSize:16,marginBottom:4,textAlign:"center"}}>✍️ חתימת לקוח</div>
        <div style={{fontSize:12,color:"#6b7280",textAlign:"center",marginBottom:12}}>חתום כאן עם האצבע</div>
        <canvas ref={sigCanvas} width={350} height={150}
          style={{border:"2px dashed #1d4ed8",borderRadius:12,width:"100%",touchAction:"none",background:"#f8fafc"}}
          onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw}
          onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}/>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button onClick={clearSig} style={{flex:1,background:"#f3f4f6",color:"#374151",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>🗑 נקה</button>
          <button onClick={saveSig} style={{flex:2,background:"#1d4ed8",color:"#fff",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>✅ שמור</button>
        </div>
        <button onClick={()=>setShowSigPad(false)} style={{width:"100%",marginTop:8,background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:12,padding:11,fontWeight:700,fontSize:14,cursor:"pointer"}}>ביטול</button>
      </div>
    </div>
  );

  // MANAGE DEVICES MODAL
  const DevicesModal=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:999,display:"flex",alignItems:"flex-end"}}>
      <div style={{background:"#fff",borderRadius:"20px 20px 0 0",padding:20,width:"100%",maxWidth:390,margin:"0 auto",maxHeight:"70vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontWeight:700,fontSize:16}}>📱 ניהול מכשירים</div>
          <span onClick={()=>setShowDevices(false)} style={{fontSize:24,cursor:"pointer",color:"#6b7280"}}>✕</span>
        </div>
        <div style={{fontSize:12,color:"#6b7280",marginBottom:12}}>
          {subscribed?(selectedPlan==="pro"?"6 מכשירים מותרים (חסימה ב-7)":"3 מכשירים מותרים (חסימה ב-4)"):"מכשיר אחד מותר (חסימה ב-2)"}
        </div>
        {devices.map(d=>(
          <div key={d.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px",background:d.current?"#f0fdf4":"#f9fafb",borderRadius:10,marginBottom:8,border:d.current?"1px solid #86efac":"1px solid #e5e7eb"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:24}}>📱</span>
              <div>
                <div style={{fontWeight:600,fontSize:14}}>{d.name} {d.current&&<span style={{color:"#22c55e"}}>⭐</span>}</div>
                <div style={{fontSize:11,color:"#6b7280"}}>פעיל לאחרונה: {d.lastActive}</div>
              </div>
            </div>
            {!d.current&&(
              <button onClick={()=>{setDevices(ds=>ds.filter(x=>x.id!==d.id));alert("✅ המכשיר הוסר");}}
                style={{background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:600,cursor:"pointer"}}>✕ הסר</button>
            )}
          </div>
        ))}
        <button onClick={()=>{setDevices(ds=>[...ds,{id:Date.now(),name:"מכשיר חדש",lastActive:"עכשיו",current:false}]);}}
          style={{width:"100%",background:"#f0f7ff",color:"#1d4ed8",border:"2px dashed #1d4ed8",borderRadius:10,padding:12,fontSize:13,fontWeight:600,cursor:"pointer",marginTop:8}}>
          + סמלץ הוספת מכשיר
        </button>
      </div>
    </div>
  );

  // OFFLINE ERROR MODAL
  const OfflineError=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#fff",borderRadius:20,padding:28,maxWidth:300,width:"100%",textAlign:"center"}}>
        <div style={{fontSize:52,marginBottom:12}}>📵</div>
        <div style={{fontWeight:700,fontSize:18,marginBottom:8,color:"#ef4444"}}>אין חיבור לאינטרנט</div>
        <div style={{fontSize:14,color:"#6b7280",marginBottom:20}}>בדוק את החיבור שלך ונסה שוב</div>
        <button onClick={()=>setShowOfflineError(false)} style={{width:"100%",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:12,padding:12,fontWeight:700,fontSize:14,cursor:"pointer"}}>
          🔄 נסה שוב
        </button>
      </div>
    </div>
  );

  // LOGIN SCREEN - Google Sign-In only
  if(screen==="login")return(
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100vh",background:"#f3f4f6",fontFamily:"sans-serif",direction:"rtl"}}>
      <div style={{background:"#1d4ed8",padding:"36px 20px 28px",textAlign:"center"}}>
        <div style={{fontSize:48}}>🏗️</div>
        <div style={{color:"#fff",fontSize:24,fontWeight:700,marginTop:8}}>BuildFlow IL</div>
        <div style={{color:"#93c5fd",fontSize:14,marginTop:4}}>ניהול עבודות לקבלנים</div>
        <div style={{background:"rgba(255,255,255,0.15)",borderRadius:10,padding:"8px 16px",marginTop:12,display:"inline-block"}}>
          <span style={{color:"#86efac",fontWeight:700,fontSize:13}}>✅ 30 יום חינם — ללא כרטיס אשראי</span>
        </div>
      </div>
      <div style={{padding:20}}>
        <div style={{background:"#fff",borderRadius:16,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
          <div style={{fontSize:16,fontWeight:600,color:"#374151",marginBottom:16,textAlign:"center"}}>התחבר כדי להתחיל</div>
          <button onClick={handleGoogleLogin} style={{width:"100%",background:"#fff",color:"#374151",border:"1px solid #e5e7eb",borderRadius:12,padding:14,fontSize:16,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:12,boxShadow:"0 2px 4px rgba(0,0,0,0.05)"}}>
            <span style={{fontSize:24,fontWeight:700,color:"#4285f4"}}>G</span> המשך עם Google
          </button>
          <div style={{marginTop:16,textAlign:"center",fontSize:12,color:"#9ca3af"}}>
            הרשמה מהירה בלחיצה אחת
          </div>
        </div>
      </div>
    </div>
  );

  return(
    <div style={{maxWidth:390,margin:"0 auto",minHeight:"100vh",background:"#f3f4f6",fontFamily:"sans-serif",direction:"rtl"}}>
      {showGuide&&<Guide/>}
      {showQuote&&<QuoteModal/>}
      {showSigPad&&<SigPad/>}
      {showPaywall&&<Paywall/>}
      {showDevices&&<DevicesModal/>}
      {showOfflineError&&<OfflineError/>}

      {/* Grace Period Warning Banner */}
      {gracePeriod>0&&!showPaywall&&(
        <div style={{background:"#fef3c7",padding:"10px 14px",borderBottom:"1px solid #fcd34d",textAlign:"center"}}>
          <span style={{fontSize:13,color:"#92400e",fontWeight:600}}>⚠️ המנוי שלך פג. נשארו {gracePeriod} ימים לחדש</span>
        </div>
      )}

      {/* Read-Only Mode Banner */}
      {readOnlyMode&&!showPaywall&&(
        <div style={{background:"#fee2e2",padding:"10px 14px",borderBottom:"1px solid #fca5a5",textAlign:"center"}}>
          <span style={{fontSize:13,color:"#dc2626",fontWeight:600}}>📖 המנוי פג. חדש כדי לערוך ולהוסיף</span>
          <button onClick={()=>setShowPaywall(true)} style={{marginRight:10,background:"#dc2626",color:"#fff",border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,fontWeight:600,cursor:"pointer"}}>שדרג</button>
        </div>
      )}

      {/* Storage Warning Banner */}
      {storageUsed>=storageLimit*0.8&&storageUsed<storageLimit&&!showPaywall&&(
        <div style={{background:"#fff7ed",padding:"10px 14px",borderBottom:"1px solid #fed7aa",textAlign:"center"}}>
          <span style={{fontSize:13,color:"#c2410c",fontWeight:600}}>💾 {storageUsed>=storageLimit*0.95?"המקום כמעט נגמר! שדרג עכשיו":"נשאר לך מעט מקום אחסון"} ({Math.round(storageUsed/storageLimit*100)}%)</span>
        </div>
      )}

      {/* HEADER */}
      <div style={{background:"#1d4ed8",color:"#fff",padding:"14px 14px 12px",display:"flex",alignItems:"center",gap:10}}>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:17}}>🏗️ BuildFlow IL</div>
          <div style={{fontSize:11,opacity:0.8}}>{screen==="home"?`שלום, ${profile.name} 👋`:selected?.client}</div>
        </div>
        {screen==="home"&&(
          <div onClick={()=>{setShowNotif(!showNotif);}} style={{position:"relative",cursor:"pointer",padding:"4px 8px"}}>
            <span style={{fontSize:22}}>🔔</span>
            {notifications.length>0&&<div style={{position:"absolute",top:0,right:4,background:"#ef4444",borderRadius:10,width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#fff",fontWeight:700}}>{notifications.length}</div>}
          </div>
        )}
        {screen==="detail"&&<span onClick={()=>setScreen("home")} style={{fontSize:24,cursor:"pointer"}}>←</span>}
      </div>

      {/* NOTIFICATIONS */}
      {showNotif&&notifications.length>0&&(
        <div style={{background:"#fff",margin:"0 12px",borderRadius:12,boxShadow:"0 4px 16px rgba(0,0,0,0.15)",zIndex:100,position:"relative"}}>
          <div style={{padding:"10px 14px",fontWeight:700,fontSize:13,borderBottom:"1px solid #f3f4f6"}}>🔔 התראות</div>
          {notifications.map((n,i)=>(
            <div key={i} onClick={()=>{const j=jobs.find(x=>x.id===n.jobId);if(j){openJob(j);setShowNotif(false);}}}
              style={{padding:"10px 14px",borderBottom:"1px solid #f3f4f6",display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}>
              <div style={{width:8,height:8,borderRadius:20,background:n.color,flexShrink:0}}/>
              <div style={{fontSize:13,flex:1}}>{n.msg}</div>
              <span style={{color:"#6b7280",fontSize:12}}>›</span>
            </div>
          ))}
          <div onClick={()=>setShowNotif(false)} style={{padding:"10px",textAlign:"center",color:"#6b7280",fontSize:13,cursor:"pointer"}}>סגור</div>
        </div>
      )}

      <div style={{padding:12,paddingBottom:90}}>

        {/* JOBS TAB */}
        {screen==="home"&&mainTab==="jobs"&&<>
          <div style={{background:"linear-gradient(135deg,#1d4ed8,#3b82f6)",borderRadius:16,padding:16,marginBottom:12,boxShadow:"0 4px 12px rgba(29,78,216,0.3)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <button onClick={nextMonth} style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",borderRadius:20,width:32,height:32,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
              <div style={{color:"#fff",fontWeight:700,fontSize:14}}>📊 {monthName}</div>
              <button onClick={prevMonth} style={{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",borderRadius:20,width:32,height:32,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
            </div>
            <div style={{display:"flex",justifyContent:"space-around",marginBottom:10}}>
              {[["👷 לקוחות",monthJobs.length,"#fff"],["💰 סה״כ",`₪${monthTotal.toLocaleString()}`,"#fff"],["✅ שולם",`₪${monthPaid.toLocaleString()}`,"#86efac"],["⏳ לגבייה",`₪${(monthTotal-monthPaid).toLocaleString()}`,"#fca5a5"]].map(([l,v,c])=>(
                <div key={l} style={{textAlign:"center"}}>
                  <div style={{fontSize:10,color:"#bfdbfe",marginBottom:3}}>{l}</div>
                  <div style={{fontSize:14,fontWeight:700,color:c}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-around",background:"rgba(0,0,0,0.15)",borderRadius:10,padding:"8px 0",marginBottom:10}}>
              {[["📉 עלות כוללת",`₪${monthCost.toLocaleString()}`,"#fca5a5"],["💚 רווח נטו",`₪${(monthTotal-monthCost).toLocaleString()}`,monthTotal-monthCost>=0?"#86efac":"#fca5a5"]].map(([l,v,c])=>(
                <div key={l} style={{textAlign:"center"}}>
                  <div style={{fontSize:10,color:"#bfdbfe",marginBottom:3}}>{l}</div>
                  <div style={{fontSize:16,fontWeight:700,color:c}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{background:"rgba(255,255,255,0.2)",borderRadius:10,height:8,marginBottom:6}}>
              <div style={{width:`${monthTotal>0?Math.round((monthPaid/monthTotal)*100):0}%`,background:"#86efac",borderRadius:10,height:8}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <div style={{color:"#bfdbfe",fontSize:11}}>{monthJobs.length} עבודות החודש</div>
              <div style={{color:"#86efac",fontSize:11,fontWeight:700}}>שולם {monthTotal>0?Math.round((monthPaid/monthTotal)*100):0}%</div>
            </div>
          </div>
          <div style={{fontWeight:600,fontSize:13,color:"#6b7280",marginBottom:8}}>
            {monthJobs.length>0?`עבודות פעילות — ${monthName}`:`אין עבודות פעילות ב${monthName}`}
          </div>
          {monthJobs.map(job=>{
            const st=jobStatus(job);
            const pct=Math.round((job.paid/job.total)*100);
            const {profit}=jobProfit(job);
            return(
              <div key={job.id} onClick={()=>openJob(job)} style={{background:"#fff",borderRadius:12,marginBottom:10,boxShadow:"0 2px 8px rgba(0,0,0,0.1)",cursor:"pointer",borderLeft:`4px solid ${st.color}`,overflow:"hidden"}}>
                <div style={{background:st.color+"11",padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${st.color}22`}}>
                  <div style={{fontWeight:700,fontSize:15}}>{job.client}</div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span style={{background:st.color+"22",color:st.color,padding:"3px 8px",borderRadius:20,fontSize:10,fontWeight:700}}>{st.label}</span>
                    <div style={{background:"#1d4ed8",borderRadius:20,width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <span style={{color:"#fff",fontSize:14,fontWeight:700}}>›</span>
                    </div>
                  </div>
                </div>
                <div style={{padding:"10px 14px"}}>
                  <div style={{fontSize:12,color:"#6b7280",marginBottom:4}}>🔨 {(job.works||[]).join(", ")} | 📅 {job.end}</div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6}}>
                    <span style={{color:"#22c55e",fontWeight:600}}>רווח: ₪{profit.toLocaleString()}</span>
                    <span style={{color:"#ef4444",fontWeight:600}}>{job.paid<job.total?`לגבייה: ₪${(job.total-job.paid).toLocaleString()}`:"✅ שולם"}</span>
                  </div>
                  <div style={{background:"#f3f4f6",borderRadius:10,height:5}}>
                    <div style={{width:`${pct}%`,background:"#22c55e",borderRadius:10,height:5}}/>
                  </div>
                  <div style={{fontSize:11,color:"#6b7280",marginTop:3}}>שולם {pct}%</div>
                </div>
              </div>
            );
          })}
        </>}

        {/* QUOTES TAB with filter and sort */}
        {screen==="home"&&mainTab==="quotes"&&(
          <div>
            <div style={{fontWeight:700,fontSize:16,marginBottom:12}}>📄 הצעות מחיר</div>
            {/* Date filter at TOP */}
            <div style={{background:"#fff",borderRadius:12,padding:12,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:6}}>סינון לפי תאריך:</div>
              <div style={{display:"flex",gap:8}}>
                <input type="date" value={quotesFilter.from} onChange={e=>setQuotesFilter(f=>({...f,from:e.target.value}))} style={{flex:1,padding:8,borderRadius:8,border:"1px solid #e5e7eb",fontSize:13}}/>
                <input type="date" value={quotesFilter.to} onChange={e=>setQuotesFilter(f=>({...f,to:e.target.value}))} style={{flex:1,padding:8,borderRadius:8,border:"1px solid #e5e7eb",fontSize:13}}/>
              </div>
            </div>
            {/* Sort: newest first, filter by date */}
            {[...jobs].sort((a,b)=>new Date(b.end)-new Date(a.end)).filter(j=>{
              if(quotesFilter.from&&j.end<quotesFilter.from)return false;
              if(quotesFilter.to&&j.end>quotesFilter.to)return false;
              return true;
            }).map(job=>{
              const items=job.quoteItems||[];
              const sub=items.reduce((s,i)=>s+i.qty*i.price,0);
              const total=Math.round(sub*1.18);
              return(
                <div key={job.id} style={{background:"#fff",borderRadius:12,marginBottom:10,boxShadow:"0 2px 6px rgba(0,0,0,0.08)",overflow:"hidden"}}>
                  <div style={{background:"#f0f7ff",padding:"11px 14px",borderBottom:"1px solid #dbeafe"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div><div style={{fontWeight:700,fontSize:15}}>{job.client}</div><div style={{fontSize:12,color:"#6b7280"}}>🔨 {(job.works||[]).join(", ")}</div></div>
                      <div style={{fontWeight:700,color:"#1d4ed8",fontSize:14}}>₪{total.toLocaleString()}</div>
                    </div>
                    <div style={{marginTop:8}}>
                      {job.signature
                        ?<span style={{background:"#dcfce7",color:"#166534",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700}}>✅ חתום</span>
                        :<span style={{background:"#fee2e2",color:"#ef4444",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700}}>⚠️ לא חתום</span>}
                    </div>
                  </div>
                  <div style={{display:"flex"}}>
                    <div onClick={()=>{if(!checkPaywall())return;setSelected({...job});setShowQuote(true);}} style={{flex:1,padding:"10px",textAlign:"center",cursor:"pointer",borderRight:"1px solid #f3f4f6",fontSize:12,fontWeight:600,color:"#1d4ed8"}}>👁 תצוגה</div>
                    <div onClick={()=>{if(!checkPaywall())return;setSelected({...job});setDetailTab("money");setScreen("detail");}} style={{flex:1,padding:"10px",textAlign:"center",cursor:"pointer",borderRight:"1px solid #f3f4f6",fontSize:12,fontWeight:600,color:"#22c55e"}}>✏️ ערוך</div>
                    {!job.signature&&<div onClick={()=>{if(!checkPaywall())return;setSelected({...job});setShowSigPad(true);}} style={{flex:1,padding:"10px",textAlign:"center",cursor:"pointer",borderRight:"1px solid #f3f4f6",fontSize:12,fontWeight:600,color:"#f97316"}}>✍️ חתימה</div>}
                    <div onClick={()=>deleteQuote(job.id)} style={{padding:"10px",textAlign:"center",cursor:"pointer",fontSize:12,fontWeight:600,color:"#ef4444"}}>🗑</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* COMPLETED TAB with delete option - filter at BOTTOM per #8 */}
        {screen==="home"&&mainTab==="completed"&&(
          <div>
            <div style={{fontWeight:700,fontSize:16,marginBottom:12}}>✅ עבודות שהושלמו</div>
            {completedJobs.filter(j=>{
              if(completedFilter.from&&j.end<completedFilter.from)return false;
              if(completedFilter.to&&j.end>completedFilter.to)return false;
              return true;
            }).map(job=>{
              const {profit}=jobProfit(job);
              return(
                <div key={job.id} style={{background:"#fff",borderRadius:12,marginBottom:10,boxShadow:"0 2px 6px rgba(0,0,0,0.08)",borderLeft:"4px solid #22c55e",overflow:"hidden"}}>
                  <div onClick={()=>openJob(job)} style={{padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}}>
                    <div>
                      <div style={{fontWeight:700,fontSize:15}}>{job.client}</div>
                      <div style={{fontSize:12,color:"#6b7280"}}>🔨 {(job.works||[]).join(", ")} | 📅 {job.end}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontWeight:700,color:"#1d4ed8",fontSize:14}}>₪{job.total.toLocaleString()}</div>
                      <div style={{fontSize:11,color:"#22c55e"}}>רווח: ₪{profit.toLocaleString()}</div>
                    </div>
                  </div>
                  <div onClick={()=>deleteCompletedJob(job.id)} style={{borderTop:"1px solid #f3f4f6",padding:"8px",textAlign:"center",cursor:"pointer",fontSize:12,fontWeight:600,color:"#ef4444"}}>🗑 מחק</div>
                </div>
              );
            })}
            {completedJobs.length===0&&<div style={{textAlign:"center",color:"#6b7280",fontSize:14,marginTop:40}}>אין עבודות שהושלמו עדיין</div>}
            {/* Filter at BOTTOM per #8 */}
            <div style={{background:"#fff",borderRadius:12,padding:12,marginTop:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:6}}>סינון לפי תאריך:</div>
              <div style={{display:"flex",gap:8}}>
                <input type="date" value={completedFilter.from} onChange={e=>setCompletedFilter(f=>({...f,from:e.target.value}))} style={{flex:1,padding:8,borderRadius:8,border:"1px solid #e5e7eb",fontSize:13}}/>
                <input type="date" value={completedFilter.to} onChange={e=>setCompletedFilter(f=>({...f,to:e.target.value}))} style={{flex:1,padding:8,borderRadius:8,border:"1px solid #e5e7eb",fontSize:13}}/>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {screen==="home"&&mainTab==="settings"&&(
          <div>
            {/* Trial / Subscription status */}
            {!subscribed?(
              <div style={{background:"linear-gradient(135deg,#1d4ed8,#3b82f6)",borderRadius:14,padding:16,marginBottom:12,color:"#fff"}}>
                <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>⏳ תקופת ניסיון חינמית</div>
                <div style={{fontSize:13,opacity:0.9,marginBottom:6}}>נותרו <strong>{trialDays} ימים</strong> מתוך 30</div>
                {/* Free trial limits counter #37 */}
                <div style={{display:"flex",justifyContent:"space-around",background:"rgba(255,255,255,0.15)",borderRadius:10,padding:"8px 4px",marginBottom:10}}>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:11,opacity:0.8}}>עבודות</div>
                    <div style={{fontSize:14,fontWeight:700}}>{jobs.filter(j=>!j.completed).length}/10</div>
                  </div>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:11,opacity:0.8}}>הצעות</div>
                    <div style={{fontSize:14,fontWeight:700}}>{jobs.filter(j=>(j.quoteItems||[]).length>0).length}/10</div>
                  </div>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:11,opacity:0.8}}>מכשירים</div>
                    <div style={{fontSize:14,fontWeight:700}}>{devices.length}/1</div>
                  </div>
                </div>
                <div style={{background:"rgba(255,255,255,0.2)",borderRadius:10,height:8,marginBottom:10}}>
                  <div style={{width:`${Math.round((trialDays/30)*100)}%`,background:"#86efac",borderRadius:10,height:8}}/>
                </div>
                <button onClick={()=>setShowPaywall(true)} style={{width:"100%",background:"#fff",color:"#1d4ed8",border:"none",borderRadius:10,padding:11,fontWeight:700,fontSize:14,cursor:"pointer",marginBottom:8}}>
                  🔓 שדרג עכשיו
                </button>
                <button onClick={()=>setTrialDays(0)} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  ⏰ סמלץ סיום תקופת ניסיון
                </button>
                <button onClick={()=>{setStorageUsed(480);alert("💾 אחסון ב-80% - תראה התראה!");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  💾 סמלץ 80% אחסון
                </button>
                <button onClick={()=>{setStorageUsed(storageLimit);setPaywallReason("storage");setShowPaywall(true);alert("💾 אחסון מלא - פייוול!");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  💾 סמלץ אחסון מלא (TC-232)
                </button>
                <button onClick={()=>{setPaywallReason("jobs");setShowPaywall(true);alert("🏗️ הגעת למגבלת עבודות - פייוול!");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  🏗️ סמלץ מגבלת עבודות (TC-233)
                </button>
                <button onClick={()=>{setPaywallReason("quotes");setShowPaywall(true);alert("📄 הגעת למגבלת הצעות - פייוול!");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  📄 סמלץ מגבלת הצעות (TC-234)
                </button>
                <button onClick={()=>{setSubscribed(false);setPaywallReason("subscription");setShowPaywall(true);alert("⏰ מנוי פג - פייוול!");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  ⏰ סמלץ מנוי פג (TC-235)
                </button>
                <button onClick={()=>{setReadOnlyMode(true);setGracePeriod(2);alert("📖 מצב קריאה בלבד - 2 ימי גרייס");}} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7,marginBottom:4}}>
                  📖 סמלץ מצב קריאה בלבד
                </button>
                <button onClick={()=>setShowOfflineError(true)} style={{width:"100%",background:"rgba(255,255,255,0.3)",color:"#fff",border:"none",borderRadius:10,padding:8,fontWeight:600,fontSize:11,cursor:"pointer",opacity:0.7}}>
                  📵 סמלץ אין אינטרנט
                </button>
              </div>
            ):(
              <div style={{background:"#f0fdf4",border:"1px solid #86efac",borderRadius:14,padding:16,marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:15,color:"#166534"}}>✅ מנוי פעיל</div>
                    <div style={{fontSize:12,color:"#16a34a"}}>תוכנית בסיסי ₪150/חודש</div>
                  </div>
                  <span style={{background:"#dcfce7",color:"#166534",padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:700}}>פעיל</span>
                </div>
                {/* Renewal date */}
                {renewalDate&&(
                  <div style={{fontSize:12,color:"#16a34a",marginBottom:8,padding:"8px",background:"#dcfce7",borderRadius:8}}>
                    📅 תאריך חידוש: <strong>{renewalDate}</strong>
                  </div>
                )}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderTop:"1px solid #bbf7d0"}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:600,color:"#374151"}}>חידוש אוטומטי</div>
                    <div style={{fontSize:11,color:"#6b7280"}}>המנוי יתחדש אוטומטית מדי חודש</div>
                  </div>
                  <div onClick={()=>{if(autoRenew)setShowCancelConfirm(true);else setAutoRenew(true);}}
                    style={{width:44,height:24,borderRadius:20,background:autoRenew?"#22c55e":"#d1d5db",cursor:"pointer",position:"relative",transition:"background 0.2s"}}>
                    <div style={{position:"absolute",top:2,left:autoRenew?22:2,width:20,height:20,background:"#fff",borderRadius:20,transition:"left 0.2s"}}/>
                  </div>
                </div>
                {showCancelConfirm&&(
                  <div style={{background:"#fff7ed",border:"1px solid #fed7aa",borderRadius:10,padding:12,marginTop:8}}>
                    <div style={{fontSize:13,fontWeight:600,color:"#c2410c",marginBottom:8}}>לבטל חידוש אוטומטי?</div>
                    <div style={{fontSize:12,color:"#6b7280",marginBottom:10}}>המנוי יפסיק בסוף תקופת החיוב הנוכחית.</div>
                    <div style={{display:"flex",gap:8}}>
                      <button onClick={()=>{setAutoRenew(false);setShowCancelConfirm(false);}} style={{flex:1,background:"#ef4444",color:"#fff",border:"none",borderRadius:8,padding:9,fontWeight:700,fontSize:13,cursor:"pointer"}}>כן, בטל</button>
                      <button onClick={()=>setShowCancelConfirm(false)} style={{flex:1,background:"#f3f4f6",color:"#374151",border:"none",borderRadius:8,padding:9,fontWeight:700,fontSize:13,cursor:"pointer"}}>חזרה</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile */}
            <div style={{background:"#fff",borderRadius:14,padding:16,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div style={{fontWeight:600,fontSize:14}}>👷 פרופיל קבלן</div>
                <button onClick={()=>{if(editingProfile){setProfile({...editProfile});setEditingProfile(false);}else{setEditProfile({...profile});setEditingProfile(true);}}}
                  style={{background:editingProfile?"#22c55e":"#f0f7ff",color:editingProfile?"#fff":"#1d4ed8",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:700,cursor:"pointer"}}>
                  {editingProfile?"💾 שמור":"✏️ ערוך"}
                </button>
              </div>
              {[["שם מלא","name"],["טלפון","phone"],["אימייל","email"],["מספר רישיון","license"],["כתובת","address"]].map(([label,key])=>(
                <div key={key} style={{marginBottom:10}}>
                  <div style={{fontSize:11,color:"#6b7280",marginBottom:3}}>{label}</div>
                  {editingProfile
                    ?<input value={editProfile[key]} onChange={e=>setEditProfile(p=>({...p,[key]:e.target.value}))} style={{width:"100%",padding:9,borderRadius:8,border:"1px solid #ddd",fontSize:14,boxSizing:"border-box"}}/>
                    :<div style={{fontSize:14,fontWeight:500,color:"#374151"}}>{profile[key]}</div>
                  }
                </div>
              ))}
              {/* Logo upload */}
              <div style={{marginBottom:10,paddingTop:10,borderTop:"1px solid #f3f4f6"}}>
                <div style={{fontSize:11,color:"#6b7280",marginBottom:6}}>לוגו עסק</div>
                {profile.logo?(
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <img src={profile.logo} alt="לוגו" style={{width:60,height:60,objectFit:"contain",borderRadius:8,border:"1px solid #e5e7eb"}}/>
                    {editingProfile&&(
                      <button onClick={()=>{setEditProfile(p=>({...p,logo:null}));setProfile(p=>({...p,logo:null}));}}
                        style={{background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:600,cursor:"pointer"}}>🗑 הסר</button>
                    )}
                  </div>
                ):(
                  <div style={{color:"#9ca3af",fontSize:13,marginBottom:6}}>אין לוגו</div>
                )}
                <input ref={logoRef} type="file" accept="image/*" onChange={handleLogoUpload} style={{display:"none"}}/>
                <button onClick={()=>logoRef.current.click()}
                  style={{marginTop:6,background:"#f0f7ff",color:"#1d4ed8",border:"2px dashed #1d4ed8",borderRadius:10,padding:"8px 16px",fontSize:12,fontWeight:600,cursor:"pointer"}}>
                  📷 {profile.logo?"החלף לוגו":"העלה לוגו"}
                </button>
              </div>
            </div>

            {/* Manage Devices */}
            <div style={{background:"#fff",borderRadius:14,padding:16,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:13,marginBottom:10,color:"#6b7280"}}>ניהול מכשירים</div>
              <div onClick={()=>setShowDevices(true)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",cursor:"pointer"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>📱</span><span style={{fontSize:14}}>ניהול מכשירים</span></div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{background:"#dbeafe",color:"#1d4ed8",padding:"2px 8px",borderRadius:10,fontSize:11,fontWeight:600}}>{devices.length} מכשירים</span>
                  <span style={{color:"#bbb",fontSize:20}}>›</span>
                </div>
              </div>
            </div>

            {/* Data Export */}
            <div style={{background:"#fff",borderRadius:14,padding:16,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:13,marginBottom:10,color:"#6b7280"}}>נתונים</div>
              <div onClick={()=>alert("📥 המידע שלך מוכן להורדה!\n(בגרסה האמיתית יוריד קובץ JSON/PDF)")} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",cursor:"pointer"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>📥</span><span style={{fontSize:14}}>הורד את כל המידע שלי</span></div>
                <span style={{color:"#bbb",fontSize:20}}>›</span>
              </div>
            </div>

            <div style={{background:"#fff",borderRadius:14,padding:16,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:13,marginBottom:10,color:"#6b7280"}}>תמיכה 24/7</div>
              <a href="https://wa.me/972501234567?text=%D7%A9%D7%9C%D7%95%D7%9D%2C%20%D7%90%D7%A0%D7%99%20%D7%A6%D7%A8%D7%99%D7%9A%20%D7%A2%D7%96%D7%A8%D7%94%20%D7%91-BuildFlow" target="_blank" rel="noopener noreferrer"
                style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid #f3f4f6",cursor:"pointer",textDecoration:"none",color:"inherit"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>💬</span><span style={{fontSize:14}}>תמיכה בWhatsApp (24/7)</span></div>
                <span style={{color:"#bbb",fontSize:20}}>›</span>
              </a>
              <a href="mailto:support@buildflow.co.il?subject=%D7%A4%D7%A0%D7%99%D7%99%D7%94%20%D7%9E-BuildFlow" target="_blank" rel="noopener noreferrer"
                style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid #f3f4f6",cursor:"pointer",textDecoration:"none",color:"inherit"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>📧</span><span style={{fontSize:14}}>support@buildflow.co.il</span></div>
                <span style={{color:"#bbb",fontSize:20}}>›</span>
              </a>
              <div onClick={()=>{setGuideStep(0);setShowGuide(true);}}
                style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:"1px solid #f3f4f6",cursor:"pointer"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>❓</span><span style={{fontSize:14}}>מדריך שימוש</span></div>
                <span style={{color:"#bbb",fontSize:20}}>›</span>
              </div>
            </div>
            <button onClick={()=>{setScreen("login");setMainTab("jobs");}} style={{width:"100%",background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:12,padding:14,fontSize:15,fontWeight:700,cursor:"pointer"}}>🚪 התנתק</button>
          </div>
        )}

        {/* DETAIL SCREEN - Tab order: Info, Materials, Workers, Money */}
        {screen==="detail"&&selected&&<>
          <div style={{display:"flex",background:"#fff",borderRadius:12,padding:4,marginBottom:10,gap:4}}>
            {[["info","📋 פרטים"],["materials","🛒 חומרים"],["workers","👷 פועלים"],["money","💰 כסף"]].map(([key,label])=>(
              <button key={key} onClick={()=>setDetailTab(key)} style={{flex:1,padding:"8px 2px",borderRadius:9,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,background:detailTab===key?"#1d4ed8":"transparent",color:detailTab===key?"#fff":"#6b7280"}}>{label}</button>
            ))}
          </div>
          {/* Quote button only in Money tab */}
          {detailTab==="money"&&(
            <button onClick={()=>setDetailTab("quote")} style={{width:"100%",background:detailTab==="quote"?"#1d4ed8":"#fff",color:detailTab==="quote"?"#fff":"#1d4ed8",border:"2px solid #1d4ed8",borderRadius:12,padding:"10px",fontWeight:700,fontSize:14,cursor:"pointer",marginBottom:10}}>📄 הצעת מחיר</button>
          )}

          {detailTab==="info"&&(
            <div>
              <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)",marginBottom:10}}>
                {[["👤 לקוח","client"],["📍 כתובת","address"],["📅 התחלה","start"],["📅 סיום","end"],["📝 הערות","notes"]].map(([l,k])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                    <div style={{color:"#6b7280",fontSize:13,flexShrink:0}}>{l}</div>
                    <input value={selected[k]||""} onChange={e=>updateSelected({...selected,[k]:e.target.value})}
                      style={{border:"none",background:"transparent",textAlign:"right",fontSize:13,fontWeight:600,color:"#374151",width:"60%",outline:"none"}}/>
                  </div>
                ))}
                {/* Multiple phone fields */}
                {[["📱 טלפון 1","phone"],["📱 טלפון 2","phone2"],["📱 טלפון 3","phone3"]].map(([l,k])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                    <div style={{color:"#6b7280",fontSize:13,flexShrink:0}}>{l}</div>
                    <input value={selected[k]||""} onChange={e=>updateSelected({...selected,[k]:e.target.value})} placeholder="050-000-0000"
                      style={{border:"none",background:"transparent",textAlign:"right",fontSize:13,fontWeight:600,color:"#374151",width:"60%",outline:"none"}}/>
                  </div>
                ))}
                {/* Email field */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13,flexShrink:0}}>📧 אימייל</div>
                  <input value={selected.email||""} onChange={e=>updateSelected({...selected,email:e.target.value})} placeholder="email@example.com"
                    style={{border:"none",background:"transparent",textAlign:"right",fontSize:13,fontWeight:600,color:"#374151",width:"60%",outline:"none"}}/>
                </div>
                <div style={{padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13,marginBottom:6}}>🔨 סוגי עבודה</div>
                  {(selected.works||[""]).map((w,i)=>(
                    <div key={i} style={{display:"flex",gap:6,marginBottom:6}}>
                      <input value={w} onChange={e=>{const ws=[...(selected.works||[])];ws[i]=e.target.value;updateSelected({...selected,works:ws});}}
                        style={{flex:1,padding:7,borderRadius:8,border:"1px solid #e5e7eb",fontSize:13}}/>
                      {(selected.works||[]).length>1&&<span onClick={()=>deleteWorkItem(i)} style={{color:"#ef4444",cursor:"pointer",fontSize:18,padding:"0 4px"}}>✕</span>}
                    </div>
                  ))}
                  <button onClick={()=>updateSelected({...selected,works:[...(selected.works||[]),""] })} style={{fontSize:12,color:"#1d4ed8",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>+ הוסף סוג עבודה</button>
                </div>
                {/* Removed WhatsApp button from Info tab */}
                <button onClick={deleteJob} style={{width:"100%",background:"#fee2e2",color:"#ef4444",border:"none",borderRadius:12,padding:11,fontWeight:700,fontSize:13,cursor:"pointer",marginTop:12}}>🗑 מחק עבודה</button>
              </div>
              <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
                <div style={{fontWeight:600,fontSize:14,marginBottom:10}}>📸 תמונות עבודה</div>
                {(selected.photos||[]).length===0&&<div style={{color:"#6b7280",fontSize:13,marginBottom:10}}>אין תמונות עדיין</div>}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                  {(selected.photos||[]).map(p=>(
                    <div key={p.id} style={{position:"relative",borderRadius:10,overflow:"hidden",aspectRatio:"1"}}>
                      <img src={p.url} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                      <div onClick={()=>removePhoto(p.id)} style={{position:"absolute",top:4,right:4,background:"#ef4444",borderRadius:20,width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:12,color:"#fff",fontWeight:700}}>✕</div>
                    </div>
                  ))}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{display:"none"}}/>
                <button onClick={()=>fileRef.current.click()} style={{width:"100%",background:"#f0f7ff",color:"#1d4ed8",border:"2px dashed #1d4ed8",borderRadius:12,padding:11,fontWeight:700,fontSize:13,cursor:"pointer"}}>📸 הוסף תמונה</button>
              </div>
            </div>
          )}

          {detailTab==="materials"&&(
            <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>🛒 רשימת חומרים</div>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:12}}>סה״כ עלות: <strong style={{color:"#f97316"}}>₪{(selected.materials||[]).reduce((s,m)=>s+m.price,0).toLocaleString()}</strong></div>
              {selected.materials.length===0&&<div style={{color:"#6b7280",fontSize:13,marginBottom:12}}>אין חומרים עדיין</div>}
              {selected.materials.map(m=>(
                <div key={m.id} style={{display:"flex",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6",gap:10}}>
                  <input type="checkbox" checked={m.bought} onChange={()=>toggleMat(m.id)} style={{width:18,height:18,cursor:"pointer"}}/>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:13,textDecoration:m.bought?"line-through":"none",color:m.bought?"#6b7280":"#000"}}>{m.name}</div>
                    <div style={{fontSize:11,color:"#6b7280"}}>מ: {m.from} | <strong>₪{m.price.toLocaleString()}</strong></div>
                  </div>
                  <span onClick={()=>deleteMat(m.id)} style={{color:"#ef4444",cursor:"pointer",fontSize:18,padding:"0 4px"}}>✕</span>
                </div>
              ))}
              <div style={{marginTop:14,borderTop:"1px solid #f3f4f6",paddingTop:14}}>
                <input placeholder="שם חומר" value={newMat.name} onChange={e=>setNewMat(m=>({...m,name:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
                <input placeholder="מאיפה לקנות" value={newMat.from} onChange={e=>setNewMat(m=>({...m,from:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
                <input placeholder="מחיר ₪" type="number" value={newMat.price} onChange={e=>setNewMat(m=>({...m,price:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
                <button onClick={addMat} style={{width:"100%",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:10,padding:11,fontWeight:700,cursor:"pointer",fontSize:14}}>+ הוסף חומר</button>
              </div>
            </div>
          )}

          {detailTab==="workers"&&(
            <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>👷 פועלים בעבודה זו</div>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:12}}>סה״כ עלות פועלים: <strong style={{color:"#f97316"}}>₪{(selected.workers||[]).reduce((s,w)=>s+(w.salary||0),0).toLocaleString()}</strong></div>
              {selected.workers.length===0&&<div style={{color:"#6b7280",fontSize:13,marginBottom:12}}>אין פועלים עדיין</div>}
              {selected.workers.map(w=>(
                <div key={w.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div>
                    <div style={{fontWeight:600,fontSize:14}}>{w.name}</div>
                    <div style={{fontSize:11,color:"#6b7280"}}>{w.role}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{fontWeight:700,color:"#f97316",fontSize:14}}>₪{(w.salary||0).toLocaleString()}</div>
                    <span onClick={()=>deleteWorker(w.id)} style={{color:"#ef4444",cursor:"pointer",fontSize:18,padding:"0 4px"}}>✕</span>
                  </div>
                </div>
              ))}
              <div style={{marginTop:14,borderTop:"1px solid #f3f4f6",paddingTop:14}}>
                <input placeholder="שם פועל" value={newWorker.name} onChange={e=>setNewWorker(w=>({...w,name:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
                <select value={newWorker.role} onChange={e=>setNewWorker(w=>({...w,role:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}>
                  {ROLES.map(r=><option key={r}>{r}</option>)}
                </select>
                <input placeholder="שכר לפרויקט ₪" type="number" value={newWorker.salary} onChange={e=>setNewWorker(w=>({...w,salary:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
                <button onClick={addWorker} style={{width:"100%",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:10,padding:11,fontWeight:700,cursor:"pointer",fontSize:14}}>+ הוסף פועל</button>
              </div>
            </div>
          )}

          {detailTab==="money"&&(
            <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{background:"#f0f7ff",borderRadius:10,padding:10,marginBottom:12}}>
                <div style={{fontSize:12,color:"#6b7280",marginBottom:6}}>עבודות בפרויקט זה (עם מחיר):</div>
                {(selected.works||[]).map((w,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                    <span style={{fontSize:13,fontWeight:600,color:"#1d4ed8"}}>🔨 {w||`עבודה ${i+1}`}</span>
                    <div style={{display:"flex",alignItems:"center",gap:4}}>
                      <span style={{fontSize:11,color:"#6b7280"}}>₪</span>
                      <input type="number" placeholder="מחיר"
                        value={(selected.workAmounts||{})[i]||""}
                        onChange={e=>{
                          const amounts={...(selected.workAmounts||{})};
                          amounts[i]=Number(e.target.value)||0;
                          // Auto-update total to match sum of work amounts
                          const newTotal=Object.values(amounts).reduce((s,v)=>s+v,0);
                          updateSelected({...selected,workAmounts:amounts,total:newTotal||selected.total});
                        }}
                        style={{width:70,padding:4,borderRadius:6,border:"1px solid #dbeafe",fontSize:12,textAlign:"right"}}/>
                      {(selected.works||[]).length>1&&<span onClick={()=>deleteWorkItem(i)} style={{color:"#ef4444",cursor:"pointer",fontSize:14,padding:"0 4px"}}>🗑</span>}
                    </div>
                  </div>
                ))}
                {Object.values(selected.workAmounts||{}).reduce((s,v)=>s+v,0)>0&&(
                  <div style={{borderTop:"1px solid #dbeafe",marginTop:6,paddingTop:6,display:"flex",justifyContent:"space-between"}}>
                    <span style={{fontSize:12,color:"#6b7280"}}>סה״כ פירוט:</span>
                    <span style={{fontSize:12,fontWeight:700,color:"#1d4ed8"}}>₪{Object.values(selected.workAmounts||{}).reduce((s,v)=>s+v,0).toLocaleString()}</span>
                  </div>
                )}
              </div>
              {(()=>{const {matCost,workerCost,cost,profit,pct}=jobProfit(selected);return(<>
                {/* Total - editable */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13}}>סה״כ עבודה</div>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{color:"#1d4ed8",fontSize:13}}>₪</span>
                    <input type="number" value={selected.total} onChange={e=>updateSelected({...selected,total:Number(e.target.value)||0})}
                      style={{border:"1px solid #dbeafe",background:"#f0f7ff",textAlign:"right",fontSize:15,fontWeight:700,color:"#1d4ed8",width:90,padding:4,borderRadius:6,outline:"none"}}/>
                  </div>
                </div>
                {/* Paid - editable */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13}}>שולם</div>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{color:"#22c55e",fontSize:13}}>₪</span>
                    <input type="number" value={selected.paid} onChange={e=>updateSelected({...selected,paid:Math.min(selected.total,Number(e.target.value)||0)})}
                      style={{border:"1px solid #bbf7d0",background:"#f0fdf4",textAlign:"right",fontSize:15,fontWeight:700,color:"#22c55e",width:90,padding:4,borderRadius:6,outline:"none"}}/>
                  </div>
                </div>
                {/* Remaining - calculated */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13}}>נותר לגבייה</div>
                  <div style={{fontWeight:700,color:"#ef4444",fontSize:15}}>₪{(selected.total-selected.paid).toLocaleString()}</div>
                </div>
                {/* Materials cost - editable override */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13}}>📉 עלות חומרים</div>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{color:"#f97316",fontSize:13}}>₪</span>
                    <input type="number" value={selected.matCostOverride!==undefined?selected.matCostOverride:matCost}
                      onChange={e=>updateSelected({...selected,matCostOverride:Number(e.target.value)||0})}
                      style={{border:"1px solid #fed7aa",background:"#fff7ed",textAlign:"right",fontSize:14,fontWeight:700,color:"#f97316",width:80,padding:4,borderRadius:6,outline:"none"}}/>
                  </div>
                </div>
                {/* Workers cost - editable override */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{color:"#6b7280",fontSize:13}}>👷 עלות פועלים</div>
                  <div style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{color:"#f97316",fontSize:13}}>₪</span>
                    <input type="number" value={selected.workerCostOverride!==undefined?selected.workerCostOverride:workerCost}
                      onChange={e=>updateSelected({...selected,workerCostOverride:Number(e.target.value)||0})}
                      style={{border:"1px solid #fed7aa",background:"#fff7ed",textAlign:"right",fontSize:14,fontWeight:700,color:"#f97316",width:80,padding:4,borderRadius:6,outline:"none"}}/>
                  </div>
                </div>
                {/* Net profit - calculated */}
                {(()=>{
                  const actualMatCost=selected.matCostOverride!==undefined?selected.matCostOverride:matCost;
                  const actualWorkerCost=selected.workerCostOverride!==undefined?selected.workerCostOverride:workerCost;
                  const actualProfit=selected.total-(actualMatCost+actualWorkerCost);
                  return(
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                      <div style={{color:"#6b7280",fontSize:13}}>💚 רווח נטו</div>
                      <div style={{fontWeight:700,color:actualProfit>=0?"#22c55e":"#ef4444",fontSize:15}}>₪{actualProfit.toLocaleString()}</div>
                    </div>
                  );
                })()}
                <div style={{marginTop:10,background:"#f3f4f6",borderRadius:10,height:8}}>
                  <div style={{width:`${Math.round((selected.paid/selected.total)*100)}%`,background:"#22c55e",borderRadius:10,height:8}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:11,color:"#6b7280"}}>
                  <span>שולם {Math.round((selected.paid/selected.total)*100)}%</span>
                  <span>רווח {pct}% מהעבודה</span>
                </div>
              </>);})()}
              <div style={{marginTop:14}}>
                <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>הוסף תשלום שהתקבל:</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {[20,50,100,500,1000,2000,5000].map(amt=>(
                    <button key={amt} onClick={()=>addPayment(amt)} style={{flex:"1 0 calc(25% - 6px)",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:9,padding:"9px 4px",fontWeight:700,cursor:"pointer",fontSize:12}}>+₪{amt.toLocaleString()}</button>
                  ))}
                </div>
              </div>
              <button onClick={()=>updateSelected({...selected,completed:true,paid:selected.total})}
                style={{width:"100%",marginTop:14,background:"#22c55e",color:"#fff",border:"none",borderRadius:12,padding:11,fontWeight:700,fontSize:14,cursor:"pointer"}}>
                ✅ סמן כהושלם
              </button>
            </div>
          )}

          {detailTab==="quote"&&(
            <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 1px 4px rgba(0,0,0,0.08)"}}>
              <div style={{fontWeight:600,fontSize:14,marginBottom:10}}>📄 פריטי הצעת מחיר</div>
              {(selected.quoteItems||[]).length===0&&<div style={{color:"#6b7280",fontSize:13,marginBottom:10}}>אין פריטים עדיין</div>}
              {(selected.quoteItems||[]).map(item=>(
                <div key={item.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:13}}>{item.desc}</div>
                    <div style={{fontSize:11,color:"#6b7280"}}>{item.qty} × ₪{item.price.toLocaleString()} = ₪{(item.qty*item.price).toLocaleString()}</div>
                  </div>
                  <span onClick={()=>removeQuoteItem(item.id)} style={{color:"#ef4444",fontSize:20,cursor:"pointer",padding:"0 8px"}}>✕</span>
                </div>
              ))}
              {(()=>{const sub=(selected.quoteItems||[]).reduce((s,i)=>s+i.qty*i.price,0);const vat=Math.round(sub*0.18);return sub>0&&(
                <div style={{background:"#f0f7ff",borderRadius:10,padding:10,marginTop:10,marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#6b7280",marginBottom:3}}><span>לפני מע״מ</span><span>₪{sub.toLocaleString()}</span></div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#6b7280",marginBottom:3}}><span>מע״מ 18%</span><span>₪{vat.toLocaleString()}</span></div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:15,fontWeight:700,color:"#1d4ed8"}}><span>סה״כ</span><span>₪{(sub+vat).toLocaleString()}</span></div>
                </div>
              );})()}
              <div style={{marginBottom:12}}>
                <div style={{fontSize:12,color:"#6b7280",marginBottom:4}}>📋 תנאי תשלום (ניתן לעריכה):</div>
                <textarea value={selected.paymentTerms||""} onChange={e=>updateSelected({...selected,paymentTerms:e.target.value})}
                  style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:13,boxSizing:"border-box",minHeight:70,resize:"vertical"}}/>
              </div>
              <div style={{marginBottom:12}}>
                {selected.signature
                  ?<div style={{background:"#dcfce7",borderRadius:10,padding:10,textAlign:"center"}}><div style={{color:"#166534",fontWeight:700,fontSize:13}}>✅ הצעה חתומה</div></div>
                  :<button onClick={()=>{if(checkPaywall())setShowSigPad(true);}} style={{width:"100%",background:"#fff",color:"#1d4ed8",border:"2px solid #1d4ed8",borderRadius:12,padding:10,fontWeight:700,fontSize:14,cursor:"pointer"}}>✍️ בקש חתימת לקוח</button>
                }
              </div>
              <input placeholder="תיאור עבודה" value={newItem.desc} onChange={e=>setNewItem(i=>({...i,desc:e.target.value}))} style={{width:"100%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,marginBottom:8,boxSizing:"border-box"}}/>
              <div style={{display:"flex",gap:8,marginBottom:8}}>
                <input placeholder="כמות" type="number" value={newItem.qty} onChange={e=>setNewItem(i=>({...i,qty:e.target.value}))} style={{width:"35%",padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,boxSizing:"border-box"}}/>
                <input placeholder="מחיר ₪" type="number" value={newItem.price} onChange={e=>setNewItem(i=>({...i,price:e.target.value}))} style={{flex:1,padding:9,borderRadius:9,border:"1px solid #ddd",fontSize:14,boxSizing:"border-box"}}/>
              </div>
              <button onClick={addQuoteItem} style={{width:"100%",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:10,padding:11,fontWeight:700,cursor:"pointer",fontSize:14,marginBottom:8}}>+ הוסף פריט</button>
              <button onClick={()=>{if(checkPaywall())setShowQuote(true);}} style={{width:"100%",background:"#25d366",color:"#fff",border:"none",borderRadius:10,padding:11,fontWeight:700,cursor:"pointer",fontSize:14}}>👁 תצוגה מקדימה ושליחה</button>
            </div>
          )}
        </>}
      </div>

      {/* FAB */}
      {screen==="home"&&mainTab==="jobs"&&(
        <div onClick={()=>{if(checkPaywall())setShowAddJob(true);}} style={{position:"fixed",bottom:80,right:"calc(50% - 185px)",background:"#1d4ed8",borderRadius:30,padding:"12px 20px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",boxShadow:"0 4px 16px rgba(29,78,216,0.5)",zIndex:50}}>
          <div style={{color:"#fff",fontSize:22,fontWeight:300,lineHeight:1}}>+</div>
          <div style={{color:"#fff",fontWeight:700,fontSize:15}}>הוסף עבודה</div>
        </div>
      )}

      {/* ADD JOB MODAL */}
      {showAddJob&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:100,display:"flex",alignItems:"flex-end"}}>
          <div style={{background:"#fff",borderRadius:"20px 20px 0 0",padding:20,width:"100%",maxWidth:390,margin:"0 auto",maxHeight:"85vh",overflowY:"auto"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <div style={{fontWeight:700,fontSize:16}}>+ עבודה חדשה</div>
              <span onClick={()=>setShowAddJob(false)} style={{fontSize:24,cursor:"pointer",color:"#6b7280"}}>✕</span>
            </div>
            {inp("שם לקוח *","client")}
            {inp("טלפון ראשי","phone","tel")}
            {inp("טלפון נוסף","phone2","tel")}
            {inp("אימייל","email","email")}
            {inp("כתובת","address")}
            <div style={{marginBottom:9}}>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:4}}>סוגי עבודה:</div>
              {form.works.map((w,i)=>(
                <div key={i} style={{display:"flex",gap:6,marginBottom:6}}>
                  <input value={w} onChange={e=>{const ws=[...form.works];ws[i]=e.target.value;setForm(f=>({...f,works:ws}));}} placeholder={`עבודה ${i+1}`}
                    style={{flex:1,padding:10,borderRadius:9,border:"1px solid #e5e7eb",fontSize:14,boxSizing:"border-box",background:"#f9fafb"}}/>
                  {i>0&&<span onClick={()=>setForm(f=>({...f,works:f.works.filter((_,j)=>j!==i)}))} style={{color:"#ef4444",cursor:"pointer",fontSize:20,padding:"0 4px"}}>✕</span>}
                </div>
              ))}
              <button onClick={()=>setForm(f=>({...f,works:[...f.works,""]}))} style={{fontSize:12,color:"#1d4ed8",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>+ הוסף עבודה נוספת</button>
            </div>
            {inp("מחיר כולל ₪ *","total","number")}
            {inp("מקדמה שהתקבלה ₪","paid","number")}
            {inp("תאריך התחלה","start","date")}
            {inp("תאריך סיום","end","date")}
            {inp("הערות","notes")}
            {saved&&<div style={{background:"#dcfce7",color:"#166534",borderRadius:10,padding:10,textAlign:"center",marginBottom:10}}>✅ נשמר!</div>}
            <button onClick={addJob} style={{width:"100%",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:12,padding:14,fontSize:16,fontWeight:700,cursor:"pointer"}}>שמור עבודה</button>
          </div>
        </div>
      )}

      {/* BOTTOM NAV - 4 tabs (removed Summary) */}
      {screen==="home"&&(
        <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:390,background:"#fff",borderTop:"1px solid #e5e7eb",display:"flex",justifyContent:"space-around",padding:"6px 0 14px",zIndex:50}}>
          {[["🏠","עבודות","jobs"],["📄","הצעות","quotes"],["✅","הושלם","completed"],["⚙️","הגדרות","settings"]].map(([icon,label,key])=>(
            <div key={key} onClick={()=>switchTab(key)} style={{textAlign:"center",cursor:"pointer",flex:1,padding:"3px 0",borderTop:mainTab===key?"3px solid #1d4ed8":"3px solid transparent"}}>
              <div style={{fontSize:20}}>{icon}</div>
              <div style={{fontSize:10,color:mainTab===key?"#1d4ed8":"#6b7280",fontWeight:mainTab===key?700:400}}>{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
