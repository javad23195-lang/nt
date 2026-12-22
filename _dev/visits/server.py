"""Loopback-only fake transport. Run python server.py next to preview.html."""
from http.server import BaseHTTPRequestHandler,HTTPServer
import sqlite3,json,secrets,sys
from pathlib import Path
from http.cookies import SimpleCookie
from uuid import UUID
db=sqlite3.connect('synthetic.sqlite')
db.execute("CREATE TABLE IF NOT EXISTS log (op TEXT PRIMARY KEY,id TEXT,rev INTEGER,body TEXT, UNIQUE(id,rev))")
roles={secrets.token_urlsafe(24):r for r in ('editor','reader')}
def latest():
 return {key:(n,json.loads(body)) for key,n,body in db.execute('select id,rev,body from log order by rowid')}
def append(item):
 op=str(UUID(item['op']))
 row=item['row']
 key=str(UUID(row['id']))
 assert key==row['id']
 version=item['base']
 body=json.dumps(row,sort_keys=True)
 prior=db.execute('select body,rev from log where op=?',(op,)).fetchone()
 if prior:return prior==(body,version+1)
 rev,old=latest().get(key,(0,None))
 if rev!=version:return False
 assert set(row)<=set('id when i v p events retry'.split())
 assert type(row['i']) is int and 0<=row['i']<5
 assert all(isinstance(row[k],str) and row[k] for k in ('v','p','when'))
 events=row['events']
 assert type(events)==list and all(type(e)==dict and all(isinstance(x,str) for x in e.values()) for e in events)
 fields=('when','i','p','v')
 if old:
  if any(row[k]!=old[k] for k in fields):return False
  before=old['events']
  if before and before[-1]['status']=='تأیید':return False
  if events[:len(before)]!=before or len(events)>len(before)+1:return False
 elif events or any(all(r[k]==row[k] for k in fields) for _,r in latest().values()):return False
 if events:
  assert events[-1]['status'] in ['تأیید','نقص','عدم همکاری','عدم حضور','خارج از سرویس']
  assert len({str(UUID(e['id'])) for e in events})==len(events)
 with db:db.execute('insert into log values(?,?,?,?)',(op,key,rev+1,body))
 return True
class Lab(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def reply(self,status,data=None):
  raw=data if isinstance(data,bytes) else json.dumps(data).encode()
  self.send_response(status)
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Type','text/html;charset=utf-8' if isinstance(data,bytes) else 'application/json')
  self.send_header('Referrer-Policy','no-referrer')
  self.send_header('Content-Length',str(len(raw)))
  self.end_headers();self.wfile.write(raw)
 def handle_lab(self):
  if self.headers.get('Host')!=host:return self.reply(403)
  if self.command=='GET' and self.path[1:] in roles:
   self.send_response(303);self.send_header('Location','/')
   self.send_header('Set-Cookie','visitlab='+self.path[1:]+'; HttpOnly; SameSite=Strict; Path=/')
   self.send_header('Cache-Control','no-store');self.end_headers();return
  cookie=SimpleCookie(self.headers.get('Cookie','')).get('visitlab')
  role=roles.get(cookie.value if cookie else '')
  if not role:return self.reply(403)
  if self.path=='/' and self.command=='GET':return self.reply(200,Path('preview.html').read_bytes())
  if self.path!='/lab':return self.reply(404)
  if self.command=='POST':
   if role!='editor' or self.headers.get('Origin')!='http://'+host:return self.reply(403)
   try:
    size=int(self.headers['Content-Length'])
    if not 0<size<100000:return self.reply(400)
    if not append(json.loads(self.rfile.read(size))):return self.reply(409)
   except (AssertionError,ValueError,TypeError,KeyError,AttributeError):return self.reply(400)
  self.reply(200,dict(role=role,data=latest(),instance=instance))
 do_GET=do_POST=handle_lab
if __name__=='__main__':
 if not __debug__:sys.exit('Use standard Python mode')
 from uuid import uuid4
 db.execute("create table if not exists meta (id text)")
 if not db.execute("select id from meta").fetchone():
  with db:db.execute("insert into meta values(?)",(str(uuid4()),))
 instance=db.execute("select id from meta").fetchone()[0]
 http=HTTPServer(('127.0.0.1',18762),Lab)
 host='127.0.0.1:'+str(http.server_port)
 for token,r in roles.items():print(r,'http://'+host+'/'+token,flush=True)
 http.serve_forever()
