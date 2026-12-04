(async function(){
'use strict';
const lang=document.documentElement.lang.startsWith('zh')?'zh':document.documentElement.lang.startsWith('ko')?'ko':'en';
const dict={
en:['Prices & online booking','Intercity transfer','City tour','Hourly rental','Distance-based rental','Search route','Choose route / city','Vehicle','One way','Round trip','Hours','Distance (km)','Estimated fare','Request a quotation','Pickup address','Destination','Travel date','Pickup time','Passenger count','Name','Phone / WhatsApp','Additional requests','Send via WhatsApp','Reference prices from our Vietnamese website. Final fare and availability require confirmation.','Price data unavailable. Please contact us for a quote.','Choose your journey','Open driving directions in Google Maps','Enter the distance shown by Maps manually.','Multi-day tour','Vehicle / fare','Search by Vietnamese or unaccented place name','Tolls included, VAT excluded; additional charges require confirmation.'],
zh:['价格与在线预订','跨省包车','市区包车','按小时租车','按公里租车','搜索路线','选择路线或城市','车型','单程','往返','小时','距离（公里）','参考价格','请咨询报价','上车地址','目的地','出行日期','上车时间','乘客人数','姓名','电话 / WhatsApp','其他需求','通过 WhatsApp 发送','参考价格与越南语网站一致，最终价格及车辆需确认。','暂无法加载价格，请联系我们获取报价。','选择您的行程','在 Google 地图中查看驾车路线','请手动输入地图显示的公里数。','多日包车','车型 / 价格','支持越南地名及无声调拼写搜索','价格包含道路通行费，不含增值税；其他费用须确认。'],
ko:['요금 및 온라인 예약','도시 간 이동','시내 투어','시간제 차량','거리제 차량','노선 검색','노선 또는 도시 선택','차량 종류','편도','왕복','시간','거리(km)','예상 요금','견적 문의','픽업 주소','목적지','여행 날짜','픽업 시간','탑승 인원','성함','전화 / WhatsApp','추가 요청','WhatsApp으로 보내기','베트남어 웹사이트와 동일한 참고 요금이며 최종 요금 및 차량은 확인이 필요합니다.','요금 데이터를 불러오지 못했습니다. 견적을 문의해 주세요.','여행 일정 선택','Google 지도에서 운전 경로 보기','지도에 표시된 거리를 직접 입력하세요.','다일 투어','차량 / 요금','베트남 지명 또는 성조 없는 이름으로 검색','통행료 포함, VAT 별도이며 추가 비용은 확인이 필요합니다.']
};
const L=dict[lang], root=document.getElementById('bdc-international-booking'); if(!root)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const places={'TP.HCM':['Ho Chi Minh City','胡志明市','호치민'],'Sài Gòn':['Ho Chi Minh City','胡志明市','호치민'],'Vũng Tàu':['Vung Tau','头顿','붕따우'],'Hồ Tràm':['Ho Tram','胡 tram（Hồ Tràm）','호짬'],'Mũi Né':['Mui Ne','美奈','무이네'],'Phan Thiết':['Phan Thiet','潘切','판티엣'],'Đà Lạt':['Da Lat','大叻','달랏'],'Nha Trang':['Nha Trang','芽庄','나트랑'],'Cần Thơ':['Can Tho','芹苴','껀터'],'Hà Nội':['Hanoi','河内','하노이'],'Đà Nẵng':['Da Nang','岘港','다낭'],'Huế':['Hue','顺化','후에'],'Phú Quốc':['Phu Quoc','富国岛','푸꾸옥']};
places['(trung tâm)']=['(city centre)','（市中心）','(시내 중심)'];
places['Hồ Tràm']=['Ho Tram','胡庄（Hồ Tràm）','호짬'];
const catalogText={
 en:{title:'Intercity route catalogue',search:'Enter a route code or place name',count:(n,total)=>n+' of '+total+' routes'},
 zh:{title:'城际包车路线目录',search:'输入路线编号或地名',count:(n,total)=>'显示 '+n+' / '+total+' 条路线'},
 ko:{title:'도시 간 차량 노선 목록',search:'노선 코드 또는 지명 입력',count:(n,total)=>'전체 '+total+'개 노선 중 '+n+'개 표시'}
}[lang];
const loc=s=>Object.entries(places).reduce((t,[k,v])=>t.split(k).join(v[['en','zh','ko'].indexOf(lang)]),String(s));
const cars={en:['7-seat car','Kia Sedona','Kia Carnival','16-seat van','9-seat Limousine','12-seat Limousine','4-seat car','29-seat bus','45-seat coach'],zh:['7座车','Kia Sedona','Kia Carnival','16座车','9座 Limousine','12座 Limousine','4座车','29座巴士','45座巴士'],ko:['7인승','Kia Sedona','Kia Carnival','16인승','9인승 리무진','12인승 리무진','4인승','29인승 버스','45인승 버스']}[lang];
const canonical=['Xe 7 chỗ','Kia Sedona','Kia Carnival','Xe 16 chỗ','Limousine 9 chỗ','Limousine 12 chỗ','Xe 4 chỗ','Xe 29 chỗ','Xe 45 chỗ'];
const money=n=>n==null||!Number.isFinite(n)?L[13]:Math.round(n).toLocaleString('vi-VN')+' VNĐ';
root.innerHTML='<div class="wrap"><div class="section-head"><h2>'+L[0]+'</h2><p>'+L[23]+'</p></div><form class="bdci-form"><div class="bdci-grid"><label>'+L[25]+'<select id="bdci-mode"><option value="route">'+L[1]+'</option><option value="city">'+L[2]+'</option><option value="hour">'+L[3]+'</option><option value="km">'+L[4]+'</option></select></label><label id="bdci-search-label">'+L[5]+'<input id="bdci-search" placeholder="'+catalogText.search+'"><span id="bdci-count" role="status"></span></label><label id="bdci-route-label">'+L[6]+'<select id="bdci-route"></select></label><label>'+L[7]+'<select id="bdci-car">'+cars.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select></label><label id="bdci-fare-label">'+L[1]+'<select id="bdci-fare"><option value="one">'+L[8]+'</option><option value="round">'+L[9]+'</option><option value="tour">'+L[28]+'</option></select></label><label id="bdci-hours-label">'+L[10]+'<input id="bdci-hours" type="number" min="0.5" step="0.5" value="3"></label><label id="bdci-cityhours-label">'+L[10]+'<select id="bdci-cityhours"><option>8</option><option>10</option></select></label><label id="bdci-km-label">'+L[11]+'<input id="bdci-km" type="number" min="0" step="0.1"></label></div><div id="bdci-prices" class="bdci-prices"></div><div class="bdci-total"><small>'+L[12]+'</small><strong id="bdci-total">'+L[13]+'</strong><p>'+L[31]+'</p></div><div class="bdci-grid">'+[[14,'pickup','text'],[15,'destination','text'],[16,'date','date'],[17,'time','time'],[18,'pax','number'],[19,'name','text'],[20,'phone','tel']].map(([i,id,type])=>'<label>'+L[i]+'<input id="bdci-'+id+'" type="'+type+'" '+(['pickup','destination','date','time','pax','name','phone'].includes(id)?'required':'')+(id==='pax'?' min="1" max="100"':'')+'></label>').join('')+'</div><button type="button" class="btn" id="bdci-map">'+L[26]+'</button><p>'+L[27]+'</p><label>'+L[21]+'<textarea id="bdci-note" rows="3"></textarea></label><button class="btn" type="submit">'+L[22]+'</button><p id="bdci-status" role="status"></p></form></div>';
const $=id=>document.getElementById('bdci-'+id), val=id=>$(id).value;
let data=null,city=[],hourly=null;
function getAmount(i){
 if(!data)return null;
 const m=val('mode'),r=data.routes.find(x=>x.name===val('route')),k=Number(val('km')),h=Number(val('hours'));
 if(m==='route'){const p=r?.prices?.[i];return typeof p==='number'&&val('fare')!=='tour'?p*(val('fare')==='round'?1.8:1):null;}
 if(m==='city'){const row=city.find(c=>c.name===val('route'))?.rows.find(r=>r.index===i);return row?row.prices[val('cityhours')==='8'?0:1]:null;}
 if(m==='hour'){const d=hourly?.[['7','sedona','carnival','16','limo','limo12'][i]];return d&&h>0?d.min*d.rate+Math.max(0,Math.ceil(h-d.min-1e-9))*d.extra+Math.max(0,k-d.km)*d.kmExtra:null;}
 if(i>5||k<=0||k>1000)return null;
 const a=data.anchors;if(k<=50)return a[0].prices[i]*.5;if(k<100)return a[0].prices[i]*k/100;
 for(let j=0;j<a.length-1;j++){const lo=a[j],hi=a[j+1];if(k>=lo.km&&k<=hi.km)return lo.prices[i]+(hi.prices[i]-lo.prices[i])*(k-lo.km)/(hi.km-lo.km);}
 return null;
}
function options(){
 const mode=val('mode'),old=val('route'),q=norm(val('search').trim());
 const list=mode==='city'?city:(data?.routes||[]);
 const matches=list.filter(r=>norm([r.code,r.name,loc(r.name)].join(' ')).includes(q));
 const fragment=document.createDocumentFragment();
 fragment.append(new Option('— '+L[6]+' —',''));
 for(const r of matches){
   const label=(r.code?r.code+' · ':'')+loc(r.name)+(r.km?' · '+r.km+' km':'');
   fragment.append(new Option(label,r.name));
 }
 $('route').replaceChildren(fragment);
 if(matches.some(r=>r.name===old))$('route').value=old;
 const count=$('count');
 count.hidden=mode!=='route'||!data;
 if(!count.hidden){
   const fmt=new Intl.NumberFormat(lang);
   count.textContent=catalogText.title+' · '+catalogText.count(fmt.format(matches.length),fmt.format(list.length));
 }
}
function render(){const m=val('mode');for(const [id,show] of [['search',m==='route'||m==='city'],['route',m==='route'||m==='city'],['fare',m==='route'],['hours',m==='hour'],['cityhours',m==='city'],['km',m==='hour'||m==='km']])$(id+'-label').hidden=!show;
 $('total').textContent=money(getAmount(Number(val('car'))));$('prices').innerHTML='<table><thead><tr><th>'+L[7]+'</th><th>'+L[12]+'</th></tr></thead><tbody>'+cars.map((c,i)=>'<tr><td>'+esc(c)+'</td><td>'+esc(money(getAmount(i)))+'</td></tr>').join('')+'</tbody></table>';}
$('mode').addEventListener('change',()=>{$('search').value='';options();render();});$('search').addEventListener('input',()=>{options();render();});root.addEventListener('input',render);root.addEventListener('change',render);
$('route').addEventListener('change',()=>{if(val('mode')==='route'&&val('route')){const [a,...b]=val('route').split(' – ');$('pickup').value=a;$('destination').value=b.join(' – ');}});
$('map').addEventListener('click',()=>{window.open('https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(val('pickup'))+'&destination='+encodeURIComponent(val('destination'))+'&travelmode=driving','_blank','noopener');});
root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const m=val('mode'),n=getAmount(Number(val('car')));const msg=['YÊU CẦU BÁO GIÁ / ĐẶT XE – BIỂN ĐÔNG CAR TRAVEL','Ngôn ngữ: '+lang,'Hình thức: '+({route:'Liên tỉnh',city:'City Tour',hour:'Thuê xe theo giờ',km:'Thuê xe theo kilomet'}[m]),'Tuyến đường: '+val('route'),'Điểm đón: '+val('pickup'),'Điểm đến: '+val('destination'),'Ngày đi: '+val('date'),'Giờ đón: '+val('time'),'Số khách: '+val('pax'),'Loại xe: '+canonical[Number(val('car'))],'Chiều đi: '+({one:'Một chiều',round:'Khứ hồi',tour:'Tour nhiều ngày'}[val('fare')]),'Số giờ: '+(m==='city'?val('cityhours'):m==='hour'?val('hours'):''),'Quãng đường dự kiến: '+(m==='km'||m==='hour'?val('km'):''),'Họ tên: '+val('name'),'Điện thoại: '+val('phone'),'Giá dự kiến: '+(n==null?'Nhân viên xác nhận':money(n)),'Ghi chú: '+val('note')].join('\n');window.location.href='https://wa.me/84377522800?text='+encodeURIComponent(msg);});
render();
try{
 const response=await fetch('../index.html',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);const source=await response.text();const match=source.match(/const SOURCE=(\{[\s\S]*?\});/);if(!match)throw Error('catalog missing');const parsed=JSON.parse(match[1]);if(!Array.isArray(parsed.routes)||!Array.isArray(parsed.anchors)||parsed.anchors.length<2)throw Error('invalid catalog');data=parsed;
 const doc=new DOMParser().parseFromString(source,'text/html');const idx={'7 chỗ':0,Sedona:1,Carnival:2,'16 chỗ':3,'Limousine 9 chỗ':4,'Limousine 12 chỗ':5,'4 chỗ':6};
 city=[...doc.querySelectorAll('.city-table[data-city]')].map(t=>({name:t.dataset.city,rows:[...t.querySelectorAll('tbody tr')].map(tr=>{const cells=[...tr.cells].map(x=>x.textContent.trim());return {index:idx[cells[0]],prices:cells.slice(1,3).map(x=>/^\d[\d.\s]*(?:đ|VNĐ)$/.test(x)?Number(x.replace(/\D/g,'')):null)};})}));
 const hm=source.match(/const hourly=\{([\s\S]*?)\};/g);const last=hm?.[hm.length-1];if(last){const obj={};for(const m of last.matchAll(/['"]?([a-z0-9]+)['"]?\s*:\s*\{rate:(\d+),min:([\d.]+),km:(\d+),extra:(\d+),kmExtra:(\d+)\}/g)){obj[m[1]]={rate:+m[2],min:+m[3],km:+m[4],extra:+m[5],kmExtra:+m[6]};}hourly=obj;}
 options();render();$('status').textContent=data.routes.length+' · '+L[1]+' / '+city.length+' · '+L[2];
}catch(e){data=null;options();render();$('status').textContent=L[24];console.error(e);}
})();