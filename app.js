// ضع بريد إدارة الموقع هنا قبل النشر.
const OWNER_EMAIL = "YOUR_EMAIL@example.com";

// أضف الفنيين الموافق عليهم فقط إلى data/workers.json.
const categories = [
  ["كهربائي","⚡"],["سباكة","🔧"],["تكييف وتبريد","❄️"],
  ["بناء ومقاولات","🧱"],["دهانات","🖌️"],["نجارة","🪚"],
  ["حدادة ولحام","⚒️"],["ميكانيكا سيارات","🚗"],["صيانة جوالات","📱"]
];
let workers = [];
let selectedTrade = "";
const categoryGrid = document.getElementById("categoryGrid");
const workerList = document.getElementById("workerList");
const emptyState = document.getElementById("emptyState");

function renderCategories(){
  categoryGrid.innerHTML = "";
  categories.forEach(([name,icon])=>{
    const b=document.createElement("button");
    b.className="category"+(selectedTrade===name?" active":"");
    b.innerHTML=`<span class="symbol">${icon}</span><span><b>${name}</b><small>تصفح الفنيين</small></span>`;
    b.addEventListener("click",()=>{selectedTrade=selectedTrade===name?"":name;renderCategories();renderWorkers();});
    categoryGrid.appendChild(b);
  });
}
function renderWorkers(){
  const q=document.getElementById("searchInput").value.trim().toLowerCase();
  const area=document.getElementById("areaFilter").value;
  const list=workers.filter(w=>{
    const text=[w.name,w.trades,w.areas,w.description].join(" ").toLowerCase();
    return (!q||text.includes(q))&&(!selectedTrade||(w.trades||[]).includes(selectedTrade))&&(!area||(w.areas||[]).includes(area));
  });
  workerList.innerHTML="";
  emptyState.style.display=list.length?"none":"block";
  list.forEach(w=>{
    const card=document.createElement("article");card.className="worker";
    const phone=(w.phone||"").replace(/[^\d+]/g,"");
    card.innerHTML=`<h3>${escapeHtml(w.name)}</h3><div class="meta">${escapeHtml((w.trades||[]).join(" • "))}</div><p>${escapeHtml(w.description||"")}</p><div class="meta">📍 ${escapeHtml((w.areas||[]).join("، "))}</div>`;
    if(phone)card.insertAdjacentHTML("beforeend",`<a target="_blank" rel="noopener" href="https://wa.me/${encodeURIComponent(phone.replace("+",""))}">تواصل عبر واتساب</a>`);
    if(w.portfolio)card.insertAdjacentHTML("beforeend",`<a target="_blank" rel="noopener" href="${safeUrl(w.portfolio)}">معرض الأعمال</a>`);
    workerList.appendChild(card);
  });
  const areas=[...new Set(workers.flatMap(w=>w.areas||[]))].sort();
  const select=document.getElementById("areaFilter"), old=select.value;
  select.innerHTML='<option value="">كل المناطق</option>'+areas.map(a=>`<option>${escapeHtml(a)}</option>`).join("");
  select.value=areas.includes(old)?old:"";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function safeUrl(s){try{const u=new URL(s);return ["http:","https:"].includes(u.protocol)?u.href:"#";}catch{return "#";}}
async function loadWorkers(){try{const r=await fetch("data/workers.json");if(r.ok)workers=await r.json();}catch(e){console.warn("تعذر تحميل بيانات الفنيين",e);}renderWorkers();}
document.getElementById("searchBtn").addEventListener("click",renderWorkers);
document.getElementById("searchInput").addEventListener("input",renderWorkers);
document.getElementById("areaFilter").addEventListener("change",renderWorkers);
document.getElementById("joinForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(OWNER_EMAIL==="YOUR_EMAIL@example.com"){alert("قبل استقبال الطلبات، عدّل OWNER_EMAIL في الملف assets/app.js وضع بريدك.");return;}
  const d=Object.fromEntries(new FormData(e.currentTarget).entries());
  const subject=encodeURIComponent("طلب تسجيل فني جديد - "+d.name);
  const body=encodeURIComponent(`الاسم: ${d.name}\nواتساب: ${d.phone}\nالمهن: ${d.trades}\nالمناطق: ${d.areas}\nالوصف: ${d.description}\nمعرض الأعمال: ${d.portfolio}\n\nيرجى مراجعة الطلب. لا ينشر إلا بعد الموافقة اليدوية.`);
  document.getElementById("joinStatus").textContent="سيتم فتح تطبيق البريد لإرسال الطلب. لا يظهر الطلب في الموقع تلقائيًا.";
  location.href=`mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
});
document.getElementById("year").textContent=new Date().getFullYear();
renderCategories();loadWorkers();
