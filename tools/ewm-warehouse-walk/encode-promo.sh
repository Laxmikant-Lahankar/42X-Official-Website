#!/bin/bash
# encode-promo.sh <outDir> : course-page film. Frames: pd/pm (walk, 96 per leg), pdi/pmi (intro, 0..105)
O=$1; mkdir -p $O; CS="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; TAGS="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
enc(){ ffmpeg -v error -y -framerate 30 -start_number $2 -i $1/%05d.jpg -frames:v $3 -an -vf "$CS" -c:v libx264 -preset slow -crf $4 -g $5 -keyint_min $5 -sc_threshold 0 $TAGS -movflags +faststart $6; }
enc pdi 0 106 27 60 $O/intro.mp4; enc pmi 0 106 28 60 $O/intro-m.mp4
for i in 1 2 3 4 5 6 7; do s=$(( (i-1)*96 )); enc pd $s 97 28 8 $O/leg$i.mp4; enc pm $s 97 29 4 $O/leg$i-m.mp4; done
for p in "pd d" "pm m"; do set -- $p; ffmpeg -v error -y -i ${1}i/00000.jpg -quality 72 $O/start-$2.webp; ffmpeg -v error -y -i $1/00000.jpg -quality 76 $O/built-$2.webp; done
du -ch $O/leg?.mp4 $O/intro.mp4 | tail -1; du -ch $O/*-m.mp4 | tail -1; ls -la $O/*.webp $O/intro*
