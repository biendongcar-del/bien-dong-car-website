(() => {
  const endpoint = ''; // Set the public /quote URL after integration testing.
  if (!endpoint) return;
  const lang = document.documentElement.lang.slice(0,2);
  const labels = {
    vi:['Xem giá một chiều','Đang tra giá…','Vui lòng kiểm tra điểm đón, điểm đến và loại xe.','Chưa nhận được báo giá. Anh/chị có thể thử lại.','Chọn loại xe'],
    en:['Get a one-way quote','Checking the fare…','Please check the pickup, destination and vehicle.','The quote is unavailable. Please try again.','Select the vehicle'],
    zh:['查询单程价格','正在查询…','请确认上车地点、目的地和车型。','暂时无法获取报价，请重试。','请选择车型'],
    ko:['편도 요금 조회','요금 조회 중…','출발지, 목적지, 차종을 확인해 주세요.','요금을 조회할 수 없습니다. 다시 시도해 주세요.','차종 선택']
  }[lang];
  if (!labels) return;
  const form = document.getElementById(lang === 'vi' ? 'routeBookingForm' : 'bookingForm');
  if (!form) return;
  const field = (vn,other) => form.querySelector('#'+(lang === 'vi'?vn:other));
  const pickup=field('rbPickup','pickup'), destination=field('rbDestination','destination'), vehicle=field('rbVehicle','vehicle');
  if (!pickup || !destination || !vehicle) return;
  const choice=document.createElement('select');
  choice.setAttribute('aria-label',labels[4]);
  const button=document.createElement('button');
  button.type='button'; button.textContent=labels[0];
  const result=document.createElement('p');
  result.setAttribute('role','status'); result.style.whiteSpace='pre-line';
  form.append(choice,button,result);
  function resetChoice() {
    const v=vehicle.value;
    const options=/Carnival.*Sedona|Sedona.*Carnival/i.test(v)?['Kia Carnival','Kia Sedona']:v==='리무진'?['9인승 리무진','12인승 리무진']:[];
    choice.replaceChildren(new Option(labels[4],''),...options.map(s=>new Option(s,s)));
    choice.hidden=!options.length;
  }
  vehicle.addEventListener('change',resetChoice);
  resetChoice();
  button.addEventListener('click',async () => {
    const car=choice.hidden?vehicle.value:choice.value;
    if (!pickup.value.trim() || !destination.value.trim() || !car || car==='Not sure yet') {result.textContent=labels[2]; return;}
    button.disabled=true; result.textContent=labels[1];
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(55000),body:JSON.stringify({language:lang,pickup:pickup.value,destination:destination.value,vehicle:car,trip_type:'one-way'})});
      if (!response.ok) throw Error();
      const quote=await response.json();
      if (typeof quote.message !== 'string' || !quote.message.trim()) throw Error();
      result.textContent=quote.message;
    } catch {result.textContent=labels[3];} finally {button.disabled=false;}
  });
})();
