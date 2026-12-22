import json, os, urllib.request, urllib.parse, datetime as dt, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

groups={
'CPU': ['OpenXiangShan/XiangShan','lowRISC/ibex','openhwgroup/cva6','chipsalliance/rocket-chip','SpinalHDL/VexRiscv'],
'NPU':['ucb-bar/gemmini','Xilinx/finn','nvdla/hw','apache/tvm','fastmachinelearning/hls4ml' ],
'AI for Chip':['shailja-thakur/AutoChip','NVlabs/AutoDMP','limbo018/DREAMPlace','google-research/circuit_training','NVlabs/verilog-eval'],
'EDA':['The-OpenROAD-Project/OpenROAD','YosysHQ/yosys','verilator/verilator','cocotb/cocotb','chipfoundry/openlane2'],
'AI':['huggingface/transformers','karpathy/nn-zero-to-hero','ggml-org/llama.cpp','modelcontextprotocol/servers','langchain-ai/langgraph'],
'科研':['zotero/zotero','jupyterlab/jupyterlab','Meredith2328/fudan-mlsys-cn','scipy/scipy','pytorch/pytorch']}
queries={'CPU':'topic:riscv cpu','NPU':'NPU accelerator','AI for Chip':'LLM Verilog','EDA':'topic:eda verilog','AI':'topic:ai-agents','科研':'topic:scientific-computing'}
# Each topic has a curated starting set and a discovery rule.
import re
topics={
'CPU': {
'RISC-V': ('lowRISC/ibex OpenXiangShan/XiangShan',r'risc[- ]?v'),
'乱序执行': ('riscv-boom/riscv-boom OpenXiangShan/XiangShan',r'out.of.order|\booo\b'),
'Cache': ('openhwgroup/cv-hpdcache ChampSim/ChampSim',r'cache'),
'分支预测': ('ChampSim/ChampSim OpenXiangShan/XiangShan',r'branch predict')},
'NPU': {
'脉动阵列': ('ucb-bar/gemmini',r'systolic'),
'AI 加速器': ('nvdla/hw Xilinx/finn ucb-bar/gemmini',r'accelerat|npu'),
'LLM 加速器': ('mit-han-lab/llm-awq microsoft/BitNet',r'llm|transformer|large language'),
'AI 编译器': ('apache/tvm llvm/torch-mlir',r'compil|mlir')},
'AI for Chip': {
'LLM for Verilog': ('shailja-thakur/AutoChip NVlabs/verilog-eval',r'verilog|rtl'),
'AI 验证': ('NVlabs/verilog-eval shailja-thakur/AutoChip',r'verif|testbench|eval'),
'AI for EDA': ('NVlabs/AutoDMP google-research/circuit_training',r'eda|design automation'),
'AI 物理设计': ('limbo018/DREAMPlace NVlabs/AutoDMP',r'placement|routing'),
'芯片设计 Agent': ('',r'agent|copilot')},
'SoC': {
'AXI / AMBA': ('pulp-platform/axi alexforencich/verilog-axi',r'axi|amba'),
'NoC': ('pulp-platform/FlooNoC booksim/booksim2',r'noc|network.on.chip'),
'DMA': ('pulp-platform/iDMA alexforencich/verilog-pcie',r'dma'),
'内存控制器': ('enjoy-digital/litedram CMU-SAFARI/ramulator2',r'memory|dram')}}
groups.update({'SoC':['ucb-bar/chipyard','ucb-bar/testchipip','pulp-platform/cheshire'],'FPGA':['YosysHQ/nextpnr','enjoy-digital/litex','f4pga/f4pga'],
'GPU':['vortexgpgpu/vortex','gpgpu-sim/gpgpu-sim_distribution','VerticalResearchGroup/miaow'],
'Chiplet':['ABKGroup/ChipletPart','Yinxiao-Feng/chiplet-network-sim'],
'硬件验证':['chipsalliance/riscv-dv','accellera-official/uvm-core','YosysHQ/sby'],
'体系结构模拟器':['gem5/gem5','ChampSim/ChampSim','CMU-SAFARI/ramulator2']})
queries.update({'SoC':'topic:soc verilog','FPGA':'topic:fpga','GPU':'GPU simulator','Chiplet':'chiplet','硬件验证':'topic:uvm','体系结构模拟器':'computer architecture simulator'})
for group,subs in topics.items():
    for names,_ in subs.values():
        groups[group].extend(names.split())
def classify(n,g,d):
    cats=[k for k,v in groups.items() if n.lower() in [x.lower() for x in v]]
    if g not in cats: cats.append(g)
    tags=[label for k in cats for label,(names,pattern) in topics.get(k,{}).items()
          if n.lower() in names.lower().split() or re.search(pattern,n+' '+d,re.I)]
    return cats,tags
def get(path):
    headers={'User-Agent':'Personal-Intel-Station'}
    if os.getenv('GH_TOKEN'): headers['Authorization']='Bearer '+os.environ['GH_TOKEN']
    with urllib.request.urlopen(urllib.request.Request('https://api.github.com/'+path,headers=headers),timeout=18) as f:
        return json.load(f)
def safe(path):
    try:return get(path)
    except Exception as e: print(path,str(e),flush=True)
def build():
    today=dt.datetime.now(dt.timezone.utc).date()
    path=Path('docs/data.js')
    old=json.loads(path.read_text().split('=',1)[1]) if path.exists() else {'rows':[]}
    prev={r['n'].lower():r for r in old['rows']}
    pool={}
    for g,ns in groups.items():
        for n in ns: pool.setdefault(n,g)
    found={}
    for g,q in list(queries.items())+[('AI for Chip','agent RTL Verilog'),('NPU','FPGA LLM accelerator'),('综合','created:'+str(today-dt.timedelta(days=1))+' stars:>0'),('综合','created:>'+str(today-dt.timedelta(days=90))+' stars:20..999')]:
        if not os.getenv('GH_TOKEN'): time.sleep(6)
        data=safe('search/repositories?'+urllib.parse.urlencode(dict(q=q+' archived:false pushed:>'+str(today-dt.timedelta(days=120)),sort='stars',per_page=15 if g in ('CPU','NPU','AI for Chip','EDA','科研','AI') and not q.startswith(('agent','FPGA')) else 5)))
        for item in (data or {}).get('items',[]):
            n=item['full_name']
            if n.lower().endswith('/.github') or item.get('size',0)==0: continue
            pool.setdefault(n,g)
            found[n]=item
        time.sleep(1)
    for r in old['rows']:
        if r['n'].lower().endswith('/.github'): continue
        if r.get('featured') or r['n'] in pool or (today-dt.date.fromisoformat(r['seen'])).days<31: pool.setdefault(r['n'],r['g'])
    # Bound the daily request count, preserving curated and current search results.
    pool=dict(list(pool.items())[:420])
    def load(pair):
        n,g=pair
        before=prev.get(n.lower(),{})
        d=found.get(n) or safe('repos/'+n)
        if not d:return before or None
        hist={k:v for k,v in before.get('h',{}).items() if (today-dt.date.fromisoformat(k)).days<=90}
        hist[str(today)]=d['stargazers_count']
        rel=safe('repos/'+n+'/releases?per_page=1')
        release=next((x for x in rel or [] if x.get('published_at')),None)
        cats,tags=classify(n,g,d.get('description') or '')
        return dict(cats=cats,tags=tags,created=d['created_at'][:10],archived=d['archived'],n=d['full_name'],g=g,s=d['stargazers_count'],l=d['language'] or '—',d=d['description'] or '',p=d['pushed_at'][:10],h=hist,featured=n in groups.get(g,[]),seen=str(today) if n in found else before.get('seen',str(today)),v=[release['tag_name'],release['published_at'][:10]] if release else before.get('v'))
    with ThreadPoolExecutor(4) as ex: rows={r['n']:r for r in ex.map(load,pool.items()) if r}
    if len(rows)<12 or sum(str(today) in r['h'] for r in rows.values())<len(rows)*.75: raise SystemExit('Insufficient data')
    path.write_text('window.DATA='+json.dumps(dict(date=str(today),topics={k:list(v) for k,v in topics.items()},rows=list(rows.values())),ensure_ascii=False,indent=1))
    print(len(rows))
if __name__=='__main__':build()
