"""Run only on reviewed repository contents. No learner input is executed."""
import json, sqlite3, tempfile, subprocess, sys
from pathlib import Path
from pandas import __version__ as pd_version
from numpy import __version__ as np_version
print("Pandas",pd_version,"NumPy",np_version,"SQLite",sqlite3.sqlite_version)
for slug,expected in [('pandas',['18','30']),('numpy',['[8, 12, 16]','20'])]:
    lesson=json.loads(next(Path("src/content").glob("*-"+slug+".json")).read_text())
    with tempfile.TemporaryDirectory() as folder:
        script=Path(folder)/"example.py"
        script.write_text(lesson['code'])
        actual=subprocess.check_output([sys.executable,str(script)],text=True).splitlines()
        assert actual==expected
        print("PASS",slug,actual)
sql=json.loads(next(Path("src/content").glob("*-sql.json")).read_text())["code"]
db=sqlite3.connect(":memory:")
db.execute("create table Employee(salary integer)")
for values,expected in [([40,70,70,55,40],55),([None,9,9],None),([9,8,8],8),([],None),([0,-1,None],-1)]:
    db.execute("delete from Employee")
    db.executemany("insert into Employee values (?)",[(n,) for n in values])
    assert db.execute(sql).fetchone()==(expected,)
    print("PASS SQL",values,expected)
