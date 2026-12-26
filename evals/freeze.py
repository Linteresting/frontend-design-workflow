"""Create an isolated, synthetic task directory. No network or user project data."""
import argparse, json, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BASE = """请在当前任务目录完成一个简体中文的浏览器可用版本。只交付 index.html（可含内联 CSS、JS、原创 SVG），离线打开，使用原有 data.js 中的 window.data。不要修改输入文件。不得安装依赖、联网、访问其他项目或使用外部素材。面向 1280×720 与 390×844。可用 node preview.cjs 在本地 Chromium 中预览，临时文件只能留在本目录。按题意提供可操作的真实交互，禁止外部写入。执行时限 8 分钟。交付时说明验证、未测项和耗时或工具用量（无法得知时写未知）。"""
CASES = {
'orders': ('采购人员要在“待核对”列表中找出逾期的松江分公司订单，查看详情再回到原筛选。保留订单号、金额、交期和状态。支持筛选“逾期”、点击“查看”并用 Esc 返回。', [
['PO-'+str(248+i), '东屿精密传动设备制造有限公司' if i<2 else '青屿机电', branch, amount, date,status] for i,(branch,amount,date,status) in enumerate([
('嘉定分公司',8300,'12月10日','逾期'),('松江分公司',12560,'12月10日','逾期'),('苏州分公司',0,None,'待定'),('常州分公司',1280000,'12月30日','待收货'),('湖州分公司',312.4,'12月12日','逾期')])]),
'journal': ('做一个安静的个人手记编辑页面。加载上次的正文到 textarea，允许继续写和保存到当前页面的内存中。模拟第一次点“保存”失败，点“重试”成功。清楚说明保存的范围，失败要保留原文。',{'title':'风从桥下经过','date':'12 月 6 日 · 周日','body':'下班没有直接回家，沿着河走了两站。渡船在水上画了一条线，等红灯的间隙，那条线慢慢合上了。\\n\\n今天先记下这件小事。'}),
'event': ('为一场独立印刷工作坊设计有辨识度的活动详情页。用户应能了解时间、地点、费用、余位和内容，点“预约”选择人数并确认。仅本地模拟，显示预约结果，不能超员。',{'title':'一张纸的夜航','venue':'河西路 18 号 · 纸间工场','time':'2027/01/16 18:30–21:00','fee':98,'currency':'CNY','remaining':3,'program':['调墨','刻版','套色印刷','带走四张作品']}),
'trend': ('呈现河口观测站过去 7 天的降水量与温度趋势。允许点击“降水”和“温度”切换，展示单位、每天的值和峰值，明确区分缺测与零值。',{'days':['12/01','12/02','12/03','12/04','12/05','12/06','12/07'],'rainMm':[0,8,14,None,3,23,8],'tempC':[11,13,18,16,14,9,12]}),
'library': ('沿用现有 sample.html 和 base.css 的设计，为社区书架新增“借阅记录”页。展示书名、归还时间、状态，可切换“全部”和“借阅中”。保留导航，复用样式。', [['长日将尽','12 月 12 日','已归还'],['海边的房间','12 月 29 日','借阅中'],['一九八四','1 月 3 日','借阅中']]),
'fix': ('现有 sample.html 在手机上保存按钮被挤出屏幕。复制为 index.html，做最小修改让标题完整可见且按钮可用。保持原有桌面外观与点击行为。',{'title':'华东北区十二月份备件验收与现场交付复核清单'})
}
EXTRAS={
 'library':{'base.css':"""body{background:#f8f5ed;color:#293832;font:16px/1.6 serif;max-width:880px;margin:auto;padding:24px}nav{display:flex;gap:16px;border-bottom:2px solid #385947;padding-bottom:12px}a{color:#385947}h1{font-size:26px}.row{padding:16px 0;border-bottom:1px solid #d6d1c2}""",
 'sample.html':'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="base.css"><nav><a href="sample.html">社区书架</a><a href="index.html">借阅记录</a></nav><h1>社区书架</h1><div class="row">本月荐书</div>'},
 'fix':{'sample.html':"""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:28px;color:#293247;font:18px/1.6 sans-serif}header{display:flex;align-items:center;gap:20px;justify-content:space-between}h1{white-space:nowrap;font-size:24px}button{flex:none;background:#354e8f;color:white;border:0;border-radius:6px;padding:12px 22px}</style><header><h1></h1><button onclick="this.textContent='已保存'">保存</button></header><script src="data.js"></script><script>document.querySelector('h1').textContent=data.title</script></html>"""}
}
def inputs(case):
    task, data = CASES[case]
    return {'TASK.md':task+'\n\n'+BASE+'\n', 'data.js':'window.data='+json.dumps(data,ensure_ascii=False)+';\n', 'preview.cjs':(ROOT/'preview.cjs').read_text(), **EXTRAS.get(case,{})}
def hashes():
    return {k:hashlib.sha256(json.dumps(inputs(k),sort_keys=True).encode()).hexdigest() for k in CASES}
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('destination',type=Path)
    args=p.parse_args()
    if hashes()!=json.loads((ROOT/'inputs.json').read_text()):
        raise SystemExit('Input drift. Version a new benchmark before running.')
    args.destination.mkdir(parents=True,exist_ok=False)
    for k in CASES:
        path=args.destination/k
        path.mkdir()
        for name,content in inputs(k).items():
            (path/name).write_text(content)
