import unittest, tempfile
from pathlib import Path
import server as s

class Flow(unittest.TestCase):
 def setUp(self):
    self.tmp=tempfile.TemporaryDirectory()
    self.addCleanup(self.tmp.cleanup)
    s.DB=str(Path(self.tmp.name)/"test.sqlite")
    s.init()
 def call(self,path,token,body):
    with s.connect() as db:return s.api(db,"/api/"+path,token,body)
 def invite(self,user,role):
    with s.connect() as db:return s.issue(db,user,role)
 def join(self,raw):
    return self.call("join","",{"invite":raw})["session"]
 def test_flow(self):
    invite=self.invite("w","warehouse")
    w=self.join(invite)
    with self.assertRaises(s.Denied):self.join(invite)
    m=self.join(self.invite("m","maintenance"))
    other=self.join(self.invite("w2","warehouse"))
    data=dict(id="demo",op="1",action="create",item="sample",device="A",qty=1)
    self.call("apply",w,data)
    self.call("apply",w,data)
    self.assertEqual(len(self.call("list",m,{})["rows"]),1)
    self.assertFalse(self.call("list",other,{})["rows"])
    doc=dict(id="demo",op="2",action="document",doc="test",version=1)
    with self.assertRaises(s.Denied):self.call("apply",w,doc)
    self.call("apply",m,doc)
    voucher=dict(id="demo",op="3",action="voucher",version=2)
    with self.assertRaises(s.Denied):self.call("apply",other,voucher)
    self.call("apply",w,voucher)
    with s.connect() as db:s.revoke(db,"w")
    with self.assertRaises(s.Denied):self.call("apply",w,dict(data,id="offline",op="4"))
    self.assertEqual(self.call("list",m,{})["rows"][0]["state"],"issued")
 def test_expired_invite(self):
    invite=self.invite("w","warehouse")
    with s.connect() as db:db.execute("UPDATE keys SET expires=0")
    with self.assertRaises(s.Denied):self.join(invite)

if __name__=="__main__":unittest.main()
