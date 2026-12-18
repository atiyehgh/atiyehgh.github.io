"""Import numbered story folders and generate the static portfolio manifest."""

import argparse
import json
from pathlib import Path
import re
import shutil
import time

ROOT = Path(__file__).resolve().parent
STORIES = ROOT / "images/besaz-store/stories"
MANIFEST = STORIES.parent / "stories.json"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
TITLES = {
    "1": "چطور در بازار رقابتی انتخاب شویم؟",
    "2": "معرفی بات تستر بساز",
    "3": "راهنمای ثبت پروژه در بساز استور",
}


def natural_key(path):
    return [int(part) if part.isdigit() else part.casefold() for part in re.split(r"(\d+)", path.name)]


def image_files(folder):
    return sorted(
        (path for path in folder.iterdir() if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS),
        key=natural_key,
    )


def import_stories(source):
    for folder in source.iterdir():
        if not folder.is_dir() or folder.name.startswith("."):
            continue
        target = STORIES / folder.name
        target.mkdir(parents=True, exist_ok=True)
        for image in image_files(folder):
            destination = target / image.name
            if not destination.exists() or image.stat().st_mtime_ns != destination.stat().st_mtime_ns or image.stat().st_size != destination.stat().st_size:
                shutil.copy2(image, destination)


def write_manifest():
    groups = []
    for folder in sorted(STORIES.iterdir(), key=natural_key):
        if not folder.is_dir() or folder.name.startswith("."):
            continue
        images = image_files(folder)
        if not images:
            continue
        title = TITLES.get(folder.name, f"رشته‌استوری {folder.name}")
        groups.append({
            "groupTitle": title,
            "items": [
                {"src": image.relative_to(ROOT).as_posix(), "alt": title, "index": f"{number:02d}"}
                for number, image in enumerate(images, start=1)
            ],
        })
    content = json.dumps(groups, ensure_ascii=False, indent=2) + "\n"
    if not MANIFEST.exists() or MANIFEST.read_text(encoding="utf-8") != content:
        temporary = MANIFEST.with_suffix(".json.tmp")
        temporary.write_text(content, encoding="utf-8")
        temporary.replace(MANIFEST)
        print(f"Updated {len(groups)} story groups ({sum(len(group['items']) for group in groups)} images)", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, help="Optional folder containing story series to import")
    parser.add_argument("--watch", action="store_true", help="Continue importing new story files for the local preview")
    args = parser.parse_args()
    STORIES.mkdir(parents=True, exist_ok=True)
    if args.source and not args.source.is_dir():
        parser.error("The source folder does not exist")
    while True:
        if args.source and args.source.is_dir():
            import_stories(args.source)
        write_manifest()
        if not args.watch:
            return
        time.sleep(2)


if __name__ == "__main__":
    main()
