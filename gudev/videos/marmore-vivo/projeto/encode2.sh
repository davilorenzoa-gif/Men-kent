set -e
O=/home/user/Men-kent/gudev/videos/marmore-vivo
ffmpeg -y -hide_banner -loglevel error -framerate 60 -i fr/%05d.jpg -i mix2.wav -vf "tmix=frames=2,fps=30,format=yuv420p" -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart $O/gudev-marmore-vivo-2.mp4
ffmpeg -y -hide_banner -loglevel error -i mix2.wav -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k $O/gudev-marmore-vivo-2-mix.m4a
ffmpeg -y -hide_banner -loglevel error -i efeitos2.wav -c:a aac -b:a 192k $O/gudev-marmore-vivo-2-efeitos.m4a
# corte 15 s
ffmpeg -y -hide_banner -loglevel error -i $O/gudev-marmore-vivo-2.mp4 -i ../mv/musica.wav -i efeitos2.wav -filter_complex "[0:v]trim=2.6:7.0,setpts=PTS-STARTPTS[a];[0:v]trim=19.5:24.0,setpts=PTS-STARTPTS[b];[0:v]trim=28.9:35.0,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1[v];[2:a]atrim=2.6:7.0,asetpts=PTS-STARTPTS[e1];[2:a]atrim=19.5:24.0,asetpts=PTS-STARTPTS[e2];[2:a]atrim=28.9:35.0,asetpts=PTS-STARTPTS[e3];[e1][e2][e3]concat=n=3:v=0:a=1[ef];[1:a]atrim=23.08:38.08,asetpts=PTS-STARTPTS,volume=0.8[mu];[mu][ef]amix=inputs=2:normalize=0,afade=t=in:d=0.25,afade=t=out:st=14.2:d=0.8,loudnorm=I=-14:TP=-1.5[au]" -map "[v]" -map "[au]" -c:v libx264 -crf 18 -preset slow -c:a aac -b:a 192k -movflags +faststart $O/gudev-marmore-vivo-2-15s.mp4
ls -la $O/*.mp4
