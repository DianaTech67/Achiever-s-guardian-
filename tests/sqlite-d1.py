"""Test-only D1 adapter. Executes the real migration and SQL against SQLite.

stdin/stdout JSON lines are private parent-process IPC, not an HTTP service.
No provider credentials, production databases or network access are used.
"""
import json
import sqlite3
import sys
from pathlib import Path

db = sqlite3.connect(":memory:", isolation_level=None)
db.row_factory = sqlite3.Row
for migration in sorted(Path(sys.argv[1]).parent.glob("*.sql")):
    db.executescript(migration.read_text(encoding="utf-8").replace("--> statement-breakpoint", ""))

def execute(item):
    before = db.total_changes
    cursor = db.execute(item["sql"], item.get("params", []))
    rows = [dict(row) for row in cursor.fetchall()] if cursor.description else []
    kind = item.get("kind", "run")
    if kind == "first":
        return rows[0] if rows else None
    return {"results": rows, "success": True, "meta": {"changes": db.total_changes - before, "last_row_id": cursor.lastrowid, "changed_db": db.total_changes != before}}

for line in sys.stdin:
    request = None
    try:
        request = json.loads(line)
        if "batch" in request:
            db.execute("BEGIN IMMEDIATE")
            try:
                result = [execute(item) for item in request["batch"]]
                db.execute("COMMIT")
            except Exception:
                db.execute("ROLLBACK")
                raise
        else:
            result = execute(request)
        response = {"id": request["id"], "result": result}
    except Exception as error:
        response = {"id": request.get("id") if isinstance(request, dict) else None, "error": str(error)}
    print(json.dumps(response, ensure_ascii=True), flush=True)

db.close()
