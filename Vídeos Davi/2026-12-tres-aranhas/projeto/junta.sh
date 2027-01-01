ls b?.mkv | sort | sed "s/^/file '/;s/$/'/" > l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i ../orig.mp4 -map 0:v -map 1:a -c:v libx264 -vf scale=in_color_matrix=bt601:out_color_matrix=bt709 -preset faster -crf 16 -threads 4 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a copy -movflags +faststart ar.mp4; ls -la ar.mp4
