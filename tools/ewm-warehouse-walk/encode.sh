#!/bin/bash
# encode.sh <desktopFrames> <mobileFrames> <siteAssetDir> [crfD] [crfM]
# Each leg = 121 frames; its last frame IS the next leg's first frame, so seams are identical.
FD=$1; FM=$2; O=$3; CD=${4:-23}; CM=${5:-25}; mkdir -p $O/vid $O/img
CS="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; TAGS="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
for i in 1 2 3 4 5 6 7; do s=$(( (i-1)*120 ))
 ffmpeg -v error -y -framerate 30 -start_number $s -i $FD/%05d.jpg -frames:v 121 -an -vf "$CS" -c:v libx264 -preset slow -crf $CD -g 8 -keyint_min 8 -sc_threshold 0 $TAGS -movflags +faststart $O/vid/leg$i.mp4
 ffmpeg -v error -y -framerate 30 -start_number $s -i $FM/%05d.jpg -frames:v 121 -an -vf "$CS" -c:v libx264 -preset slow -crf $CM -g 4 -keyint_min 4 -sc_threshold 0 $TAGS -movflags +faststart $O/vid/leg$i-m.mp4
 a=$(printf %05d $s); m=$(printf %05d $((s+60))); [ $i = 7 ] && m=00840
 ffmpeg -v error -y -i $FD/$a.jpg -quality 78 $O/img/leg$i-in.webp; ffmpeg -v error -y -i $FD/$m.jpg -quality 78 $O/img/leg$i-mid.webp
 ffmpeg -v error -y -i $FM/$a.jpg -quality 74 $O/img/leg$i-in-m.webp; ffmpeg -v error -y -i $FM/$m.jpg -quality 74 $O/img/leg$i-mid-m.webp
done
ffmpeg -v error -y -i $FD/00060.jpg -vf "scale=1200:-1,crop=1200:630" -q:v 3 $O/img/share.jpg
du -ch $O/vid/leg?.mp4 | tail -1; du -ch $O/vid/*-m.mp4 | tail -1
