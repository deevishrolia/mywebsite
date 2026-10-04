"""Verify local links and the agreement of browser models, SQL, CSV, and XLSX."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import argparse
import csv
import json
import math
import sqlite3
import subprocess
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--node', default='node')
args = parser.parse_args()


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs['id'])
        for attribute in ('href', 'src'):
            if attribute in attrs:
                self.links.append(attrs[attribute])


pages = {p.resolve(): Page(p) for p in [ROOT/'index.html', ROOT/'page1.html', *sorted((ROOT/'projects').glob('*.html'))]}
link_count = 0
for path, page in pages.items():
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = (path.parent/unquote(url.path)).resolve() if url.path else path
        assert target.is_file(), f"Missing local file: {path.name} -> {link}"
        if url.fragment and target in pages:
            assert unquote(url.fragment) in pages[target].ids, f"Missing anchor: {link}"
        link_count += 1
print(f'Passed: {link_count} local references across {len(pages)} HTML pages.')

code = """
import('./assets/js/models.mjs').then(m=>console.log(JSON.stringify({
  'reconciliation': {source:m.reconciliation,results:m.reconciliation.map(r=>m.reconcile(r))},
  'budget-reporting': {source:m.budgets,results:m.budgets.map(r=>m.budgetRow(r))},
  'kyc-consolidation': {source:m.customers,results:m.customers.map(r=>m.classifyCustomer(r))},
  'internal-controls': {source:m.controls,results:m.controls.map(r=>m.controlStatus(r))}
})))
"""
models = json.loads(subprocess.check_output([args.node, '--input-type=module', '-e', code], cwd=ROOT))
for name, model in models.items():
    download = ROOT/'assets/downloads'/name
    with download.with_suffix('.csv').open(newline='') as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == len(model['source'])
    for actual, expected in zip(rows, model['source']):
        for key, value in expected.items():
            assert actual[key] == ('' if value is None else str(value)), (name, key, actual, expected)
    connection = sqlite3.connect(':memory:')
    connection.row_factory = sqlite3.Row
    setup, query = download.with_suffix('.sql').read_text().split('-- Analysis\n')
    connection.executescript(setup)
    sql_rows = [dict(r) for r in connection.execute(query)]
    key = (lambda r: (r['branch'], r['category'])) if name == 'budget-reporting' else (lambda r: r['id'])
    expected_rows = sorted(model['results'], key=key)
    assert len(sql_rows) == len(expected_rows)
    for actual, expected in zip(sorted(sql_rows, key=key), expected_rows):
        assert actual.keys() == expected.keys(), (name, actual.keys(), expected.keys())
        for field, value in expected.items():
            if isinstance(value, (int, float)):
                assert math.isclose(actual[field], value, abs_tol=1e-9), (name, field, actual, expected)
            else:
                assert actual[field] == value, (name, field, actual, expected)
    connection.close()
    print(f'Passed: {name}, {len(rows)} records agree across JavaScript, CSV, and executed SQLite.')

ns = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
expected_cells = [
    {'B5': 16, 'E5': 5, 'H5': 2, 'B7': 260, 'E7': 230, 'H7': 5, 'D19': 0},
    {'B5': 879600, 'E5': 905200, 'H5': 25600, 'H7': 25600/879600},
    {'B5': 16, 'E5': 6, 'H5': 2, 'J7': 2},
    {'B5': 12, 'E5': 5, 'H5': 2, 'J7': 3},
]
with zipfile.ZipFile(ROOT/'assets/downloads/banking-analysis-pack.xlsx') as book:
    for i, expected in enumerate(expected_cells, 1):
        sheet = ET.fromstring(book.read(f'xl/worksheets/sheet{i}.xml'))
        cells = {c.attrib['r']: c for c in sheet.findall('.//s:c', ns)}
        for address, number in expected.items():
            assert math.isclose(float(cells[address].find('s:v', ns).text), number, abs_tol=1e-9), (i, address)
        assert sheet.findall('.//s:f', ns), f'Sheet {i} has no formulas'
        assert not sheet.findall('.//s:c[@t="e"]', ns), f'Sheet {i} has cached formula errors'
print('Passed: four exported Excel sheets retain formulas and expected calculated results.')
