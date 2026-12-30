import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import blood


class BloodTests(unittest.TestCase):
    def test_arithmetic_and_variables(self):
        result = blood.run("let x = 6 * 7; print x;")
        self.assertEqual(result["output"], ["42"])

    def test_if_else_and_boolean(self):
        result = blood.run('if (3 > 2 && true) { print "yes"; } else { print "no"; }')
        self.assertEqual(result["output"], ["yes"])

    def test_loop_and_assignment(self):
        result = blood.run("let i = 0; while (i < 4) { print i; i = i + 1; }")
        self.assertEqual(result["output"], ["0", "1", "2", "3"])

    def test_function_and_return(self):
        result = blood.run("fn square(x) { return x * x; } print square(9);")
        self.assertEqual(result["output"], ["81"])

    def test_no_host_language_escape(self):
        with self.assertRaises(blood.BloodError):
            blood.run('import os; print os;')

    def test_string_repeat_is_not_allowed(self):
        with self.assertRaisesRegex(blood.BloodError, "requires numbers"):
            blood.run('print "a" * 1000000000;')

    def test_large_numeric_literal_is_rejected(self):
        with self.assertRaisesRegex(blood.BloodError, "Number is too large"):
            blood.run("print 123456789012345678901234567890;")

    def test_nested_expression_overflow_is_a_blood_error(self):
        source = "print " + "(" * 2000 + "1" + ")" * 2000
        with self.assertRaisesRegex(blood.BloodError, "Nesting"):
            blood.run(source)

    def test_step_limit(self):
        with self.assertRaisesRegex(blood.BloodError, "Execution limit"):
            blood.run("while (true) { let x = 1; }")


if __name__ == "__main__":
    unittest.main()
