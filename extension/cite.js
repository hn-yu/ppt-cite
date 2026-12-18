// Runs in the active tab, or against a parsed arXiv abstract.
function extract(doc=document){
 const all=(...keys)=>{
  for(const key of keys){
   const a=Array.from(doc.querySelectorAll('meta[name="'+key+'" i],meta[property="'+key+'" i]'),e=>e.content.trim()).filter(Boolean);
   if(a.length)return [...new Set(a)]
  }return []
 }
 const get=(...k)=>all(...k)[0]||'';
 let data={};
 for(const e of doc.querySelectorAll('script[type="application/ld+json"]')){
  try{const o=JSON.parse(e.textContent);const a=[].concat(o['@graph']||o).find(x=>x?.author||x?.datePublished);if(a){data=a;break}}catch{}
 }
 let names=all('citation_author','dc.creator','author');
 if(!names.length)names=[].concat(data.author||[]).map(x=>typeof x==='string'?x:x?.name).filter(Boolean)
 let name=names[0]||'';
 if(name.includes(', ')){const [family,given]=name.split(', ');name=given+' '+family}
 const author=name+(names.length>1?' et al.':'');
 const year=String(get('citation_publication_date','citation_date','article:published_time','dc.date','date')||data.datePublished||doc.querySelector('time[datetime]')?.dateTime||'').match(/(?:19|20)\d{2}/)?.[0];
 const journal=get('citation_journal_abbrev','citation_journal_title','prism.publicationName','citation_conference_title','citation_conference');
 const volume=get('citation_volume','prism.volume'),start=get('citation_firstpage','prism.startingPage','citation_article_number'),end=get('citation_lastpage','prism.endingPage');
 const pages=start&&end&&start!==end?start+'–'+end:start;
 const doi=get('citation_doi','prism.doi','dc.identifier','doi').match(/10\.\d{4,9}\/[^\s?#]+/i)?.[0];
 return {author,year,journal,volume,pages,doi,site:get('og:site_name'),title:get('og:title','citation_title')||doc.title}
}
function arxivId(u){
 if(!/^(?:(?:www|export)\.)?arxiv\.org$|^ar5iv\.labs\.arxiv\.org$/.test(u.hostname))return '';
 return u.pathname.match(/^\/(?:abs|html|pdf)\/((?:\d{4}\.\d{4,5}|[a-z.-]+\/\d{7})(?:v\d+)?)(?:\.pdf)?\/?$/i)?.[1]||''
}
function citation(url,m={}){
 const u=new URL(url),h=u.hostname.replace(/^www\./,''),p=u.pathname.split('/').filter(Boolean);
 const join=(...a)=>a.filter(Boolean).join(' ');
 const lead=join(m.author||m.site,m.year&&'('+m.year+').');
 function result(type,prefix,label,href=url,suffix='',fullPrefix=prefix,fullDefault=false){
  return {type,fullDefault,short:{text:join(prefix,label)+suffix,label,href},web:{text:join(fullPrefix,url),label:url,href:url}}
 }
 const id=arxivId(u);
 if(id){
  const yy=Number(id.split('/').pop().slice(0,2)),year=m.year||(yy>=91?1900:2000)+yy;
  return result('arXiv',join(m.author,'('+year+').'),'arXiv:'+id,'https://arxiv.org/abs/'+id)
 }
 if(h==='github.com'&&p.length>=2&&!['orgs','users','topics','settings','marketplace','features','search','collections','sponsors'].includes(p[0])){
  const [owner,repo,k,n,...rest]=p;
  let extra='';
  if(k==='issues'&&n)extra=' Issue #'+n;
  if(k==='pull'&&n)extra=' PR #'+n;
  if(k==='discussions'&&n)extra=' Discussion #'+n;
  if(k==='commit'&&n)extra=' @'+n.slice(0,8);
  if(k==='releases'&&n==='tag')extra=' '+rest.join('/');
  if(['blob','tree'].includes(k)&&n)extra=' · '+(rest.at(-1)||n)+(/^#L/.test(u.hash)?u.hash:'');
  return result('GitHub','',owner+'/'+repo+extra,url,'','GitHub ·',true)
 }
 if(h==='huggingface.co'&&p.length){
  const offset=['datasets','spaces','papers'].includes(p[0])?1:0;
  const label=p.slice(offset,offset+2).join('/');
  if(label)return result('Hugging Face','Hugging Face ·',label,url,'','Hugging Face ·',true)
 }
 const href=m.doi?'https://doi.org/'+m.doi:url;
 if(m.journal){
  const tail=[m.volume,m.pages].filter(Boolean);
  return result('论文',lead,m.journal,href,tail.length?', '+tail.join(', '):'')
 }
 if(h==='openreview.net'&&['forum','pdf'].includes(p[0]))return result('OpenReview',join(m.author,m.year&&'('+m.year+').'),'OpenReview '+(u.searchParams.get('id')||''))
 if(h==='pubmed.ncbi.nlm.nih.gov'&&/^\d+$/.test(p[0]))return result('PubMed',lead,'PMID: '+p[0],href)
 if(m.doi)return result('DOI',lead,'doi:'+m.doi,href)
 return result('网页',lead,m.title||h,url,'',lead,true)
}
