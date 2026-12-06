# regression.py — gerbang regresi screenshot: SSIM (scikit-image) + ImageHash +
# hitung piksel berbeda antara screenshot yang di-commit dan render ulang.
# Lolos bila SSIM >= 0.98 dan hash Hamming <= 4 per frame.
# Ditulis sendiri untuk entri ini. Jalankan dengan qa-venv:
#   ~/workspace/tools/qa-venv/bin/python tests/regression.py
import os
import sys
from PIL import Image
import imagehash
from skimage.metrics import structural_similarity as ssim
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
COMMITTED = os.path.join(ROOT, "screenshots")
RERUN = "/tmp/shots-rerun"
PAIRS = [
    ("1-cover.jpg", "1-cover.jpg"),
    ("2-lantern-room.jpg", "2-lantern-room.jpg"),
    ("3-boathouse.jpg", "3-boathouse.jpg"),
    ("4-finale.jpg", "4-finale.jpg"),
]

fails = 0
os.makedirs("/tmp/shots-committed-png", exist_ok=True)
os.makedirs("/tmp/shots-rerun-png", exist_ok=True)
for committed_name, rerun_name in PAIRS:
    a = Image.open(os.path.join(COMMITTED, committed_name)).convert("RGB")
    a.save(os.path.join("/tmp/shots-committed-png", rerun_name.replace(".jpg", ".png")))  # untuk pixelmatch
    b = Image.open(os.path.join(RERUN, rerun_name)).convert("RGB")
    b.save(os.path.join("/tmp/shots-rerun-png", rerun_name.replace(".jpg", ".png")))
    if a.size != b.size:
        b = b.resize(a.size)
    arr_a = np.asarray(a, dtype=np.float64)
    arr_b = np.asarray(b, dtype=np.float64)
    score = ssim(arr_a, arr_b, channel_axis=2, data_range=255)
    hash_a = imagehash.average_hash(a)
    hash_b = imagehash.average_hash(b)
    hamming = hash_a - hash_b
    diff = np.abs(arr_a - arr_b).sum(axis=2) > 12
    diff_pct = 100.0 * diff.mean()
    ok = score >= 0.98 and hamming <= 4
    fails += 0 if ok else 1
    print(f"{committed_name}: SSIM={score:.4f} hash_hamming={hamming} piksel_berbeda={diff_pct:.3f}% -> {'LOLOS' if ok else 'GAGAL'}")

print(f"\nGERBANG REGRESI: {'LOLOS' if fails == 0 else 'GAGAL'} ({fails} frame gagal)")
sys.exit(0 if fails == 0 else 1)
