import unittest
from scripts.ontario import get
from scripts.publish import code

class RecordChecks(unittest.TestCase):
    def test_reject_foreign_host(self):
        with self.assertRaises(ValueError):
            get('https://data.ontario.ca.example.org/not-a-workbook')
    def test_order_classes(self):
        self.assertEqual(code('Stop Use/Stop Work Order'),1)
        self.assertEqual(code('STOP A057-6b: Compliance re-inspect'),1)
        self.assertEqual(code('Requirement stop'),6)
        self.assertEqual(code('Requirement time based'),6)
        self.assertEqual(code('Time based order'),2)
        self.assertEqual(code('NULL'),0)
        self.assertEqual(code('Compliance assist'),7)
