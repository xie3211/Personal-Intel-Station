const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pages=['芯片实验室','热门项目','我的收藏','AI 专区','科研工具','版本动态'], icons=['▣','↗','☆','✧','◎','◷'],chips=['CPU','NPU','AI for Chip','EDA']
const descriptions=['从处理器架构到 AI 辅助芯片设计，追踪开源硬件与工具链。','按累计关注或快照增量，在本站收录范围内排名。','实时读取 xie3211 在 GitHub 上公开的 Star。','探索智能体、模型推理与开发框架。','关注科学计算、文献管理与可复现实验。','按 GitHub Release 发布时间排列，含预发布版本。']
const hint={'CPU':'RISC-V 处理器、指令集模拟与微架构','NPU':'神经网络加速器、FPGA 推理与编译工具','AI for Chip':'用大模型生成与验证 RTL，用机器学习优化芯片布局。','EDA':'逻辑综合、仿真验证、布局布线与开源设计流程'}
let mode=0,tab='全部',stars,error='',rows=[]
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
 mode=i;tab='全部';$('search').value='';$('sort').value='s'
 if(i===2&&!stars)sync();else render()
}
function delta(r){
 const key=new Date(Date.parse(DATA.date)-Number($('sort').value)*86400000).toISOString().slice(0,10)
 return r.h?.[key]!=null&&r.h[DATA.date]!=null?r.h[DATA.date]-r.h[key]:null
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
 if(mode!==0)return
 $('guide').append(name+'　')
 for(let i=0;i<items.length;i+=2){
 const r=DATA.rows.find(r=>r.n.split('/')[1].toLowerCase()===items[i].toLowerCase())
 if(!r)continue
 const btn=document.createElement('button')
 btn.textContent=items[i];btn.onclick=()=>show(null,r)
 $('guide').append(btn,' '+items[i+1]+'　')
 }
}
function render(){
 guide()
 $('nav').innerHTML=pages.map((p,i)=>'<button class="'+(mode===i?'active':'')+'" onclick="switchPage('+i+')">'+icons[i]+'　'+p+'</button>').join('')
 $('crumb').textContent='雷达 / '+pages[mode]
 $('title').textContent=pages[mode]
 $('kicker').textContent=['SILICON LAB','DISCOVERY','GITHUB STARS','ARTIFICIAL INTELLIGENCE','RESEARCH','RELEASES'][mode]
 $('intro').textContent=hint[tab]||descriptions[mode]
 const opts=mode===0?chips:mode===1||mode===5?[...chips,'AI','科研']:[]
 $('tabs').innerHTML=opts.length?['全部',...opts].map(t=>'<button class="'+(t===tab?'active':'')+'">'+t+'</button>').join(''):mode===2?'<button onclick="sync()">刷新收藏</button>':''
 const key=$('sort').value,inc=mode!==5&&!isNaN(key),q=$('search').value.trim().toLowerCase()
 $('sort').hidden=mode===5
 rows=(mode===2?stars||[]:DATA.rows).filter(r=>[chips.includes(r.g),true,true,r.g==='AI',r.g==='科研',!!r.v][mode]&&(tab==='全部'||r.g===tab)&&[r.n,r.l,r.d,r.g].join(' ').toLowerCase().includes(q))
 rows.sort((a,b)=>mode===5?b.v[1].localeCompare(a.v[1]):inc?(delta(b)??-Infinity)-(delta(a)??-Infinity):key==='p'?b.p.localeCompare(a.p):b.s-a.s)
 $('total').textContent=rows.length+' 个项目'
 $('note').textContent=mode===2&&!stars?error||'正在连接 GitHub…':inc?'按 UTC 日期对比快照，缺少任一天的数据时显示 —。':mode===2?'实时 Star 总数 · 趋势仅覆盖本站已跟踪的项目。':''
 $('list').innerHTML=rows.map((r,i)=>'<div class="row"><div class="info"><button onclick="show('+i+')">'+esc(r.n)+'</button><em>'+esc(r.g)+'</em><div>'+esc(r.d||'暂无简介')+'</div></div><time>'+esc(r.l)+'</time><div class="metric">'+(mode===5?esc(r.v[0].slice(0,16)):inc?delta(r)==null?'—':(delta(r)>0?'+':'')+delta(r):'★ '+r.s.toLocaleString())+'<time>'+(mode===5?r.v[1]:r.p)+'</time></div></div>').join('')||'<div class="row">'+(mode===2&&!stars?'可在 GitHub 查看公开收藏':'没有匹配的项目')+'</div>'
}
function show(i,r=rows[i]){
 const points=Object.entries(r.h||{}).sort(),values=points.map(p=>p[1]),min=Math.min(...values),max=Math.max(...values)
 const url='https://github.com/'+encodeURI(r.n)
 $('detail').querySelector('article').innerHTML='<h2>'+esc(r.n)+'</h2><p>'+esc(r.d)+'</p>★ '+r.s.toLocaleString()+' · '+esc(r.l)+' · 推送于 '+r.p+'<h3>Star 趋势</h3>'+(points.length>1?'<svg viewBox="0 0 400 100"><polyline fill="none" stroke="#087563" stroke-width="3" points="'+values.map((v,j)=>(5+j*390/(values.length-1))+','+(90-80*(v-min)/(max-min||1))).join(' ')+'"/></svg>'+points[0].join(' · ')+' → '+points.at(-1).join(' · '):'至少需要两天快照才能绘制趋势。')+'<p><a target="_blank" rel="noopener" href="'+url+'">打开 GitHub ↗</a>　<a target="_blank" rel="noopener" href="'+url+'/releases">版本记录 ↗</a></p>'+(r.v?'最近收录 '+esc(r.v.join(' · ')):'')
 $('detail').showModal()
}
$('tabs').onclick=e=>{if(mode!==2&&e.target.tagName==='BUTTON'){tab=e.target.textContent;render()}}
$('search').oninput=$('sort').onchange=render
$('closeBtn').onclick=()=>$('detail').close()
document.onkeydown=e=>{if(e.key==='/'&&document.activeElement!==$('search')){e.preventDefault();$('search').focus()}}
render()
