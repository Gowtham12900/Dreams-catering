#!/bin/bash

# Video Optimization Script for Dreams Catering Website
# This script compresses videos for web delivery using FFmpeg
# 
# Prerequisites: Install FFmpeg
# - macOS: brew install ffmpeg
# - Ubuntu: sudo apt-get install ffmpeg
# - Windows: Download from https://ffmpeg.org/download.html
#
# Usage: ./optimize-videos.sh input-video.mp4

# Check if FFmpeg is installed
if ! command -v ffmpeg &> /dev/null; then
    echo "❌ FFmpeg is not installed. Please install it first."
    echo "   macOS: brew install ffmpeg"
    echo "   Ubuntu: sudo apt-get install ffmpeg"
    echo "   Windows: Download from https://ffmpeg.org/download.html"
    exit 1
fi

# Check if input file is provided
if [ $# -eq 0 ]; then
    echo "❌ No input file provided"
    echo "Usage: ./optimize-videos.sh input-video.mp4"
    exit 1
fi

INPUT_FILE="$1"
FILENAME=$(basename "$INPUT_FILE" .mp4)
OUTPUT_FILE="${FILENAME}-optimized.mp4"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "❌ File not found: $INPUT_FILE"
    exit 1
fi

echo "🎬 Optimizing video for web delivery..."
echo "📁 Input: $INPUT_FILE"
echo "📁 Output: $OUTPUT_FILE"
echo ""

# Optimize video
# - H.264 codec for maximum compatibility
# - 2Mbps video bitrate (good quality, reasonable size)
# - 720p resolution (HD quality, smaller file size)
# - 30fps frame rate
# - AAC audio codec at 128kbps
# - Fast start for web streaming

ffmpeg -i "$INPUT_FILE" \
    -c:v libx264 \
    -preset slow \
    -crf 23 \
    -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2" \
    -r 30 \
    -c:a aac \
    -b:a 128k \
    -movflags +faststart \
    -y \
    "$OUTPUT_FILE"

# Check if conversion was successful
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Video optimized successfully!"
    echo ""
    
    # Show file sizes
    ORIGINAL_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
    OPTIMIZED_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
    
    echo "📊 File Size Comparison:"
    echo "   Original:  $ORIGINAL_SIZE"
    echo "   Optimized: $OPTIMIZED_SIZE"
    echo ""
    
    # Show video info
    echo "📹 Video Information:"
    ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,bit_rate -of default=noprint_wrappers=1 "$OUTPUT_FILE"
    echo ""
    
    echo "💡 Next Steps:"
    echo "   1. Preview the optimized video to ensure quality"
    echo "   2. Rename to match your desired filename"
    echo "   3. Move to Dreams/public/videos/ directory"
    echo "   4. Update VideoCarousel.tsx with the video path"
else
    echo ""
    echo "❌ Video optimization failed"
    exit 1
fi
