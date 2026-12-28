import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest

script = Path(__file__).resolve().parents[1] / "verify-approved-migrations.py"
spec = importlib.util.spec_from_file_location("approved_migrations", script)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class MigrationGateTests(unittest.TestCase):
    def test_exact_digests_and_reject_mutation(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            file = path / "20260101000000_fixture.sql"
            file.write_text("select 1;\n")
            digest = hashlib.sha256(file.read_bytes()).hexdigest()
            module.verify(path, digest)
            file.write_text("select 2;\n")
            with self.assertRaises(ValueError):
                module.verify(path, digest)

    def test_empty_invalid_or_unapproved_digest_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            (path / "20260101000000_fixture.sql").write_text("select 1;")
            for value in ("", "not-a-sha", "a" * 64):
                with self.subTest(value=value), self.assertRaises(ValueError):
                    module.verify(path, value)


if __name__ == "__main__":
    unittest.main()
