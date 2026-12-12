const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('assets/conversion-tracking.js','utf8');
for(const [path,lang,prefix] of [['index.html','vi','./'],['en/index.html','en','../'],['zh/index.html','zh','../'],['ko/index.html','ko','../']]){
test('homepage '+lang,()=>{
const html=fs.readFileSync(path,'utf8');
assert.equal(html.split('src="'+prefix+'assets/conversion-tracking.js"').length,2);
assert.ok(html.includes('G-TQ94BTCKE7'));
});
test('contact events '+lang,()=>{
let handler,now=10000,events=[];
const window={gtag:(...args)=>events.push(args)};
const ctx={window,location:{pathname:lang==='vi'?'/':'/'+lang+'/',href:'https://biendongcar.vn/'},URL,Date:{now:()=>now},document:{addEventListener:(type,fn)=>{assert.equal(type,'click');handler=fn;}}};
vm.runInNewContext(source,ctx);
const click=href=>handler({target:{closest:()=>({getAttribute:()=>href})}});
for(const [href,name] of [['tel:+84123','click_call'],['https://zalo.me/123','click_zalo'],['https://wa.me/123','click_whatsapp'],['https://t.me/test','click_telegram'],['https://weixin.qq.com/test','click_wechat']]){
click(href);assert.equal(events.at(-1)[1],name);assert.equal(events.at(-1)[2].site_language,lang);assert.equal(events.at(-1)[2].send_to,'G-TQ94BTCKE7');assert.deepEqual(Object.keys(events.at(-1)[2]).sort(),['send_to','site_language']);click(href);
}
assert.equal(events.length,5);
click('https://example.com');click('#dat-xe');assert.equal(events.length,5);
now+=1001;click('tel:+84123');assert.equal(events.length,6);
window.gtag=undefined;click('https://zalo.me/123');assert.equal(events.length,6);
});
}
