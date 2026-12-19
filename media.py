"""Small, bounded FFmpeg helpers for Wonder Studio media exports."""
import os
import subprocess
import tempfile

import imageio_ffmpeg


MAX_CLIPS = 6
MAX_TOTAL_BYTES = 26 * 1024 * 1024


def compose_mp4(files):
    """Join up to six uploaded video clips into a broadly compatible MP4.

    files is an iterable of (filename, bytes). The operation is intentionally
    bounded because free web instances have limited memory and execution time.
    """
    files = list(files)
    if len(files) < 2 or len(files) > MAX_CLIPS:
        raise ValueError("Choose between 2 and 6 video clips.")
    total = sum(len(data) for _, data in files)
    if not total or total > MAX_TOTAL_BYTES:
        raise ValueError("The combined upload must be no larger than 26 MB.")
    if any(not name.lower().endswith((".mp4", ".webm", ".mov", ".m4v")) for name, _ in files):
        raise ValueError("Use MP4, WebM, MOV or M4V video clips.")

    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory(prefix="wonder-media-") as work:
        paths = []
        for index, (_, data) in enumerate(files):
            path = os.path.join(work, f"clip-{index:02d}.media")
            with open(path, "wb") as target:
                target.write(data)
            paths.append(path)
        listing = os.path.join(work, "clips.txt")
        with open(listing, "w", encoding="utf-8") as target:
            for path in paths:
                target.write("file '" + path.replace("'", "'\\\\''") + "'\\n")
        output = os.path.join(work, "wonder-export.mp4")
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", listing,
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "24",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
            "-movflags", "+faststart", output,
        ]
        try:
            subprocess.run(command, check=True, capture_output=True, timeout=240)
        except subprocess.TimeoutExpired as exc:
            raise ValueError("Movie export took too long on this free backend. Try fewer or shorter clips.") from exc
        except subprocess.CalledProcessError as exc:
            detail = (exc.stderr or b"").decode("utf-8", "replace")[-500:]
            raise ValueError("The clips could not be joined. Use compatible video files and try again. " + detail) from exc
        with open(output, "rb") as source:
            result = source.read()
        if not result:
            raise ValueError("The video exporter produced an empty file.")
        return result
