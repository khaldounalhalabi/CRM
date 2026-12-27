import json
import unittest
from pathlib import Path
from unittest.mock import patch
import importlib.util
import sys

sys.path.insert(0, str(Path(__file__).parent))
from supabase_output import EXPECTED_POLICY, CRM_FUNCTIONS, verify_functions, verify_policy, verify_single_user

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

    def test_single_user(self):
        for payload in ([{"account_count": 1}], {"rows": [{"account_count": 1}]}):
            verify_single_user(payload)
        with self.assertRaises(ValueError):
            verify_single_user([{"account_count": 2}])

    def test_functions_in_both_formats(self):
        functions = [{"slug": name, "status": "ACTIVE", "verify_jwt": True} for name in sorted(CRM_FUNCTIONS)]
        for payload in (functions, {"functions": functions}):
            verify_functions(payload)
        with self.assertRaises(ValueError):
            verify_functions([{**functions[0], "verify_jwt": False}, *functions[1:]])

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
