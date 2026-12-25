#!/usr/bin/env python3
"""ミニゲーム集の「変わった点」に1回分を足す。

使い方（リポジトリのいちばん上で）:
  python3 games/tools/add-change.py "えんせきよけ：〇〇できるようになりました" "ビールよけ：〇〇"
1行が1項目。遊ぶ人に分かる短い日本語で、先頭にゲーム名と「：」を付ける。
"""
import datetime
import json
import pathlib
import sys

items = [a.strip() for a in sys.argv[1:] if a.strip()]
if not items:
    sys.exit(__doc__)

path = pathlib.Path(__file__).resolve().parent.parent / 'changes.js'
text = path.read_text(encoding='utf-8')
head, sep, body = text.partition('window.CHANGES = ')
if not sep or not body.rstrip().endswith(';'):
    sys.exit('changes.js の形が想定と違います（window.CHANGES = [...]; ）')
changes = json.loads(body.rstrip()[:-1])

now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
new_id = now.strftime('%Y%m%d%H%M')
if changes and changes[0]['id'] >= new_id:
    new_id = str(int(changes[0]['id']) + 1)
changes.insert(0, {'id': new_id, 'date': f'{now.month}/{now.day}', 'items': items})

path.write_text(head + sep + json.dumps(changes, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
print(f'changes.js に {new_id} を足しました:')
for i in items:
    print('  -', i)
