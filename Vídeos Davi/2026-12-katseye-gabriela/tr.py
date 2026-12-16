import sherpa_onnx, wave, numpy as np, sys
m=sys.argv[1]; d=m+'/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small.en-encoder.int8.onnx',decoder=d+'small.en-decoder.int8.onnx',tokens=d+'small.en-tokens.txt',num_threads=4)
w=wave.open(sys.argv[2]); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
sr=16000; step=6
for t in range(0,len(a)//sr,step):
  s=rec.create_stream(); s.accept_waveform(sr,a[t*sr:(t+step)*sr]); rec.decode_stream(s)
  print(f'{t:4d}s {s.result.text}',flush=True)
