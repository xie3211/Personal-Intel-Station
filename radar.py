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
    pool={n:g for g,ns in groups.items() for n in ns}
    found={}
    for g,q in queries.items():
        data=safe('search/repositories?'+urllib.parse.urlencode(dict(q=q+' archived:false pushed:>'+str(today-dt.timedelta(days=120)),sort='stars',per_page=15)))
        for item in (data or {}).get('items',[]):
            n=item['full_name']
            pool.setdefault(n,g)
            found[n]=item
        time.sleep(1)
    for r in old['rows']:
        if r.get('featured') or r['n'] in pool or (today-dt.date.fromisoformat(r['seen'])).days<31: pool.setdefault(r['n'],r['g'])
    def load(pair):
        n,g=pair
        before=prev.get(n.lower(),{})
        d=found.get(n) or safe('repos/'+n)
        if not d:return before or None
        hist={k:v for k,v in before.get('h',{}).items() if (today-dt.date.fromisoformat(k)).days<=90}
        hist[str(today)]=d['stargazers_count']
        rel=safe('repos/'+n+'/releases?per_page=1')
        release=next((x for x in rel or [] if x.get('published_at')),None)
        return dict(n=d['full_name'],g=g,s=d['stargazers_count'],l=d['language'] or '—',d=d['description'] or '',p=d['pushed_at'][:10],h=hist,featured=n in groups[g],seen=str(today) if n in found else before.get('seen',str(today)),v=[release['tag_name'],release['published_at'][:10]] if release else before.get('v'))
    with ThreadPoolExecutor(4) as ex: rows={r['n']:r for r in ex.map(load,pool.items()) if r}
    if len(rows)<12 or sum(str(today) in r['h'] for r in rows.values())<len(rows)*.75: raise SystemExit('Insufficient data')
    path.write_text('window.DATA='+json.dumps(dict(date=str(today),rows=list(rows.values())),ensure_ascii=False,indent=1))
    print(len(rows))
if __name__=='__main__':build()
