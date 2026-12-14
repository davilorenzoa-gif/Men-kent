set -e
O=/home/user/Men-kent/gudev/videos/marmore-vivo
V="-c:v libx264 -preset slow -b:v 8M -maxrate 12M -bufsize 16M -pix_fmt yuv420p"
ffmpeg -y -hide_banner -loglevel error -framerate 30 -i fr/%05d.jpg -i mix5.wav $V -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart $O/gudev-marmore-vivo-5.mp4
ffmpeg -y -hide_banner -loglevel error -i mix5.wav -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k $O/gudev-marmore-vivo-5-mix.m4a
ffmpeg -y -hide_banner -loglevel error -i efeitos5.wav -c:a aac -b:a 192k $O/gudev-marmore-vivo-5-efeitos.m4a
# corte de 15 s: multidão → holofotes → TVs → túnel → logo, sobre o fim da música
S="[0:v]trim=5.2:11.7,setpts=PTS-STARTPTS[a];[0:v]trim=14.2:17.0,setpts=PTS-STARTPTS[b];[0:v]trim=21.9:23.0,setpts=PTS-STARTPTS[c];[0:v]trim=33.4:38.0,setpts=PTS-STARTPTS[d];[a][b][c][d]concat=n=4:v=1[v]"
E="[2:a]atrim=5.2:11.7,asetpts=PTS-STARTPTS[e1];[2:a]atrim=14.2:17.0,asetpts=PTS-STARTPTS[e2];[2:a]atrim=21.9:23.0,asetpts=PTS-STARTPTS[e3];[2:a]atrim=33.4:38.0,asetpts=PTS-STARTPTS[e4];[e1][e2][e3][e4]concat=n=4:v=0:a=1[ef]"
ffmpeg -y -hide_banner -loglevel error -i $O/gudev-marmore-vivo-5.mp4 -i ../mv/musica.wav -i efeitos5.wav -filter_complex "$S;$E;[1:a]atrim=23.08:38.08,asetpts=PTS-STARTPTS,volume=0.8[mu];[mu][ef]amix=inputs=2:normalize=0,afade=t=in:d=0.25,afade=t=out:st=14.2:d=0.8,loudnorm=I=-14:TP=-1.5[au]" -map "[v]" -map "[au]" $V -c:a aac -b:a 192k -movflags +faststart $O/gudev-marmore-vivo-5-15s.mp4
ls -la $O/*-5*
