# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo contains

Two independent, self-contained pieces that do not depend on each other:

1. **Records-report CLI** (`index.js` + `data/sample-records.json`) — a Node.js
   script that reads a JSON file of service health/deployment records and prints
   a summary report.
2. **Calculator demo** (`data/calculator.py` + `data/test_calculator.py`) — a
   small Python module used for a "find the bug through testing" exercise.

There is no build step and no third-party dependencies — the JS uses only Node
core modules and the Python uses only the standard library.

> Note: the `main` branch tracks a different, larger project (`intake-validator`
> with a `src/` module layout and `npm` scripts). This branch does **not** share
> that structure — treat the working tree as the source of truth here.

## Commands

Run the records report (input path is a required argument):

```
node index.js data/sample-records.json
```

Run the calculator tests — must run from inside `data/`, because the test does
`import calculator` (bare, non-package import):

```
cd data && python3 test_calculator.py
```

The test file is a plain script (no pytest required); it prints per-case
PASS/FAIL and exits non-zero if any case fails.

## Architecture notes

**`index.js`** is a single-file pipeline: `parseArgs` → `loadRecords` →
`validateRecords` → `report`. Two input-shape conventions matter:

- Input may be either a bare JSON array *or* an object with a `records` array —
  `loadRecords` normalizes both.
- Every record must contain `id`, `service`, `environment`, `status`
  (`REQUIRED_FIELDS`). Missing fields abort the run with a non-zero exit and a
  per-record validation message before any report is printed.

The report aggregates via `countBy`/`average` and always ends with a "needs
attention" list of records whose `status` is anything other than `healthy`.
All error paths call `fail()`, which writes to stderr and exits 1.

**`data/calculator.py`** is intentionally a debugging exercise: the module
docstring notes a silent bug may be introduced, and it should be caught by
running the tests, not by reading the source. When asked to check it, always
run `test_calculator.py` and diagnose from failures rather than assuming the
code is correct.
