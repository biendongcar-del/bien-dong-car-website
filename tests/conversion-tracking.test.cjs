const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('assets/conversion-tracking.js','utf8');
function setup(lang) {
  let handler,now=10000;
  const events=[];
  const window={gtag:(...args)=>events.push(args)};
  const ctx={window,location:{pathname:lang==='vi'?'/':'/'+lang+'/',href:'https://biendongcar.vn/'},URL,Date:{now:()=>now},document:{addEventListener:(type,fn)=>{assert.equal(type,'click');handler=fn;}}};
  vm.runInNewContext(source,ctx);
  const click=(href,tagName='A')=>handler({target:{closest:()=>({tagName,getAttribute:key=>key===(tagName==='A'?'href':'onclick')?href:null})}});
  return {ctx,window,events,click,advance:()=>{now+=1001;}};
}
for(const [path,lang,prefix] of [['index.html','vi','./'],['en/index.html','en','../'],['zh/index.html','zh','../'],['ko/index.html','ko','../']]){
  test('homepage '+lang,()=>{
    const html=fs.readFileSync(path,'utf8');
    assert.equal(html.split('src="'+prefix+'assets/conversion-tracking.js"').length,2);
    assert.ok(html.includes('G-TQ94BTCKE7'));
  });
  test('contact events '+lang,()=>{
    const s=setup(lang),events=s.events;
    assert.deepEqual(JSON.parse(JSON.stringify(events[0])),['config','AW-18512310291',{send_page_view:false}]);
    for(const [href,name] of [['tel:+84123','click_call'],['https://zalo.me/123','click_zalo'],['https://wa.me/123','click_whatsapp'],['https://t.me/test','click_telegram'],['https://weixin.qq.com/test','click_wechat']]){
      const before=events.length;
      s.click(href);
      assert.equal(events.length,before+2);
      const ga=events.at(-2),ads=events.at(-1);
      assert.equal(ga[1],name);
      assert.equal(ga[2].site_language,lang);
      assert.equal(ga[2].send_to,'G-TQ94BTCKE7');
      assert.deepEqual(Object.keys(ga[2]).sort(),['send_to','site_language','transport_type']);
      assert.equal(ads[1],'conversion');
      assert.equal(ads[2].send_to,'AW-18512310291/pBLdCJmUvckdEJPgrftE');
      assert.deepEqual(Object.keys(ads[2]).sort(),['send_to','transport_type']);
      s.click(href);assert.equal(events.length,before+2);
    }
    assert.equal(events.length,11);
    s.click('https://example.com');s.click('#dat-xe');assert.equal(events.length,11);
    s.advance();s.click('tel:+84123');assert.equal(events.length,13);
    s.window.gtag=undefined;s.click('https://zalo.me/123');assert.equal(events.length,13);
  });
}
test('explicit modal channels and duplicate script',()=>{
  for(const channel of ['whatsapp','zalo','telegram','wechat']){
    const s=setup('vi');
    s.click("sendToChannel('"+channel+"')",'BUTTON');
    assert.equal(s.events[1][1],'click_'+channel);
    assert.equal(s.events[2][1],'conversion');
    vm.runInNewContext(source,s.ctx);assert.equal(s.events.length,3);
  }
});
test('forms and unrelated buttons do not become confirmed leads',()=>{
  const s=setup('vi');
  s.click("openChannelModal('private customer message')",'BUTTON');
  s.click("sendToChannel('unknown')",'BUTTON');
  assert.equal(s.events.length,1);
});
