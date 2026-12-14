set -e
O=/home/user/Men-kent/gudev/videos/marmore-vivo
V="-c:v libx264 -preset slow -b:v 8M -maxrate 12M -bufsize 16M -pix_fmt yuv420p"
ffmpeg -y -hide_banner -loglevel error -framerate 30 -i fr30/%05d.jpg -i mix4.wav $V -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart $O/gudev-marmore-vivo-4.mp4
ffmpeg -y -hide_banner -loglevel error -i mix4.wav -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k $O/gudev-marmore-vivo-4-mix.m4a
ffmpeg -y -hide_banner -loglevel error -i efeitos4.wav -c:a aac -b:a 192k $O/gudev-marmore-vivo-4-efeitos.m4a
ffmpeg -y -hide_banner -loglevel error -i $O/gudev-marmore-vivo-4.mp4 -i ../mv/musica.wav -i efeitos4.wav -filter_complex "[0:v]trim=4.6:12.5,setpts=PTS-STARTPTS[a];[0:v]trim=19.3:21.9,setpts=PTS-STARTPTS[b];[0:v]trim=31.0:35.5,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1[v];[2:a]atrim=4.6:12.5,asetpts=PTS-STARTPTS[e1];[2:a]atrim=19.3:21.9,asetpts=PTS-STARTPTS[e2];[2:a]atrim=31.0:35.5,asetpts=PTS-STARTPTS[e3];[e1][e2][e3]concat=n=3:v=0:a=1[ef];[1:a]atrim=23.08:38.08,asetpts=PTS-STARTPTS,volume=0.8[mu];[mu][ef]amix=inputs=2:normalize=0,afade=t=in:d=0.25,afade=t=out:st=14.2:d=0.8,loudnorm=I=-14:TP=-1.5[au]" -map "[v]" -map "[au]" $V -c:a aac -b:a 192k -movflags +faststart $O/gudev-marmore-vivo-4-15s.mp4
ls -la $O/*-4*
