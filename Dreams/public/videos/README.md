# Video Assets for "Behind The Catering" Section

This directory contains video files for the catering moments carousel on the homepage.

## Video Requirements

### Format & Quality
- **Format**: MP4 (H.264 codec recommended)
- **Resolution**: 1080p (1920x1080) or 720p (1280x720)
- **Aspect Ratio**: 16:9 (landscape) or 9:16 (portrait/mobile-first)
- **File Size**: Keep under 10MB per video for optimal loading
- **Duration**: 15-30 seconds per clip (short and engaging)

### Optimization Tips
1. Use tools like HandBrake or FFmpeg to compress videos
2. Target bitrate: 2-4 Mbps for web delivery
3. Remove audio if not needed (reduces file size)
4. Consider using poster images (thumbnails) for faster initial load

### Video Files to Add

Replace the placeholder paths in `VideoCarousel.tsx` with actual video files:

1. **stage-arrangement.mp4** - Stage setup and decoration process
2. **food-preparation.mp4** - Chefs preparing traditional dishes
3. **cooking-process.mp4** - Traditional cooking methods and techniques
4. **decoration-setup.mp4** - Event decoration and ambiance creation
5. **serving-moments.mp4** - Live catering service and guest interactions

### Alternative: Using External Video Platforms

For better performance, consider hosting videos on:
- **YouTube** (as unlisted videos)
- **Vimeo** (with privacy settings)
- **Cloudinary** or **AWS S3** (with CDN)

Update the `Video` interface in `VideoCarousel.tsx` to support external URLs.

### Thumbnail Images

Each video should have a corresponding thumbnail image for:
- Faster initial page load
- Better user experience before video loads
- Fallback if video fails to load

Thumbnails are currently using existing assets but can be replaced with actual video screenshots.

## Usage

1. Add your video files to this directory
2. Update the `videos` array in `Dreams/src/components/VideoCarousel.tsx`
3. Ensure file paths match the actual video filenames
4. Test on mobile devices for performance

## Performance Notes

- Videos are lazy-loaded (only current + adjacent videos load)
- Auto-play is implemented with user controls
- Mobile-optimized with touch swipe support
- Smooth transitions with Framer Motion animations
