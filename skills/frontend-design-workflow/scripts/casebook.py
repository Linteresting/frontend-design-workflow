"""Read built-in and explicitly named project lessons. No directory scan or writes."""
import argparse
import json
from pathlib import Path
import re

FIELDS = ('id', 'symptom', 'intervention', 'control')
HINTS = {
    'C01': '表格 遮挡 操作列 裁切 横向滚动 中间宽度 响应式 操作可见性 侧栏 clipping table',
    'C02': '筛选 范围 数量 穿透 统计 drill-down filter count',
    'C03': '返回 焦点 加载更多 恢复 滚动 列表返回 快捷入口 恢复上下文 backup scroll restore resume',
    'C04': '手机 密度 长名称 移动端 截断 中文 mobile density',
    'C05': '图表 缺测 单位 零值 单位缺失 charts zero',
    'C06': '表单 草稿 重试 冲突 保存 draft form conflict',
    'C07': '色彩 对比 状态 深色 灰度 contrast grayscale',
    'C08': '跳动 批量 选择 位移 layout shift batch',
    'C09': '按钮 无响应 点击 事件 重复 绑定 duplicate id',
    'C10': '主从列表 双栏 预览 打开 跳转 selection preview inspector',
    'C11': '对齐 卡片 网格 分割线 首屏下方 grid alignment card',
    'C12': '筛选 清空 换行 日期 占位 toolbar orphan date placeholder',
    'C13': '并列按钮 样式 操作 链接 同级 peer actions styling',
    'C14': '分页 每页 距离 间距 分离 pagination gap',
    'C15': '弹窗 窄列 断行 一字一行 编号 dialog fragmentation',
    'C16': '新建 串单 残留 备注 旧值 隐藏 carryover stale defaults',
    'C17': '首次 冷启动 延迟 跳转 关联记录 定时器 cold timing',
    'C18': '信息冗余 重复说明 视觉层级 首屏 hierarchy redundancy',
    'C19': '连续核对 操作次数 效率 上一条 下一条 journey effort',
    'C20': '可办理 资格 状态计数 条件一致 eligibility readiness',
    'C21': '并发冲突 并发覆盖 双窗口 三方合并 版本 回写 concurrent overwrite merge',
    'C22': '表单状态隔离 取消 串备注 跨操作 取消残留 隐藏字段 cancel isolation',
    'C23': '导出 筛选未生效 批量 范围不符 export filter pending',
    'C24': '抽屉 误关 关闭确认 丢失修改 未保存 escape discard drawer',
    'C25': '子项命中 交期 筛选摘要 匹配依据 child match summary',
    'C26': '弱网 加载失败 懒加载 重试 旧操作 脚本中断 lazy module failure',
    'C27': '分页失焦 焦点丢失 翻页 禁用 关闭失效 keyboard escape focus disabled',
}


def bundled():
    guide = Path(__file__).resolve().parents[1] / 'references' / 'cases.md'
    rows = []
    for line in guide.read_text(encoding='utf8').splitlines():
        if re.match(r'^\| C\d+ \|', line):
            fields = [cell.strip() for cell in line.strip('|').split('|')]
            if len(fields) != len(FIELDS) or not all(fields):
                raise ValueError('Malformed casebook')
            rows.append(dict(zip(FIELDS, fields)))
    if len(rows) != len(HINTS) or {r['id'] for r in rows} != set(HINTS):
        raise ValueError('Case IDs and terms differ')
    return rows


def project(path):
    if not path.is_file() or path.stat().st_size > 2 * 1024 * 1024:
        raise ValueError('Supply one local JSONL file up to 2 MiB')
    seen = set()
    for n, line in enumerate(path.read_text(encoding='utf8').splitlines(), start=1):
        if not line.strip():
            continue
        case = json.loads(line)
        if not isinstance(case, dict) or any(not isinstance(case.get(key), str)
                or not case[key].strip() for key in (*FIELDS, 'evidence')):
            raise ValueError(f'Missing project case field on line {n}')
        key = case['id']
        if not re.fullmatch('P-[A-Za-z0-9_-]+', key) or key in seen:
            raise ValueError(f'Invalid or duplicate local ID on line {n}')
        seen.add(key)
        yield {k: case[k] for k in (*FIELDS, 'evidence')}


def search(rows, query):
    terms = set(query.casefold().split())
    ranked = []
    for row in rows:
        body = ' '.join([*row.values(), HINTS.get(row['id'], '')]).casefold()
        score = sum(term in body for term in terms)
        if not terms or score:
            ranked.append((score, row))
    return [r for _, r in sorted(ranked, key=lambda pair: -pair[0])]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('query', nargs='*')
    parser.add_argument('--project', type=Path, help='An explicitly selected private case file')
    args = parser.parse_args()
    try:
        records = bundled()
        if args.project:
            records.extend(project(args.project))
        print(json.dumps(search(records, ' '.join(args.query)), ensure_ascii=False, indent=2))
    except (OSError, ValueError, RecursionError) as exc:
        parser.error(str(exc))
