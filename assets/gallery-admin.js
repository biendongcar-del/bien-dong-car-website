import { doc, getDoc, setDoc, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const catalog = [
  {
    "key": "premium-hotel-transfer.webp",
    "captions": {
      "vi": "Đưa đón khách sạn",
      "en": "Hotel transfers",
      "zh": "酒店接送",
      "ko": "호텔 픽업 및 샌딩"
    }
  },
  {
    "key": "premium-resort-transfer.webp",
    "captions": {
      "vi": "Nghỉ dưỡng ven biển",
      "en": "Coastal resort holidays",
      "zh": "海滨度假",
      "ko": "해변 리조트 여행"
    }
  },
  {
    "key": "premium-chauffeur-service.webp",
    "captions": {
      "vi": "Dịch vụ tài xế riêng",
      "en": "Private chauffeur service",
      "zh": "私人司机服务",
      "ko": "전용 기사 서비스"
    }
  },
  {
    "key": "premium-family-travel.webp",
    "captions": {
      "vi": "Du lịch cùng gia đình",
      "en": "Family travel",
      "zh": "家庭旅行",
      "ko": "가족 여행"
    }
  },
  {
    "key": "premium-limousine-wide.webp",
    "captions": {
      "vi": "Khoang Limousine rộng rãi",
      "en": "Spacious limousine cabin",
      "zh": "宽敞的 Limousine 车厢",
      "ko": "넓은 리무진 실내"
    }
  },
  {
    "key": "premium-limousine-cabin.webp",
    "captions": {
      "vi": "Nội thất Limousine tông kem – nâu",
      "en": "Cream and tan limousine interior",
      "zh": "米色与棕色 Limousine 内饰",
      "ko": "크림·브라운 리무진 실내"
    }
  },
  {
    "key": "premium-limousine-black-orange.webp",
    "captions": {
      "vi": "Nội thất Limousine tông đen – cam",
      "en": "Black and orange limousine interior",
      "zh": "黑色与橙色 Limousine 内饰",
      "ko": "블랙·오렌지 리무진 실내"
    }
  },
  {
    "key": "premium-mpv-vip-seats.webp",
    "captions": {
      "vi": "Ghế VIP tông kem",
      "en": "Cream VIP seats",
      "zh": "米色 VIP 座椅",
      "ko": "크림색 VIP 좌석"
    }
  },
  {
    "key": "premium-limousine-brown.webp",
    "captions": {
      "vi": "Ghế Limousine tông nâu",
      "en": "Brown limousine seats",
      "zh": "棕色 Limousine 座椅",
      "ko": "브라운 리무진 좌석"
    }
  },
  {
    "key": "limo-01.jpeg",
    "captions": {
      "vi": "LIMOUSINE · ĐƯA ĐÓN KHÁCH VIP",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "noi-that-limousine-01.jpeg",
    "captions": {
      "vi": "Không gian ghế VIP da kem",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-ghe-vip-02.jpeg",
    "captions": {
      "vi": "Ghế VIP ngả rộng, bọc da cao cấp",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-limousine-03.jpeg",
    "captions": {
      "vi": "Khoang ghế limousine tông nâu",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-limousine-04.jpeg",
    "captions": {
      "vi": "Nội thất limousine ánh sáng trần",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-ghe-vip-05.jpeg",
    "captions": {
      "vi": "Ghế VIP tông nâu",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-ghe-vip-06.jpeg",
    "captions": {
      "vi": "Khoang hành khách ghế da",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-xe-16-cho-01.jpeg",
    "captions": {
      "vi": "Không gian xe khách ghế đơn",
      "en": "Premium vehicle interior",
      "zh": "旅游车辆内部空间",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-xe-du-lich-01.jpeg",
    "captions": {
      "vi": "Khoang xe du lịch",
      "en": "Premium vehicle interior",
      "zh": "旅游车辆内部空间",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-xe-limousine-05.jpeg",
    "captions": {
      "vi": "Ghế limousine cao cấp",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-xe-du-lich-02.jpeg",
    "captions": {
      "vi": "Khoang ghế xe du lịch",
      "en": "Premium vehicle interior",
      "zh": "旅游车辆内部空间",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "xe-du-lich-ngoai-that-01.jpeg",
    "captions": {
      "vi": "Xe du lịch cỡ lớn",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "noi-that-limousine-go-01.jpeg",
    "captions": {
      "vi": "Nội thất limousine vân gỗ",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "xe-limousine-ngoai-that-01.jpeg",
    "captions": {
      "vi": "Xe limousine màu đen",
      "en": "Fleet exterior",
      "zh": "Limousine 豪华车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-7-cho-ngoai-that-01.jpeg",
    "captions": {
      "vi": "Xe SUV 7 chỗ",
      "en": "Fleet exterior",
      "zh": "7座商务车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-45-cho-ngoai-that-01.jpeg",
    "captions": {
      "vi": "Xe khách du lịch",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-limousine-do-ngoai-that.jpeg",
    "captions": {
      "vi": "Xe limousine VIP",
      "en": "Fleet exterior",
      "zh": "Limousine 豪华车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "noi-that-limousine-do-01.jpeg",
    "captions": {
      "vi": "Nội thất limousine ghế đỏ",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-limousine-den-01.jpeg",
    "captions": {
      "vi": "Nội thất limousine ghế đen",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "xe-mpv-ngoai-that-01.jpeg",
    "captions": {
      "vi": "Xe MPV phục vụ gia đình",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-khach-ngoai-that-02.jpeg",
    "captions": {
      "vi": "Xe khách phục vụ đoàn",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-khach-ngoai-that-moi-01.jpeg",
    "captions": {
      "vi": "Xe du lịch cỡ lớn màu trắng",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "noi-that-limousine-go-moi.jpeg",
    "captions": {
      "vi": "Khoang limousine vân gỗ, ghế VIP",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "limousine-ngoai-that-moi.jpeg",
    "captions": {
      "vi": "Xe limousine màu đen",
      "en": "Fleet exterior",
      "zh": "Limousine 豪华车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-7-cho-moi.jpeg",
    "captions": {
      "vi": "Xe 7 chỗ phục vụ gia đình",
      "en": "Fleet exterior",
      "zh": "7座商务车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-khach-45-cho-moi.jpeg",
    "captions": {
      "vi": "Xe khách du lịch cỡ lớn",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "limousine-vip-do-ngoai-that.jpeg",
    "captions": {
      "vi": "Xe limousine VIP",
      "en": "Fleet exterior",
      "zh": "Limousine 豪华车外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "noi-that-limousine-ghe-do.jpeg",
    "captions": {
      "vi": "Khoang limousine ghế da đỏ",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "noi-that-limousine-ghe-den.jpeg",
    "captions": {
      "vi": "Khoang limousine ghế da đen",
      "en": "Premium vehicle interior",
      "zh": "豪华车内饰及贵宾座椅",
      "ko": "고급 차량 실내"
    }
  },
  {
    "key": "xe-mpv-moi.jpeg",
    "captions": {
      "vi": "Xe MPV đưa đón gia đình",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  },
  {
    "key": "xe-khach-du-lich-moi.jpeg",
    "captions": {
      "vi": "Xe khách phục vụ đoàn",
      "en": "Fleet exterior",
      "zh": "旅游车辆外观",
      "ko": "차량 외관"
    }
  }
];
const langs = ["vi","en","zh","ko"];
const MAX_DATA = 220000;
const validImage = s => typeof s === "string" && s.length <= MAX_DATA && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s);
async function compress(file) {
 if(!file || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type) || file.size > 20*1024*1024) throw Error("Chọn ảnh JPG, PNG, WebP hoặc ảnh iPhone được hỗ trợ, tối đa 20 MB.");
 const url=URL.createObjectURL(file);
 try {
  const img=new Image(); img.src=url; await img.decode();
  if(!img.naturalWidth || !img.naturalHeight || img.naturalWidth*img.naturalHeight>50000000) throw Error("Ảnh quá lớn hoặc không đọc được.");
  const canvas=document.createElement("canvas"), ctx=canvas.getContext("2d");
  if(!ctx) throw Error("Trình duyệt không hỗ trợ nén ảnh.");
  for(const max of [1200,1000,800,640,480]){
   const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [0.82,0.70,0.58,0.46]){const data=canvas.toDataURL("image/jpeg",quality);if(validImage(data))return data;}
  }
  throw Error("Không nén được ảnh trong giới hạn. Hãy chọn ảnh nhỏ hơn.");
 }finally{URL.revokeObjectURL(url);}
}
export function mountGalleryAdmin({db,auth}){
 const $=id=>document.getElementById(id), sel=$("gallerySlot"), preview=$("galleryPreview"), original=$("galleryOriginal"), file=$("galleryFile"), state=$("galleryStatus"), controls=["gallerySlot","galleryFile","gallerySave","galleryPublish","galleryRestore",...langs.map(l=>"galleryCaption-"+l)];
 let imageData="", busy=false, saved=false, session=0;
 const allowed=()=>auth.currentUser?.email?.toLowerCase()==="biendongcar@gmail.com" && auth.currentUser.emailVerified===true;
 const entry=()=>catalog.find(x=>x.key===sel.value);
 const say=t=>state.textContent=t;
 const refresh=()=>{controls.forEach(id=>$(id).disabled=busy||!allowed());$("gallerySave").disabled=busy||!allowed()||!imageData;$("galleryPublish").disabled=busy||!allowed()||!saved;};
 const clear=()=>{imageData="";saved=false;file.value="";preview.removeAttribute("src");preview.hidden=true;langs.forEach(l=>$("galleryCaption-"+l).value="");};
 const setPreview=data=>{imageData=data;preview.src=data;preview.hidden=false;};
 for(const item of catalog){const opt=document.createElement("option");opt.value=item.key;opt.textContent=item.captions.vi+" — "+item.key;sel.append(opt);}
 async function operate(fn){if(busy||!allowed())return;const epoch=session;busy=true;refresh();try{await fn(epoch);}catch(e){if(epoch===session&&allowed())say("Lỗi: "+e.message);}finally{busy=false;refresh();}}
 function ensure(epoch){if(epoch!==session||!allowed())throw Error("Phiên đăng nhập đã thay đổi.");}
 async function load(epoch){
  clear(); const item=entry();if(!item)return;original.src="./assets/"+item.key;
  const [d,p]=await Promise.all([getDoc(doc(db,"gallery_drafts",item.key)),getDoc(doc(db,"gallery_public",item.key))]);ensure(epoch);
  const data=d.exists()?d.data():p.exists()?p.data():null;
  langs.forEach(l=>$("galleryCaption-"+l).value=data?.captions?.[l]??item.captions[l]);
  if(validImage(data?.image)){setPreview(data.image);saved=d.exists();}
  say((p.exists()?"Đang có ảnh thay thế công khai. ":"Đang dùng ảnh gốc. ")+(d.exists()?"Có bản nháp đã lưu.":"Chọn ảnh mới để thay thế."));
 }
 sel.onchange=()=>operate(load);
 file.onchange=()=>operate(async epoch=>{const data=await compress(file.files[0]);ensure(epoch);setPreview(data);saved=false;say("Đã nén ảnh. Kiểm tra chú thích, rồi lưu bản nháp.");});
 langs.forEach(l=>$("galleryCaption-"+l).addEventListener("input",()=>{saved=false;refresh();}));
 $("gallerySave").onclick=()=>operate(async epoch=>{
  const item=entry(), captions=Object.fromEntries(langs.map(l=>[l,$("galleryCaption-"+l).value.trim()]));
  if(!item||!validImage(imageData)||langs.some(l=>!captions[l]||captions[l].length>220))throw Error("Cần ảnh hợp lệ và đủ chú thích 4 ngôn ngữ (tối đa 220 ký tự/mục).");
  ensure(epoch);await setDoc(doc(db,"gallery_drafts",item.key),{image:imageData,captions,updatedAt:serverTimestamp()});ensure(epoch);saved=true;say("Đã lưu nháp riêng. Website chưa thay đổi.");
 });
 $("galleryPublish").onclick=()=>operate(async epoch=>{
  if(!saved||!confirm("Xuất bản ảnh đã lưu cho cả 4 ngôn ngữ?"))return;
  const item=entry();ensure(epoch);
  await runTransaction(db,async tx=>{
   const draft=doc(db,"gallery_drafts",item.key), pub=doc(db,"gallery_public",item.key), index=doc(db,"gallery_config","current");
   const d=await tx.get(draft), m=await tx.get(index);ensure(epoch);
   const data=d.data(), captions=data?.captions;
   if(!validImage(data?.image)||langs.some(l=>typeof captions?.[l]!=="string"||!captions[l].trim()||captions[l].length>220))throw Error("Bản nháp không hợp lệ.");
   if(data.image!==imageData||langs.some(l=>captions[l]!==$("galleryCaption-"+l).value.trim()))throw Error("Bản nháp thay đổi ở phiên khác. Hãy tải lại.");
   const slots=Array.isArray(m.data()?.slots)?m.data().slots.filter(k=>typeof k==="string"):[];
   tx.set(pub,{image:data.image,captions,publishedAt:serverTimestamp()});
   tx.set(index,{slots:[...new Set([...slots,item.key])],updatedAt:serverTimestamp()});
  });ensure(epoch);say("Đã xuất bản ảnh cho 4 ngôn ngữ. Tải lại trang web để xem.");
 });
 $("galleryRestore").onclick=()=>operate(async epoch=>{
  if(!confirm("Khôi phục ảnh gốc trên website? Bản nháp vẫn được giữ."))return;
  const item=entry();ensure(epoch);
  await runTransaction(db,async tx=>{
   const index=doc(db,"gallery_config","current"), m=await tx.get(index);ensure(epoch);
   const slots=Array.isArray(m.data()?.slots)?m.data().slots.filter(k=>typeof k==="string"&&k!==item.key):[];
   tx.delete(doc(db,"gallery_public",item.key));tx.set(index,{slots,updatedAt:serverTimestamp()});
  });ensure(epoch);say("Đã khôi phục ảnh gốc; bản nháp vẫn còn.");
 });
 onAuthStateChanged(auth,()=>{session++;clear();refresh();if(allowed()){if(!busy)operate(load);else say("Vui lòng chọn lại ảnh sau khi phiên trước kết thúc.");}else{original.removeAttribute("src");say("Cần đăng nhập quản trị.");}});
 refresh();
}
