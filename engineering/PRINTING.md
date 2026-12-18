# Printable calendar kits

Start with **bench-02** for spring centering. **indexer-kit** is the original Bench 01 with manual centering.

1. Open [Build printable calendar kits](https://github.com/leifjones/badi-calendar/actions/workflows/print-kits.yml).
2. Choose a successful run on main. Under Artifacts, download the kit you want while signed into GitHub.
3. Extract the ZIP and read README.md. Print the gauge first. The close folder contains alternative fits for the wheel and driver. Use only one pair.

If a download expires, use Run workflow on main with repository write access. Pushes to main that change OpenSCAD sources, kit instructions, the builder or the workflow start a fresh build.

## Local build

With Python 3.10+ and OpenSCAD 2021.01 or compatible on PATH, run this from the repository root.

```sh
python3 engineering/build_kits.py
```

The builder creates dist/indexer-kit.zip and dist/bench-02.zip. It checks binary STL lengths, triangle edge counts and ZIP integrity. These checks cannot establish physical fit. Packages contain STL files and written instructions. Concept assemblies and illustrations are excluded.
