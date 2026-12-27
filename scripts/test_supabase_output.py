import json
import unittest
from pathlib import Path
from unittest.mock import patch
import importlib.util
import sys

sys.path.insert(0, str(Path(__file__).parent))
from supabase_output import EXPECTED_POLICY, verify_functions, verify_policy

spec = importlib.util.spec_from_file_location("migrations", Path(__file__).with_name("deploy-hosted-migrations.py"))
migrations = importlib.util.module_from_spec(spec)
spec.loader.exec_module(migrations)


class DeploymentOutputTests(unittest.TestCase):
    def test_policy_in_both_cli_formats(self):
        for payload in ([EXPECTED_POLICY], {"rows": [EXPECTED_POLICY]}):
            verify_policy(payload)

    def test_policy_fails_closed(self):
        for payload in ([], [{**EXPECTED_POLICY, "enabled": "false"}], [{**EXPECTED_POLICY, "repository": "portfolio"}], {"rows": {}}):
            with self.assertRaises((ValueError, KeyError)):
                verify_policy(payload)

    def test_functions_in_both_formats(self):
        function = {"slug": "crm", "status": "ACTIVE", "verify_jwt": True}
        for payload in ([function], {"functions": [function]}):
            verify_functions(payload)
        with self.assertRaises(ValueError):
            verify_functions([{**function, "verify_jwt": False}])

    def test_migration_history_formats_and_target(self):
        version = migrations.HOSTED_BASELINE[:14]
        files = {version: Path(migrations.HOSTED_BASELINE)}
        rows = [{"local": version, "remote": version}]
        envelope = {"migrations": rows, "target": {"project_ref": migrations.PROJECT, "environment": "production"}}
        for payload in (rows, envelope):
            with patch.object(migrations, "cli", return_value=json.dumps(payload)):
                self.assertEqual(migrations.pending_versions(Path("."), files), set())
        envelope["target"]["project_ref"] = "wrong-project"
        for payload in (envelope, [{"local": version, "remote": ""}]):
            with patch.object(migrations, "cli", return_value=json.dumps(payload)):
                with self.assertRaises(ValueError):
                    migrations.pending_versions(Path("."), files)


if __name__ == "__main__":
    unittest.main()
