import argparse
import math
import subprocess
import sys
import wave
from array import array
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
import urllib.parse


DEFAULT_SAMPLE_RATE = 22050
AMPLITUDE = 12000
NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def note_to_midi(note: str) -> int:
    if len(note) < 2:
        raise ValueError(f"Unsupported note: {note}")

    name = note[:-1]
    octave_text = note[-1]
    if not octave_text.isdigit():
        raise ValueError(f"Unsupported note: {note}")

    octave = int(octave_text)
    if name not in NOTE_NAMES:
        raise ValueError(f"Unsupported note: {note}")

    semitone = NOTE_NAMES.index(name)
    return (octave + 1) * 12 + semitone


def digit_sequence_to_notes(digits: str) -> list[str]:
    mapping = {
        "0": "C4",
        "1": "C4",
        "2": "D4",
        "3": "E4",
        "4": "F4",
        "5": "G4",
        "6": "A4",
        "7": "B4",
        "8": "C5",
        "9": "D5",
    }
    try:
        return [mapping[digit] for digit in digits]
    except KeyError as exc:
        raise ValueError(f"Unsupported digit: {exc.args[0]}") from exc


def note_to_frequency(note: str) -> float:
    midi_number = note_to_midi(note)
    return 440 * (2 ** ((midi_number - 69) / 12))


def build_wave_frames(notes: list[str], duration: float = 0.25, sample_rate: int = DEFAULT_SAMPLE_RATE) -> array:
    frames = array("h")

    for note in notes:
        frequency = note_to_frequency(note)
        samples = max(1, int(duration * sample_rate))
        for n in range(samples):
            sample = int(AMPLITUDE * math.sin(2 * math.pi * frequency * n / sample_rate))
            frames.append(sample)

    return frames


def write_number_song(digits: str, filename: str = "number_song.wav", sample_rate: int = DEFAULT_SAMPLE_RATE) -> Path:
    notes = digit_sequence_to_notes(digits)
    frames = build_wave_frames(notes, sample_rate=sample_rate)

    output_path = Path(filename)
    with wave.open(str(output_path), "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(frames.tobytes())

    return output_path


def validate_digits_input(digits: str) -> str:
    normalized = digits.strip()
    if not normalized:
        raise ValueError("Please enter at least one digit")
    if not set(normalized).issubset(set("0123456789")):
        raise ValueError("Please enter only digits from 0 to 9")
    return normalized


def play_number_song(digits: str) -> None:
    output_path = write_number_song(digits)
    player_commands = [
        ["ffplay", "-nodisp", "-autoexit", "-loglevel", "error", str(output_path)],
        ["aplay", str(output_path)],
        ["paplay", str(output_path)],
        ["play", str(output_path)],
    ]

    for command in player_commands:
        try:
            subprocess.Popen(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except FileNotFoundError:
            continue

    print("No audio player was found, but the WAV file was still created!", output_path)


class MelodyRequestHandler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:  # noqa: N802
        parsed = urllib.parse.urlparse(self.path)
        query = urllib.parse.parse_qs(parsed.query)
        digits = query.get("digits", [""])[0]

        try:
            validated_digits = validate_digits_input(digits)
            output_path = write_number_song(validated_digits, filename="number_song.wav")
            body = f"Generated {output_path.name} for digits {validated_digits}".encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except ValueError as exc:
            body = str(exc).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    def log_message(self, format: str, *args: object) -> None:  # noqa: A003
        return


def run_server(host: str = "127.0.0.1", port: int = 8000) -> None:
    server = HTTPServer((host, port), MelodyRequestHandler)
    print(f"Serving on http://{host}:{port}")
    server.serve_forever()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate a number melody WAV file")
    parser.add_argument("digits", nargs="?", default="1234567890", help="Digits to convert into a melody")
    parser.add_argument("--serve", action="store_true", help="Run a simple browser-accessible HTTP server")
    parser.add_argument("--host", default="127.0.0.1", help="Host for the HTTP server")
    parser.add_argument("--port", type=int, default=8000, help="Port for the HTTP server")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    if args.serve:
        run_server(args.host, args.port)
    else:
        try:
            digits = validate_digits_input(args.digits)
            output_path = write_number_song(digits, filename="number_song.wav")
            print(f"Generated {output_path}")
        except ValueError as exc:
            print(exc)
            sys.exit(1)


import socket
hostname = socket.gethostname
ip_address = socket.gethostbyname(hostname)

import ipaddress
