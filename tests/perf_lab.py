"""Controlled local Chromium before/after: python tests/perf_lab.py /path/to/baseline [--executable ...]."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median
from threading import Thread
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = """() => {
  window.__lab={lcp:0,cls:0};
  new PerformanceObserver(l => {
    const latest=l.getEntries().at(-1);
    if(latest)window.__lab.lcp=latest.startTime;
  }).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(l => {
    for(const e of l.getEntries())if(!e.hadRecentInput)window.__lab.cls+=e.value;
  }).observe({type:'layout-shift',buffered:true});
}"""
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def serve(dir):
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=dir))
    Thread(target=server.serve_forever,daemon=True).start()
    return server,f"http://127.0.0.1:{server.server_port}/"

def run():
    pars=ArgumentParser()
    pars.add_argument("baseline",type=Path)
    pars.add_argument("--executable")
    args=pars.parse_args()
    before, url1=serve(args.baseline)
    after, url2=serve(ROOT)
    data={"condition":"Chromium, 390px, DPR 2, fourfold CPU slowdown, 1.6 Mbps down, 150ms latency, fresh context", "before":[], "after":[]}
    try:
        with sync_playwright() as p:
            options={"executable_path":args.executable} if args.executable else {}
            b=p.chromium.launch(args=["--no-sandbox","--no-proxy-server"],**options)
            for i in range(3):
                for key,url in (("before",url1),("after",url2)):
                    page=b.new_page(viewport={"width":390,"height":844}, device_scale_factor=2,
                                    is_mobile=True,has_touch=True,reduced_motion="reduce")
                    page.add_init_script(f"({HOOK})()")
                    cdp=page.context.new_cdp_session(page)
                    cdp.send("Network.enable")
                    cdp.send("Network.setCacheDisabled",{"cacheDisabled":True})
                    cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":200000,"uploadThroughput":93750})
                    cdp.send("Emulation.setCPUThrottlingRate",{"rate":4})
                    page.goto(url,wait_until="networkidle",timeout=30000)
                    page.wait_for_function("window.__lab.lcp>0")
                    data[key].append(page.evaluate("""() => {
                      const current=document.querySelector('.shiba-cover-image').currentSrc;
                      const image=performance.getEntriesByName(current)[0];
                      return {...window.__lab,image:image?.encodedBodySize??0,file:current.split('/').at(-1)}
                    }"""))
                    page.close()
            b.close()
        for key in ("before","after"):
            data[key+"_median"]={metric:median(x[metric] for x in data[key]) for metric in ("lcp","cls","image")}
        print(json.dumps(data,indent=2))
    finally:
        before.shutdown()
        after.shutdown()
if __name__=="__main__":
    run()
