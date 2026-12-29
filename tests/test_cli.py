from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest


CLI = Path(__file__).resolve().parents[1] / "risk"
CACHE_FILES = ("expectedSurvivors.txt", "likelihoodOfVictory.txt")
EXPECTED_RESULT = "Likelihood of victory 56.8% with 2.69 survivors on average.\n"


class CacheOptionsTests(unittest.TestCase):
    def run_cli(self, directory, *options):
        result = subprocess.run(
            [sys.executable, str(CLI), "--attackers", "10", "--defenders", "10", *options],
            cwd=directory,
            capture_output=True,
            text=True,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, EXPECTED_RESULT)

    def test_read_without_saved_data(self):
        with TemporaryDirectory() as directory:
            cache_directory = Path(directory) / "src" / "data"
            self.run_cli(directory)
            self.assertFalse(cache_directory.exists())

            self.run_cli(directory, "--read")
            for filename in CACHE_FILES:
                self.assertEqual((cache_directory / filename).read_text(), "")

    def test_write_creates_cache_and_read_preserves_it(self):
        with TemporaryDirectory() as directory:
            cache_directory = Path(directory) / "src" / "data"
            self.run_cli(directory, "--write")

            saved_results = [(cache_directory / name).read_bytes() for name in CACHE_FILES]
            self.assertTrue(all(saved_results))

            self.run_cli(directory, "--read")
            self.assertEqual(
                [(cache_directory / name).read_bytes() for name in CACHE_FILES],
                saved_results,
            )
