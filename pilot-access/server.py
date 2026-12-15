"""Warehouse pilot. Bind privately behind an HTTPS reverse proxy. Python 3.11+."""
import argparse
import hashlib
import json
import os
import secrets
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
DB = os.environ.get("NT_PILOT_DB", "warehouse-pilot.sqlite")
TTL = 8 * 3600

class Denied(Exception):
    def __init__(self, status):
        self.status = status

def check(ok, status=400):
    if not ok:
        raise Denied(status)

def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()

def string(value, limit=120):
    check(isinstance(value, str) and 0 < len(value.strip()) <= limit)
    return value.strip()

def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    return db

def init():
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, role TEXT NOT NULL, active INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS keys(hash TEXT PRIMARY KEY, user TEXT, kind TEXT, expires INTEGER);
        CREATE TABLE IF NOT EXISTS slips(id TEXT PRIMARY KEY, owner TEXT, device TEXT, item TEXT, qty INTEGER, doc TEXT, state TEXT, version INTEGER);
        CREATE TABLE IF NOT EXISTS receipts(user TEXT, op TEXT, body TEXT, PRIMARY KEY(user, op));
        """)

def revoke(db, user):
    db.execute("UPDATE users SET active=0 WHERE id=?", (user,))
    db.execute("DELETE FROM keys WHERE user=?", (user,))

def issue(db, user, role):
    check(role in ("warehouse","maintenance"))
    revoke(db,user)
    db.execute("INSERT OR REPLACE INTO users VALUES(?,?,1)", (user,role))
    return key(db,user,"invite",900)

def key(db,user,kind,ttl):
    raw = secrets.token_urlsafe(32)
    db.execute("INSERT INTO keys VALUES(?,?,?,?)",(digest(raw),user,kind,int(time.time())+ttl))
    return raw

def identity(db,raw,kind):
    who=db.execute("""SELECT u.id,u.role FROM users u JOIN keys k ON k.user=u.id
        WHERE k.hash=? AND k.kind=? AND k.expires>? AND u.active=1""",
        (digest(raw),kind,int(time.time()))).fetchone()
    check(who,401)
    return who

def api(db,path,raw,body):
    db.execute("BEGIN IMMEDIATE")
    if path == "/api/join":
        invite=string(body.get("invite"))
        who=identity(db,invite,"invite")
        db.execute("DELETE FROM keys WHERE hash=?",(digest(invite),))
        return {"session":key(db,who["id"],"session",TTL),"user":who["id"],"role":who["role"]}
    who=identity(db,raw,"session")
    user,role=who["id"],who["role"]
    if path == "/api/list":
        rows=db.execute("SELECT * FROM slips WHERE ?='maintenance' OR owner=? ORDER BY rowid DESC",(role,user))
        return {"rows":[dict(row) for row in rows]}
    check(path=="/api/apply",404)
    op=string(body.get("op"),80)
    payload=json.dumps(body,sort_keys=True,ensure_ascii=False)
    old=db.execute("SELECT body FROM receipts WHERE user=? AND op=?",(user,op)).fetchone()
    if old:
        check(old["body"]==payload,409)
        return {"ok":True}
    action=body.get("action")
    slip=string(body.get("id"),80)
    if action=="create":
        check(role=="warehouse",403)
        qty=body.get("qty")
        check(type(qty) is int and 0<qty<=1000000)
        check(not db.execute("SELECT 1 FROM slips WHERE id=?",(slip,)).fetchone(),409)
        db.execute("INSERT INTO slips VALUES(?,?,?,?,?,'','pending',1)",
                   (slip,user,string(body.get("device")),string(body.get("item")),qty))
    else:
        check(action in ("document","voucher"))
        check(role==("maintenance" if action=="document" else "warehouse"),403)
        row=db.execute("SELECT * FROM slips WHERE id=?",(slip,)).fetchone()
        check(row and (role=="maintenance" or row["owner"]==user),404)
        check(type(body.get("version")) is int and body["version"]==row["version"],409)
        check(row["state"]==("pending" if action=="document" else "documented"),409)
        doc=string(body.get("doc")) if action=="document" else row["doc"]
        db.execute("UPDATE slips SET doc=?,state=?,version=version+1 WHERE id=?",
                   (doc,"documented" if action=="document" else "issued",slip))
    db.execute("INSERT INTO receipts VALUES(?,?,?)",(user,op,payload))
    return {"ok":True}

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass
    def reply(self,status,data,mime):
        self.send_response(status)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        files={"/":("index.html","text/html; charset=utf-8"),"/app.js":("app.js","text/javascript; charset=utf-8")}
        entry=files.get(self.path)
        if not entry:
            return self.reply(404,b"","text/plain")
        self.reply(200,(ROOT/entry[0]).read_bytes(),entry[1])
    def do_POST(self):
        try:
            check(self.headers.get_content_type()=="application/json",415)
            size=int(self.headers.get("Content-Length",0))
            check(0<size<=8192,413)
            data=json.loads(self.rfile.read(size))
            check(isinstance(data,dict))
            token=self.headers.get("Authorization","").removeprefix("Bearer ")
            with connect() as db:
                result=api(db,self.path,token,data)
            status=200
        except Denied as e:
            status,result=e.status,{"error":e.status}
        except (ValueError,UnicodeError):
            status,result=400,{"error":400}
        except sqlite3.Error:
            status,result=503,{"error":503}
        self.reply(status,json.dumps(result).encode(),"application/json")

if __name__=="__main__":
    os.umask(0o077)
    p=argparse.ArgumentParser()
    p.add_argument("command",choices=["serve","invite","revoke"])
    p.add_argument("user",nargs="?")
    p.add_argument("role",choices=["warehouse","maintenance"],nargs="?")
    a=p.parse_args()
    init()
    if a.command=="serve":
        ThreadingHTTPServer(("127.0.0.1",8787),Handler).serve_forever()
    else:
        if not a.user or (a.command=="invite" and not a.role): p.error("user and role required for invite")
        with connect() as db:
            db.execute("BEGIN IMMEDIATE")
            if a.command=="invite": print(issue(db,a.user,a.role))
            else: revoke(db,a.user)
