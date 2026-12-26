"""Small standard library tests of the published, human-readable knowledge base."""
from pathlib import Path
import sys
import tempfile
import unittest

skill = Path(__file__).resolve().parents[1] / 'skills/frontend-design-workflow'
sys.path.insert(0, str(skill / 'scripts'))
from casebook import bundled, project, search


class Cases(unittest.TestCase):
    def test_map(self):
        cases = bundled()
        self.assertEqual(len(cases), 27)
        for query, key in [('返回 焦点', 'C03'), ('scope filter', 'C02'),
                           ('操作列 裁切', 'C01'), ('重复 绑定', 'C09'),
                           ('双栏 预览','C10'), ('卡片 对齐','C11'),
                           ('换行 日期','C12'), ('并列按钮','C13'),
                           ('分页 间距', 'C14'), ('弹窗 一字一行', 'C15'),
                           ('新建 残留', 'C16'), ('首次 延迟', 'C17'),
                           ('信息冗余 层级', 'C18'), ('连续核对 效率', 'C19'),
                           ('可办理 资格', 'C20'), ('并发冲突 回写', 'C21'),
                           ('表单状态隔离 串备注', 'C22'), ('导出 筛选未生效', 'C23'),
                           ('抽屉 未保存', 'C24'), ('子项命中 交期', 'C25'),
                           ('弱网 懒加载', 'C26'), ('分页失焦 禁用', 'C27'),
                           ('响应式 操作可见性', 'C01'), ('列表返回 快捷入口', 'C03')]:
            self.assertEqual(search(cases, query)[0]['id'], key)
        self.assertEqual(search(cases, 'unknown-quux'), [])

    def test_local(self):
        sample = skill / 'assets/case.example.jsonl'
        rows = list(project(sample))
        self.assertEqual(search(rows, 'job-10')[0]['id'], 'P-01')
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / 'project.jsonl'
            for bad in ['{}',sample.read_text()*2,sample.read_text().replace('P-01','C03')]:
                f.write_text(bad)
                with self.assertRaises(ValueError):
                    list(project(f))


if __name__ == '__main__':
    unittest.main()
