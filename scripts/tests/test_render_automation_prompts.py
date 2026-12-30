import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from render_automation_prompts import load_profile, render_prompts, TASKS

ROOT = Path(__file__).resolve().parents[2]
PROFILE = {
    "owner_display_name": "Example Owner", "crm_project_ref": "local",
    "crm_repository": "example/crm", "portfolio_evidence": ["https://example.com"],
    "services": ["Web development"], "languages": ["English"],
    "freelance_markets": ["Remote"], "direct_business_markets": ["Local businesses"],
    "market_rotation": "Rotate sectors", "eligibility_and_channel_rules": "Invited routes only",
    "location_disclosure": "Truthful and relevant", "draft_language": "English",
    "timezone": "UTC", "daily_shortlist_limit": 10,
}


class PromptTests(unittest.TestCase):
    def test_examples_are_not_live_profiles(self):
        with self.assertRaises(ValueError):
            load_profile(ROOT / "docs/acquisition/profile.example.json")

    def test_profile_and_all_workflows(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "profile.json"
            path.write_text(json.dumps(PROFILE))
            profile = load_profile(path)
        prompts = render_prompts(ROOT / "docs/acquisition/Automation-Prompts.md", profile, "a" * 40)
        self.assertEqual(tuple(prompts), TASKS)
        for task, prompt in prompts.items():
            self.assertIn(f"TASK: {task}", prompt)
            self.assertIn("POLICY REVISION: " + "a" * 40, prompt)
            self.assertIn('"crm_project_ref": "local"', prompt)
            self.assertIn("schema_change_policy", prompt)
            self.assertIn("FOR UPDATE", prompt)
            self.assertIn("automatic_follow_ups", prompt)
        self.assertIn("DISCOVERY EXECUTION ORDER", prompts[TASKS[0]])
        self.assertNotIn("DISCOVERY EXECUTION ORDER", prompts[TASKS[2]])

    def test_tool_use_and_fallback_in_saved_prompts(self):
        prompts = render_prompts(ROOT / "docs/acquisition/Automation-Prompts.md", PROFILE, "a" * 40)
        for task, prompt in prompts.items():
            with self.subTest(task=task):
                normalized = " ".join(prompt.split())
                self.assertIn("paid, credit-consuming and metered operations", normalized)
                self.assertIn("another authorized source or public research", normalized)
                self.assertIn("automatic_sending and automatic_follow_ups must remain false", normalized)
                self.assertNotIn("paid_enrichment must remain false", normalized)
                self.assertNotIn("zero incremental cost", normalized)
                self.assertNotIn("free public research only", normalized)
                self.assertNotIn("Zero-spending", normalized)

    def test_unrecognized_fields_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "profile.json"
            path.write_text(json.dumps(dict(PROFILE, extra="not allowed")))
            with self.assertRaises(ValueError):
                load_profile(path)


if __name__ == "__main__":
    unittest.main()
