import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from main import (
    build_wave_frames,
    digit_sequence_to_notes,
    note_to_frequency,
    note_to_midi,
    validate_digits_input,
    write_number_song,
)

class MainFunctionsTest(unittest.TestCase):
    def test_digit_sequence_to_notes(self) -> None:
        self.assertEqual(digit_sequence_to_notes("123"), ["C4", "D4", "E4"])

    def test_note_to_midi(self) -> None:
        self.assertEqual(note_to_midi("C4"), 60)

    def test_note_to_frequency(self) -> None:
        self.assertAlmostEqual(note_to_frequency("C4"), 261.63, places=2)

    def test_digit_sequence_to_notes_rejects_invalid_digits(self) -> None:
        with self.assertRaisesRegex(ValueError, "Unsupported digit"):
            digit_sequence_to_notes("1a")

    def test_write_number_song_creates_wav_file(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            output_path = Path(tmp_dir) / "melody.wav"
            result = write_number_song("12", filename=str(output_path))
            self.assertEqual(result, output_path)
            self.assertTrue(output_path.exists())

    def test_build_wave_frames(self) -> None:
        frames = build_wave_frames(["C4"], duration=0.1, sample_rate=8000)
        self.assertGreater(len(frames), 0)

    def test_validate_digits_input_accepts_and_strips(self) -> None:
        self.assertEqual(validate_digits_input(" 12345 "), "12345")

    def test_validate_digits_input_rejects_non_digits(self) -> None:
        with self.assertRaisesRegex(ValueError, "Only digits"):
            validate_digits_input("12a")

if __name__ == "__main__":
    unittest.main()


