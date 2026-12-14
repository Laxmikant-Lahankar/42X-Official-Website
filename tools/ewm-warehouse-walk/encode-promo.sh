#!/bin/bash
# encode-promo.sh <outDir> [walk walkPhone intro introPhone] : course-page film (walk 96 frames per leg, intro 0..105)
O=$1; D=${2:-pd}; M=${3:-pm}; DI=${4:-pdi}; MI=${5:-pmi}; mkdir -p $O; CS="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; TAGS="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
enc(){ ffmpeg -v error -y -framerate 30 -start_number $2 -i $1/%05d.jpg -frames:v $3 -an -vf "$CS" -c:v libx264 -preset slow -crf $4 -g $5 -keyint_min $5 -sc_threshold 0 $TAGS -movflags +faststart $6; }
enc $DI 0 106 27 60 $O/intro.mp4; enc $MI 0 106 28 60 $O/intro-m.mp4
for i in 1 2 3 4 5 6 7; do s=$(( (i-1)*96 )); enc $D $s 97 28 8 $O/leg$i.mp4; enc $M $s 97 29 4 $O/leg$i-m.mp4; done
for p in "$D $DI d" "$M $MI m"; do set -- $p; ffmpeg -v error -y -i $2/00000.jpg -quality 72 $O/start-$3.webp; ffmpeg -v error -y -i $1/00000.jpg -quality 76 $O/built-$3.webp; done
du -ch $O/leg?.mp4 $O/intro.mp4 | tail -1; du -ch $O/*-m.mp4 | tail -1; ls -la $O/*.webp $O/intro*
