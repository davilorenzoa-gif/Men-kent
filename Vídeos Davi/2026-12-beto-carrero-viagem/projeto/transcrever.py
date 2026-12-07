import sherpa_onnx, subprocess, numpy as np, sys, glob, os
M = sys.argv[1]
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{M}/small-encoder.int8.onnx", decoder=f"{M}/small-decoder.int8.onnx",
                                                tokens=f"{M}/small-tokens.txt", language="pt", task="transcribe", num_threads=4)
for f in sys.argv[2:]:
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    out = []
    for i in range(0, len(a), 16000 * 25):
        s = rec.create_stream(); s.accept_waveform(16000, a[i:i + 16000 * 27]); rec.decode_stream(s)
        out.append(f"[{i/16000:.0f}s] " + s.result.text.strip())
    rms = 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    print(os.path.basename(f), f"{rms:.1f}dB", " | ".join(out), flush=True)
