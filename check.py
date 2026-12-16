from pathlib import Path
import json
import subprocess
import sys

root = Path(__file__).resolve().parent
spec = json.loads((root / "check.json").read_text(encoding="utf-8"))
command = [sys.executable if item == "{python}" else item for item in spec["command"]]
result = subprocess.run([*command, "sample.json"], cwd=root, check=True, capture_output=True, text=True)
report = json.loads(result.stdout)
assert all(report[key] == value for key, value in spec["expected"].items()), report
invalid = subprocess.run([*command, "check.json"], cwd=root, capture_output=True, text=True)
assert invalid.returncode == 2 and invalid.stderr, "Malformed input was accepted"
print("Sample and invalid input checks passed.")


def check_stitchTotals():
    import json
    from pathlib import Path
    import subprocess

    from tempfile import TemporaryDirectory

    folder = Path(__file__).resolve().parent
    data = json.loads((folder / "sample.json").read_text(encoding="utf-8"))
    data["sizes"] = [{"label":"test","width_cm":10,"height_cm":10}]
    with TemporaryDirectory() as temp:
        path = Path(temp) / "case.json"
        path.write_text(json.dumps(data), encoding="utf-8-sig")
        result = subprocess.run(["node", "app.mjs", str(path)], cwd=folder,
                                check=True, capture_output=True, timeout=30)
        report = json.loads(result.stdout)
        assert report["stitchTotals"] == [640], report


check_stitchTotals()
