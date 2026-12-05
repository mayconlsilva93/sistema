#!/usr/bin/env python3
"""DROM · (Action drive.yml) planilha "TABELA CACHÊS SISTEMA" -> tables/params.json, pelo app da Web do Apps Script (tools/drive/drive.gs, ?tab=1)."""
import os,sys,json,subprocess,urllib.request,urllib.parse
URL,KEY=os.environ.get('DRIVE_URL','').strip(),os.environ.get('DRIVE_KEY','').strip()
if not URL or not KEY:print('DRIVE_URL/DRIVE_KEY ainda não configurados');sys.exit(0)
u=URL+('&' if '?' in URL else '?')+urllib.parse.urlencode({'key':KEY,'tab':1})
r=json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (DROM GitHub Action)'}),timeout=300).read())
if r.get('err') or 'tabs' not in r:print('Apps Script ainda sem ?tab=1 (reimplantar drive.gs):',r.get('err','sem tabs'));sys.exit(0)
open('/tmp/tabela_raw.json','w').write(json.dumps(r,ensure_ascii=False))
H=os.path.dirname(os.path.abspath(__file__));sys.exit(subprocess.run([sys.executable,H+'/build.py','/tmp/tabela_raw.json']).returncode)
