import subprocess,numpy as np
from faster_whisper import WhisperModel
x=np.frombuffer(subprocess.run("ffmpeg -v error -i ../e5/mu/full.mp4 -t 46 -ac 1 -ar 16000 -f f32le -".split(),capture_output=True).stdout,np.float32)
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
for s in m.transcribe(x[int(9*16000):],language="en",word_timestamps=True,condition_on_previous_text=False)[0]:
    print(" ".join(f"{w.word.strip()}@{w.start+9:.2f}" for w in s.words))
p,o=.47312,3.87
e=[round(float(20*np.log10(np.sqrt((x[int((o+4*p*i)*16000):int((o+4*p*(i+1))*16000)]**2).mean())+1e-6)),1) for i in range(-2,22) if o+4*p*i>=0]
print("dB por compasso a partir do 0:",e)
