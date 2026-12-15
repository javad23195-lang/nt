"""Exercise the actual HTTP handler and CLI against a disposable SQLite database."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, build_opener, ProxyHandler

import server


class WarehouseHTTP(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        previous = server.DB
        self.addCleanup(setattr, server, "DB", previous)
        server.DB = str(Path(temp.name) / "pilot.sqlite")
        server.init()
        http = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        self.addCleanup(http.server_close)
        thread = threading.Thread(target=http.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(thread.join)
        self.addCleanup(http.shutdown)
        self.url = "http://127.0.0.1:%d/api/" % http.server_port
        self.client = build_opener(ProxyHandler({}))

    def admin(self, *args):
        return subprocess.check_output(
            [sys.executable, server.__file__, *args],
            env={**os.environ, "NT_PILOT_DB": server.DB}, text=True,
        ).strip()

    def post(self, path, body, session=None, status=200):
        headers = {"Content-Type": "application/json"}
        if session:
            headers["Authorization"] = "Bearer " + session
        req = Request(self.url + path, json.dumps(body).encode(), headers)
        try:
            response = self.client.open(req, timeout=5)
        except HTTPError as exc:
            response = exc
        with response:
            self.assertEqual(response.status, status)
            return json.load(response)

    def test_shift_with_pending_offline_operation(self):
        def login(user, role):
            invite = self.admin("invite", user, role)
            return self.post("join", {"invite": invite})["session"]

        warehouse = login("demo-warehouse", "warehouse")
        maintenance = login("demo-maintenance", "maintenance")

        def consume(n):
            return dict(action="create", op="create-" + n, id=n,
                        item="sample", device="sample-device", qty=1)

        first, second = consume("first"), consume("second")
        self.post("apply", first, warehouse)
        self.post("apply", first, warehouse)
        self.post("apply", second, warehouse)
        mark = dict(action="document", op="document-first", id="first",
                    version=1, doc="sample-document")
        self.post("apply", mark, maintenance)
        voucher = dict(action="voucher", op="issue-first", id="first", version=2)
        self.post("apply", voucher, warehouse)
        self.post("apply", voucher, warehouse)

        # Serialize while authorized; transmit these same bytes' contents after revocation.
        queued = json.dumps(consume("offline"))
        self.admin("revoke", "demo-warehouse")
        self.post("apply", json.loads(queued), warehouse, status=401)
        self.post("apply", voucher, warehouse, status=401)
        self.post("apply", dict(mark, id="second", op="document-second"), maintenance)
        rows = self.post("list", {}, maintenance)["rows"]
        self.assertEqual(len(rows), 2)
        self.assertEqual({r["id"]: (r["state"], r["version"]) for r in rows},
                         {"first": ("issued", 3), "second": ("documented", 2)})


if __name__ == "__main__":
    unittest.main()
