"""Tests for calculator.py — run with: python -m pytest data/test_calculator.py -v
Also runnable directly: python data/test_calculator.py
"""
import calculator as c


def check(desc, got, expected):
    ok = got == expected
    print(f"[{'PASS' if ok else 'FAIL'}] {desc}: got {got!r}, expected {expected!r}")
    return ok


def main():
    results = []

    # add
    results.append(check("add(2, 3)", c.add(2, 3), 5))
    results.append(check("add(-1, 1)", c.add(-1, 1), 0))
    results.append(check("add(0, 0)", c.add(0, 0), 0))
    results.append(check("add(2.5, 0.5)", c.add(2.5, 0.5), 3.0))

    # subtract
    results.append(check("subtract(10, 4)", c.subtract(10, 4), 6))
    results.append(check("subtract(4, 10)", c.subtract(4, 10), -6))
    results.append(check("subtract(0, 0)", c.subtract(0, 0), 0))

    # multiply
    results.append(check("multiply(3, 4)", c.multiply(3, 4), 12))
    results.append(check("multiply(-2, 5)", c.multiply(-2, 5), -10))
    results.append(check("multiply(7, 0)", c.multiply(7, 0), 0))

    # divide
    results.append(check("divide(10, 2)", c.divide(10, 2), 5))
    results.append(check("divide(9, 3)", c.divide(9, 3), 3))
    results.append(check("divide(1, 4)", c.divide(1, 4), 0.25))

    # divide by zero
    try:
        c.divide(5, 0)
        results.append(check("divide(5, 0) raises ValueError", "no exception", "ValueError"))
    except ValueError:
        results.append(check("divide(5, 0) raises ValueError", "ValueError", "ValueError"))
    except Exception as e:
        results.append(check("divide(5, 0) raises ValueError", type(e).__name__, "ValueError"))

    passed = sum(results)
    total = len(results)
    print(f"\n{passed}/{total} tests passed")
    return 0 if passed == total else 1


if __name__ == "__main__":
    import sys
    sys.exit(main())
