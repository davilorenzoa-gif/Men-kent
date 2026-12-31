rm -f out/*; xargs -P4 -L1 python3 edit.py < blocos.txt; for i in $(seq -w 0 11); do echo "file '$i.mp4'"; done > out/l.txt
ffmpeg -v error -y -f concat -i out/l.txt -i ref.m4a -t 20.3333 -map 0:v -map 1:a -c:v copy -af "afade=t=out:st=20.08:d=0.2" -c:a aac -b:a 256k -movflags +faststart ../brian-e-dom.mp4; python3 conf.py; echo FIM
