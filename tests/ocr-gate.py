# ocr-gate.py — gerbang keterbacaan: RapidOCR membaca teks di tiap screenshot,
# RapidFuzz mencocokkan tiap string yang diharapkan di frame itu.
# Dilaporkan apa adanya (skor per string); gerbang lolos bila setiap string
# kunci (dialog + judul + label) cocok dengan skor >= 70.
# Ditulis sendiri untuk entri ini. Jalankan dengan ocr-venv:
#   ~/workspace/tools/ocr-venv/bin/python tests/ocr-gate.py
import os
import sys
from rapidocr_onnxruntime import RapidOCR
from rapidfuzz import fuzz

ROOT = os.path.join(os.path.dirname(__file__), "..")
SHOTS = os.path.join(ROOT, "screenshots")

EXPECTED = {
    "1-cover.jpg": ["Pak Darma", "Kau lagi, Nak?", "Pintu Mercusuar", "Sarang Camar",
                    "Teleskop Tua", "Papan Pengumuman", "TAS NARA", "Korek Api",
                    "Ikan Kering", "Nyalakan lentera sebelum gelap"],
    "2-lantern-room.jpg": ["Buku Catatan", "Kaleng minyak kosong", "Lentera Besar",
                           "Laci Meja", "Tangga Spiral", "Jendela", "Pintu ke Gudang",
                           "TAS NARA", "Kunci", "Sumbu"],
    "3-boathouse.jpg": ["Jaringnya sudah kugeser", "Minyak Lentera", "Perahu Tua",
                        "Jaring", "Drum Minyak", "Kucing Oren", "Jendela Laut",
                        "Pintu ke Mercusuar", "TAS NARA"],
    "4-finale.jpg": ["TAMAT", "Lentera Senja menyala", "Waktu main", "Jumlah klik",
                     "Dialog dibaca", "Main lagi", "Lentera menyala"],
}

engine = RapidOCR()
fails = 0
for name, expected in EXPECTED.items():
    path = os.path.join(SHOTS, name)
    result, _ = engine(path)
    texts = [t for _, t, _ in (result or [])]
    joined = " ".join(texts)
    print(f"\n== {name}: {len(texts)} segmen OCR")
    for want in expected:
        best = 0
        best_seg = ""
        for t in texts:
            s = fuzz.partial_ratio(want.lower(), t.lower())
            if s > best:
                best, best_seg = s, t
        ok = best >= 70
        fails += 0 if ok else 1
        print(f"  [{'OK ' if ok else 'MISS'} {best:5.1f}] {want!r}" + ("" if ok else f" (terbaik: {best_seg!r})"))
    print(f"  teks OCR: {joined[:220]}")

print(f"\nGERBANG OCR: {'LOLOS' if fails == 0 else 'GAGAL'} ({fails} string tidak terbaca)")
sys.exit(0 if fails == 0 else 1)
