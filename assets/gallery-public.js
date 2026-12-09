import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const config={
  apiKey: "AIzaSyBbWGmc5nO48O8B1FzWoCuYCbYSOllJGGI",
  authDomain: "bien-dong-car-admin.firebaseapp.com",
  projectId: "bien-dong-car-admin",
  storageBucket: "bien-dong-car-admin.firebasestorage.app",
  messagingSenderId: "344699513883",
  appId: "1:344699513883:web:147fa8234837ff5c4c9cbe"
};
const db=getFirestore(initializeApp(config,"bdc-gallery-public"));
const lang=document.documentElement.lang.toLowerCase().slice(0,2);
const valid=s=>typeof s==="string"&&s.length<=220000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s);
const groups=new Map();
for(const img of document.querySelectorAll("figure img[src], #bdc-premium-experience .bdc-premium-card img[src]")){
 const src=new URL(img.getAttribute("src"),location.href);
 if(src.origin!==location.origin||!src.pathname.includes("/assets/"))continue;
 const key=src.pathname.split("/").pop();
 if(!/^[a-z0-9-]+\.(?:jpeg|jpg|png|webp)$/i.test(key))continue;
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(img);
}
async function start(){
 if(!groups.size)return;
 const manifest=await getDoc(doc(db,"gallery_config","current"));
 const slots=manifest.data()?.slots;
 if(!Array.isArray(slots))return;
 const active=[...new Set(slots)].filter(k=>groups.has(k));
 const requested=new Set();
 async function apply(key){
  if(requested.has(key))return;requested.add(key);
  try{
   const snap=await getDoc(doc(db,"gallery_public",key)), data=snap.data();
   if(!valid(data?.image))return;
   const replacement=new Image();replacement.src=data.image;await replacement.decode();
   for(const img of groups.get(key)){
    const old=img.getAttribute("src");img.addEventListener("error",()=>{img.src=old;},{once:true});
    img.removeAttribute("srcset");img.src=data.image;
    const caption=data.captions?.[lang];
    if(typeof caption==="string"&&caption.trim()&&caption.length<=220){
     img.alt=caption;
     const card=img.closest("#bdc-premium-experience .bdc-premium-card");
     const el=card?card.querySelector("span"):img.closest("figure")?.querySelector("figcaption");
     if(el){
      if(card){const oldLabel=card.getAttribute("aria-label"), oldCaption=el.textContent;if(oldLabel&&oldCaption&&oldLabel.endsWith(oldCaption))card.setAttribute("aria-label",oldLabel.slice(0,-oldCaption.length)+caption);}
      el.textContent=caption;
     }
    }
   }
  }catch(e){console.warn("Gallery image unavailable",key,e.code||e.message);}
 }
 if("IntersectionObserver" in window){
  const keyByImg=new Map();const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){const key=keyByImg.get(e.target);for(const img of groups.get(key))io.unobserve(img);void apply(key);}}},{rootMargin:"250px"});
  for(const key of active){for(const img of groups.get(key)){keyByImg.set(img,key);io.observe(img);}}
 }else for(const key of active)void apply(key);
}
start().catch(e=>console.warn("Gallery overrides unavailable; keeping original photos",e.code||e.message));
