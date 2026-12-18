const $=s=>document.querySelector(s),field=$('textarea'),statusText=$('span');
let item,mode;
async function copyText(){
 if(!item)return;
 const t=field.value,{label,href}=item[mode],box=document.createElement('div');
 if(!t.trim())return;
 const i=t.lastIndexOf(label);
 if(i>=0&&label){
  const link=document.createElement('a');
  link.href=href;link.textContent=label;
  box.append(t.slice(0,i),link,t.slice(i+label.length))
 }else box.textContent=t;
 try{
  await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([t],{type:'text/plain'}),'text/html':new Blob([box.innerHTML],{type:'text/html'})})]);
  statusText.textContent='已复制'
 }catch{
  try{await navigator.clipboard.writeText(t);statusText.textContent='已复制纯文本'}
  catch{field.select();statusText.textContent='请按 Ctrl+C 或 ⌘C'}
 }
}
function selectMode(k){
 mode=k;field.value=item[k].text;
 for(const b of ['short','web'])$('#'+b).setAttribute('aria-pressed',String(b===k));
 $('p').textContent=k==='short'?'链接目标 · '+item[k].href:'保留当前网址，包括查询参数和定位符';
 return copyText()
}
async function init(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 if(!/^https?:/.test(tab.url||'')){statusText.textContent='请打开网页';return}
 let m={};
 try{m=(await chrome.scripting.executeScript({target:{tabId:tab.id},func:extract}))[0].result||{}}catch{}
 const id=arxivId(new URL(tab.url));
 if(id&&!m.author){
  statusText.textContent='读取 arXiv 摘要…';
  try{
   const r=await fetch('https://arxiv.org/abs/'+id,{signal:AbortSignal.timeout(3500),credentials:'omit',redirect:'error'});
   if(r.ok){
    const tags=(await r.text()).match(/<meta\s+[^>]*>/gi)||[];
    const doc=document.implementation.createHTMLDocument('');
    doc.head.innerHTML=tags.join('');
    m=extract(doc)
   }
  }catch{}
 }
 item=citation(tab.url,m);
 $('small').textContent=item.type;
 field.disabled=false;
 // Store only the explicit choice in the extension popup's own origin.
 let saved;
 try{saved=localStorage.getItem('pptCite.mode')}catch{}
 for(const b of ['short','web'])$('#'+b).onclick=async()=>{
  let persisted=true;
  try{localStorage.setItem('pptCite.mode',b)}catch{persisted=false}
  await selectMode(b);
  if(!persisted)statusText.textContent+=' · 偏好未保存'
 };
 $('#copy').onclick=copyText;field.oninput=()=>statusText.textContent='已编辑';
 await selectMode(['short','web'].includes(saved)?saved:(item.fullDefault?'web':'short'))
}
init().catch(()=>statusText.textContent='读取失败，请重新打开')
