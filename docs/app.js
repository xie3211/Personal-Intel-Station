const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pages=['芯片实验室','热门项目','我的收藏','AI 专区','科研工具','版本动态'], icons=['▣','↗','☆','✧','◎','◷'],chips=['CPU','NPU','AI for Chip','SoC','EDA','FPGA','GPU','Chiplet','硬件验证','体系结构模拟器']
const descriptions=['从处理器架构到 AI 辅助芯片设计，追踪开源硬件与工具链。','按累计关注或快照增量，在本站收录范围内排名。','实时读取 xie3211 在 GitHub 上公开的 Star。','探索智能体、模型推理与开发框架。','关注科学计算、文献管理与可复现实验。','按 GitHub Release 发布时间排列，含预发布版本。']
const hint={'CPU':'RISC-V 处理器、指令集模拟与微架构','NPU':'神经网络加速器、FPGA 推理与编译工具','AI for Chip':'用大模型生成与验证 RTL，用机器学习优化芯片布局。','EDA':'逻辑综合、仿真验证、布局布线与开源设计流程'}
let sub='全部',mode=0,tab='全部',stars,error='',rows=[]
$('date').textContent=DATA.date
let art=''
for(let i=0;i<4;i++)for(let j=-4;j<=4;j++)art+='<path transform="rotate('+i*90+' 165 95)" d="M'+(165+j*9)+' 41 v-12 l'+(j*6)+' -14 v-30" />'
$('art').innerHTML='<g stroke="#52cda4" fill="none" transform="rotate(-15 165 95)">'+art+'<rect x="111" y="41" width="108" height="108" rx="10"/><rect x="119" y="49" width="92" height="92" rx="7" fill="#153c41"/>'+Array.from({length:16},(_,i)=>'<rect x="'+(132+i%4*17)+'" y="'+(62+Math.floor(i/4)*17)+'" width="13" height="13" rx="2" fill="#58efbb" opacity="'+(.25+i%5*.15)+'"/>').join('')+'</g>'
async function sync(){
 stars=null;error='';render()
 try{
 let result=[]
 for(let i=1;;i++){
 const res=await fetch('https://api.github.com/users/xie3211/starred?per_page=100&page='+i)
 if(!res.ok)throw Error(res.status)
 const items=await res.json()
 for(const x of items){
 const known=DATA.rows.find(r=>r.n===x.full_name)
 result.push({...known,n:x.full_name,d:x.description||'',s:x.stargazers_count,l:x.language||'—',p:x.pushed_at?.slice(0,10),g:known?.g||'其他'})
 }
 if(items.length<100)break
 }
 stars=result
 }catch(e){error='读取失败，请检查网络或 GitHub 请求额度。'}
 render()
}
function switchPage(i){
 mode=i;sub='全部';tab='全部';$('search').value='';$('sort').value='s'
 if(i===2&&!stars)sync();else render()
}
const paths={
 '全部':['从处理器到加速器','ibex','理解流水线','gemmini','研究矩阵运算','AutoChip','探索自动生成 RTL'],
 'CPU':['RISC-V 内核','ibex','读懂小型内核','cva6','研究应用级架构','XiangShan','深入乱序执行'],
 'NPU':['神经网络加速','gemmini','研究脉动阵列','finn','部署量化网络','hls4ml','将模型转换为 FPGA 设计'],
 'AI for Chip':['AI 辅助设计','AutoChip','生成与修正 Verilog','verilog-eval','评估功能正确性','DREAMPlace','研究布局优化'],
 'EDA':['数字设计流程','verilator','仿真验证','yosys','逻辑综合','OpenROAD','布局布线']
}
function guide(){
 const [name,...items]=paths[tab]||[]
 $('guide').replaceChildren()
 if(mode!==0||!name||sub!=='全部')return
 $('guide').append(name+'　')
 for(let i=0;i<items.length;i+=2){
 const r=DATA.rows.find(r=>r.n.split('/')[1].toLowerCase()===items[i].toLowerCase())
 if(!r)continue
 const btn=document.createElement('button')
 btn.textContent=items[i];btn.onclick=()=>show(null,r)
 $('guide').append(btn,' '+items[i+1]+'　')
 }
}
const boards={s:'累计 Star',new:'昨日新增',1:'日增长',7:'周增长',30:'月增长',rising:'新兴潜力',release:'最近发布',idle:'长期未推送',p:'最近推送'}
const day=86400000
const ago=n=>new Date(Date.parse(DATA.date)-n*day).toISOString().slice(0,10)
function growth(r,n){
 const start=r.h?.[ago(n)],end=r.h?.[DATA.date]
 if(start==null||end==null)return null
 return {gain:end-start,rate:start?(end-start)*100/start:null}
}
function idle(r){return r.p&&r.p<=ago(365)}
function choices(id,labels,current,fn){
 const box=$(id)
 box.replaceChildren()
 for(const label of labels){
  const button=document.createElement('button')
  button.textContent=label
  button.classList.toggle('active',label===current)
  button.setAttribute('aria-pressed',String(label===current))
  button.onclick=()=>{fn(label);render()}
  box.append(button)
 }
}
function render(){
 guide()
 choices('nav',pages.map((p,i)=>icons[i]+'　'+p),icons[mode]+'　'+pages[mode],x=>switchPage(icons.indexOf(x[0])))
 $('crumb').textContent='雷达 / '+pages[mode]
 $('title').textContent=pages[mode]
 $('kicker').textContent=['SILICON LAB','DISCOVERY','GITHUB STARS','ARTIFICIAL INTELLIGENCE','RESEARCH','RELEASES'][mode]
 $('intro').textContent=hint[tab]||descriptions[mode]
 const opts=mode===0?chips:mode===1||mode===5?[...chips,'AI','科研','综合']:[]
 choices('tabs',opts.length?['全部',...opts]:[],tab,x=>{tab=x;sub='全部'})
 if(mode===2) $('tabs').innerHTML='<button onclick="sync()">刷新收藏</button>'
 const subs=DATA.topics[tab]
 choices('subs',subs?['全部',...subs]:[],sub,x=>sub=x)
 const key=mode===5?'release':$('sort').value,inc=['1','7','30'].includes(key),pct=inc&&$('pct').checked
 $('sort').hidden=mode===5
 $('rate').hidden=!inc
 const q=$('search').value.trim().toLowerCase()
 rows=(mode===2?stars||[]:DATA.rows).filter(r=>{
  const cats=r.cats||[r.g]
  return [cats.some(c=>chips.includes(c)),true,true,cats.includes('AI'),cats.includes('科研'),true][mode]&&
   (tab==='全部'||cats.includes(tab))&&(sub==='全部'||r.tags?.includes(sub))&&
   [r.n,r.l,r.d,...cats,...(r.tags||[])].join(' ').toLowerCase().includes(q)
 })
 const prior=rows.length
 const info={new:'按 UTC 创建日期筛选 · '+ago(1)+' · 仅含本站样本',rising:'近 90 天创建，20–999 Star，未归档。按平均每日获得的 Star 排序。',idle:'至少 365 天无代码推送，不代表项目已停止维护。',release:'按最近收录的 Release 日期排序，含预发布。',s:'按当前收录项目的累计 Star 排序。',p:'按 GitHub 最后推送日期排序。'}
 const daily=r=>r.s/Math.max(1,(Date.parse(DATA.date)-Date.parse(r.created))/day+1)
 const score=r=>inc?growth(r,key)[pct?'rate':'gain']:key==='rising'?daily(r):key==='release'?Date.parse(r.v[1]):key==='p'?Date.parse(r.p):r.s
 rows=rows.filter(r=>inc?growth(r,key)?.[pct?'rate':'gain']!=null:key==='new'?r.created===ago(1):key==='rising'?r.created>ago(90)&&r.s>=20&&r.s<1000&&!r.archived:key==='idle'?idle(r):key==='release'?r.v:true)
 rows.sort((a,b)=>score(b)-score(a)||b.s-a.s||a.n.localeCompare(b.n))
 $('total').textContent=rows.length+' 个项目'
 const first=DATA.rows.flatMap(r=>Object.keys(r.h)).sort()[0]
 const ready=new Date(Date.parse(first)+(inc?Number(key):0)*day).toISOString().slice(0,10)
 $('note').textContent=mode===2&&!stars?error||'正在连接 GitHub…':inc?
  ago(key)+' 至 '+DATA.date+' UTC · 缺少快照'+(pct?'或基数为零':'')+'的 '+(prior-rows.length)+' 项未排名。'+(ready>DATA.date?'最早可于 '+ready+' 生成。':''):info[key]
 const signed=x=>(x>0?'+':'')+x.toLocaleString()
 $('list').innerHTML=rows.map((r,i)=>{
  const g=inc&&growth(r,key)
  const value=inc?signed(g.gain)+' ★':key==='release'?esc(r.v[0].slice(0,16)):key==='rising'?daily(r).toFixed(1)+' ★/天':'★ '+r.s.toLocaleString()
  const caption=inc?g.rate===null?'基数为零':(g.rate>0?'+':'')+g.rate.toFixed(2)+'%':key==='release'?r.v[1]:['new','rising'].includes(key)?'创建 '+r.created:r.p
  return '<div class="row"><span class="rank">'+String(i+1).padStart(2,'0')+'</span><div class="info"><button onclick="show('+i+')">'+esc(r.n)+'</button><em>'+esc(tab==='全部'?r.g:tab)+'</em>'+(idle(r)?'<em class="warn">一年未推送</em>':'')+(r.archived?'<em class="warn">已归档</em>':'')+'<div>'+esc(r.d||'暂无简介')+'</div></div><time>'+esc(r.l)+'</time><div class="metric">'+value+'<time>'+caption+'</time></div></div>'
 }).join('')||'<div class="row">'+(inc&&prior?'暂无可对比的快照':mode===2&&!stars?'等待公开收藏数据':'没有匹配的项目')+'</div>'
}
function show(i,r=rows[i]){
 const points=Object.entries(r.h||{}).sort(),values=points.map(p=>p[1]),min=Math.min(...values),max=Math.max(...values)
 const url='https://github.com/'+encodeURI(r.n)
 $('detail').querySelector('article').innerHTML='<h2>'+esc(r.n)+'</h2>'+esc([...(r.cats||[r.g]),...(r.tags||[])].join(' · '))+'<p>'+esc(r.d)+'</p>★ '+r.s.toLocaleString()+' · '+esc(r.l)+' · 推送于 '+r.p+'<h3>Star 趋势</h3>'+(points.length>1?'<svg viewBox="0 0 400 100"><polyline fill="none" stroke="#087563" stroke-width="3" points="'+values.map((v,j)=>(5+j*390/(values.length-1))+','+(90-80*(v-min)/(max-min||1))).join(' ')+'"/></svg>'+points[0].join(' · ')+' → '+points.at(-1).join(' · '):'至少需要两天快照才能绘制趋势。')+'<p><a target="_blank" rel="noopener" href="'+url+'">打开 GitHub ↗</a>　<a target="_blank" rel="noopener" href="'+url+'/releases">版本记录 ↗</a></p>'+(r.v?'最近收录 '+esc(r.v.join(' · ')):'')
 $('detail').showModal()
}
$('pct').onchange=render
for(const key of ['s','new','1','7','30','rising','release','idle','p'])$('sort').add(new Option(boards[key],key))
$('search').oninput=$('sort').onchange=render
$('closeBtn').onclick=()=>$('detail').close()
document.onkeydown=e=>{if(e.key==='/'&&document.activeElement!==$('search')){e.preventDefault();$('search').focus()}}
render()
