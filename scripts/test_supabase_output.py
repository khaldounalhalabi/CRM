import json
import io
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch
import importlib.util
import sys

sys.path.insert(0, str(Path(__file__).parent))
from supabase_output import EXPECTED_POLICY, CRM_FUNCTIONS, verify_functions, verify_policy, verify_single_user

spec = importlib.util.spec_from_file_location("migrations", Path(__file__).with_name("deploy-hosted-migrations.py"))
migrations = importlib.util.module_from_spec(spec)
spec.loader.exec_module(migrations)
config_spec = importlib.util.spec_from_file_location("hosted_config", Path(__file__).with_name("deploy-hosted-config.py"))
hosted_config = importlib.util.module_from_spec(config_spec)
config_spec.loader.exec_module(hosted_config)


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

    def test_pending_migrations_apply_without_manual_approval_variables(self):
        version = "20261227152644"
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / f"{version}_synthetic.sql"
            path.write_text("select 1;\n")
            with (
                patch.dict(os.environ, {"SUPABASE_DB_PASSWORD": "synthetic-test"}, clear=True),
                patch.object(sys, "argv", ["deploy-hosted-migrations.py", "--apply"]),
                patch.object(migrations, "stage_migrations", return_value={version: path}),
                patch.object(migrations, "verify_policy") as verify,
                patch.object(migrations, "pending_versions", side_effect=[{version}, set()]),
                patch.object(migrations, "cli") as cli,
                redirect_stdout(io.StringIO()) as output,
            ):
                migrations.main()
                self.assertEqual(verify.call_count, 2)
                self.assertEqual([call.args[1:] for call in cli.call_args_list], [
                    ("db", "push", "--skip-vault", "--dry-run"),
                    ("db", "push", "--skip-vault", "--yes"),
                ])
                self.assertIn(migrations.digest(path), output.getvalue())

    def test_hosted_configuration_scope_without_manual_approval_variable(self):
        with patch.dict(os.environ, {}, clear=True):
            raw, auth = hosted_config.validate_config()
        self.assertFalse(auth["enable_signup"])
        self.assertFalse(auth["enable_anonymous_sign_ins"])
        config = json.loads(raw)
        config["auth"]["enable_signup"] = True
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "config.json"
            path.write_text(json.dumps(config))
            with patch.object(hosted_config, "CONFIG", path):
                with self.assertRaises(ValueError):
                    hosted_config.validate_config()


if __name__ == "__main__":
    unittest.main()
