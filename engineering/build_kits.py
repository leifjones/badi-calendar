"""Build both print kits with OpenSCAD and Python 3.10+. Run from any directory."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from struct import iter_unpack, unpack_from
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "dist"
COMMON = ["driver", "wheel", "post", "lock", "coupon", "axle", "close/driver", "close/wheel"]
KITS = {
    "indexer-kit": ("indexer", COMMON + ["base", "center"]),
    "bench-02": ("bench02", COMMON + ["base02", "leaf-1.6", "leaf-2.0"]),
}


def validate(path):
    data = path.read_bytes()
    count = unpack_from("<I", data, 80)[0]
    if not count or len(data) != 84 + 50 * count:
        raise ValueError(f"Invalid binary STL: {path}")
    edges = Counter()
    for row in iter_unpack("<12fH", data[84:]):
        a, b, c = row[3:6], row[6:9], row[9:12]
        edges.update([tuple(sorted(edge)) for edge in ((a,b),(b,c),(c,a))])
    if any(n != 2 for n in edges.values()):
        raise ValueError(f"Open or non-manifold edges: {path}")


def export(path):
    name = path.stem
    source = ROOT / "indexer/bench.scad"
    params = [f'part="{name}"']
    if name == "base02" or name.startswith("leaf-"):
        source = ROOT / "bench02/leaf.scad"
        params = ['item="base"'] if name == "base02" else ['item="leaf"', 'thickness='+name[5:]]
    if path.parent.name == "close":
        params.extend(["socket=4.1", "bore=5.8"])
    args = [arg for param in params for arg in ("-D", param)]
    print("Exporting", path, flush=True)
    run(["openscad", "--export-format", "binstl", *args, "-o", path, source], check=True)
    validate(path)


def main():
    OUT.mkdir(exist_ok=True)
    with TemporaryDirectory() as directory:
        tmp = Path(directory)
        (tmp / "close").mkdir()
        parts = sorted({part for _, names in KITS.values() for part in names})
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(export, [tmp / (part+".stl") for part in parts]))
        for kit, (folder, names) in KITS.items():
            archive = tmp / (kit+".zip")
            with ZipFile(archive, "w", ZIP_DEFLATED) as z:
                notes = (ROOT / folder / "README.md").read_text(encoding="utf-8")
                z.writestr("README.md", notes.replace("See home.png in the print kit. ", ""))
                for part in names:
                    z.write(tmp / (part+".stl"), part+".stl")
            with ZipFile(archive) as z:
                if z.testzip() or len(z.namelist()) != len(names)+1:
                    raise ValueError(kit)
            (OUT / archive.name).write_bytes(archive.read_bytes())
            print(kit, len(names), "STL files")


if __name__ == "__main__":
    main()
