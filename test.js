import assert from 'node:assert/strict';
import test from 'node:test';
import {render,plandalf} from './index.js';
import {settings} from './markup.js';

test('host, checkout links and timer slugs',()=>{
  for (const host of ['plandalf.dev','bad-.plandalf.dev','a.plandalf.dev/','x.plandalf.dev.evil'])
    assert.throws(()=>plandalf({host}),/config.js/);
  const draw = data => render(data,settings({mode:'test'}),'post.md');
  for (const link of [undefined,'','https://shop/','"','javascript:alert(1)','a b'])
    assert.throws(()=>draw({type:'buy',link}),/post.md/);
  assert.throws(()=>draw({type:'timer',timer:'<b>'}),/post.md/);
  assert.match(draw({type:'inline',link:' https://shop/item/?a=b '}),/mount="item" data-plandalf-mode="test"/);
  assert.match(draw({type:'buy',link:'course',label:'<i>',className:'"'}),/class="&quot;".*&lt;i&gt;/);
  assert.doesNotMatch(draw({type:'timer',timer:'spring',frame:'bar'}),/margin/);
});
test('only authored fences trigger loading',()=>{
  const md={renderer:{rules:{fence:()=>''},render(tokens,opts,env){
    return tokens.map((t,i)=>t.type==='comment'?t.content:this.rules.fence(tokens,i,opts,env)).join('');
  }}};
  plandalf()(md);
  const token={info:'plandalf',content:'&nbsp;\n{"type":"buy","link":"sku"}\n',map:[0]};
  const run=t=>md.renderer.render(t,{}, {path:'course'});
  assert.equal(run([{...token,type:'comment'}]),token.content);
  assert.equal(run([token,token]).split('plandalf-sdk.js').length,2);
  assert.throws(()=>run([{...token,content:'{}'}]),/course.md/);
});
