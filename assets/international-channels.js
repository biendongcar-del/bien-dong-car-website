/* Shared channel chooser for the English, Chinese and Korean booking forms. */
(function(){
'use strict';
const lang=document.documentElement.lang.slice(0,2);
const words={
 en:{choose:'Choose a contact channel',intro:'WhatsApp opens your prepared message. For Zalo, Telegram and WeChat, copy the message and paste it into the chat.',copy:'Copy booking details',copied:'Copied. Open the contact and paste your message.',manual:'Please copy the message manually, then open the contact.',close:'Close',open:'Open',date:'Travel date',required:'Please complete the required fields. Your details are preserved.'},
 zh:{choose:'选择发送渠道',intro:'WhatsApp 会打开已填写的信息。使用 Zalo、Telegram 或微信时，请复制信息并粘贴到聊天窗口。',copy:'复制预订信息',copied:'已复制。请打开联系人并粘贴信息。',manual:'请手动复制信息，然后打开联系人。',close:'关闭',open:'打开',date:'出行日期',required:'请填写必填信息，已输入的内容将保留。'},
 ko:{choose:'문의 채널 선택',intro:'WhatsApp은 작성된 메시지를 엽니다. Zalo, Telegram, WeChat은 메시지를 복사해서 채팅창에 붙여 넣으세요.',copy:'예약 정보 복사',copied:'복사되었습니다. 연락처를 열고 메시지를 붙여 넣으세요.',manual:'메시지를 직접 복사한 후 연락처를 열어 주세요.',close:'닫기',open:'열기',date:'여행 날짜',required:'필수 항목을 입력해 주세요. 기존 입력 내용은 유지됩니다.'}
}[lang];if(!words)return;
const style=document.createElement('style');
style.textContent='.bdci-channel{position:fixed;inset:0;z-index:1000001;background:#000c;display:none;align-items:center;justify-content:center;padding:16px}.bdci-channel.open{display:flex}.bdci-channel-box{width:min(560px,100%);max-height:90vh;overflow:auto;background:#111;border:1px solid #b99749;border-radius:16px;color:#fff;padding:22px;box-sizing:border-box}.bdci-channel-box h3{color:#f2d98c}.bdci-channel-options{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bdci-channel-box button{cursor:pointer;border:1px solid #b99749;border-radius:9px;background:#252017;color:#f2d98c;padding:12px;font:inherit}.bdci-channel-options button{color:#fff}.bdci-channel-options [data-channel=whatsapp]{background:#0d6b38}.bdci-channel-options [data-channel=zalo]{background:#0878d1}.bdci-channel-options [data-channel=telegram]{background:#168ac5}.bdci-channel-options [data-channel=wechat]{background:#167b43}.bdci-channel-box a{color:#f2d98c;text-decoration:underline;display:block;margin:10px 0}.bdci-channel-box img{width:180px;max-width:100%;background:white;padding:8px}.bdci-channel-close{float:right}.bdci-date-label{display:block;font-size:13px;color:#ddd}input[type=date]{min-height:44px;min-width:0;max-width:100%;box-sizing:border-box;color-scheme:dark}input[type=date]::-webkit-date-and-time-value{text-align:left;min-height:1.2em}.bdci-validation{color:#ffd36e;margin:8px 0;}';
document.head.appendChild(style);
const modal=document.createElement('div');modal.className='bdci-channel';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','bdci-channel-title');
modal.innerHTML='<div class="bdci-channel-box"><button type="button" class="bdci-channel-close" aria-label="'+words.close+'">×</button><h3 id="bdci-channel-title">'+words.choose+'</h3><p>'+words.intro+'</p><div class="bdci-channel-options">'+['whatsapp','zalo','telegram','wechat'].map((c,i)=>'<button type="button" data-channel="'+c+'" onclick="sendToChannel(\''+c+'\')">'+['WhatsApp','Zalo','Telegram','WeChat'][i]+'</button>').join('')+'</div><p class="bdci-channel-help" role="status"></p><div class="bdci-channel-contact"></div><button type="button" class="bdci-channel-copy">'+words.copy+'</button></div>';
document.body.appendChild(modal);
let message='';
const help=modal.querySelector('.bdci-channel-help'),contact=modal.querySelector('.bdci-channel-contact');
function close(){modal.classList.remove('open');}
modal.querySelector('.bdci-channel-close').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))close();});
async function copy(){try{await navigator.clipboard.writeText(message);help.textContent=words.copied;return true;}catch(e){help.textContent=words.manual;window.prompt(words.copy,message);return false;}}
modal.querySelector('.bdci-channel-copy').addEventListener('click',copy);
window.sendToChannel=async function(channel){
 if(channel==='whatsapp'){window.location.href='https://wa.me/84377522800?text='+encodeURIComponent(message);return;}
 const links={zalo:'https://zalo.me/0377522800',telegram:'https://t.me/BienDongCarTravel_Bot',wechat:'https://u.wechat.com/kCtgQT3G2aFWtF9Zrek8BtU?s=2'};
 if(!links[channel])return;
 contact.replaceChildren();await copy();
 const a=document.createElement('a');a.href=links[channel];a.target='_blank';a.rel='noopener';a.textContent=words.open+' '+({zalo:'Zalo',telegram:'Telegram',wechat:'WeChat'}[channel]);contact.appendChild(a);
 if(channel==='wechat'){const img=document.createElement('img');img.src='../assets/wechat-qr-biendongcar.png';img.alt='WeChat QR';a.appendChild(img);}
};
window.BDCInternationalChannels={open(text){message=String(text);help.textContent='';contact.replaceChildren();modal.classList.add('open');}};
const legacy=document.getElementById('bookingForm'),date=legacy?.querySelector('#date');
if(date){if(!date.getAttribute('aria-label'))date.setAttribute('aria-label',words.date);if(!date.previousElementSibling?.matches('label')){const label=document.createElement('label');label.className='bdci-date-label';label.htmlFor=date.id;label.textContent=words.date;date.before(label);}else date.previousElementSibling.htmlFor=date.id;}
function validate(form,e){
 e.preventDefault();
 const bad=[...form.elements].find(x=>x.willValidate&&(!x.checkValidity()||(x.required&&!String(x.value||'').trim())));
 let info=form.querySelector('.bdci-validation');
 if(bad){e.stopImmediatePropagation();if(!info){info=document.createElement('p');info.className='bdci-validation';info.setAttribute('role','alert');form.append(info);}info.textContent=words.required;bad.setAttribute('aria-invalid','true');return;}
 info?.remove();form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
}
function bind(form){if(!form)return;form.noValidate=true;form.addEventListener('submit',e=>validate(form,e),true);}
bind(legacy);
// Dynamically generated form is created synchronously by international-booking.js.
document.addEventListener('DOMContentLoaded',()=>bind(document.querySelector('.bdci-form')));
})();