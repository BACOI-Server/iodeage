#!/usr/bin/env python3
"""VideoObject JSON-LD 검증기 (이오대게 사이트)

- 모든 HTML 파일의 <script type="application/ld+json"> 블록을 JSON 파싱
- VideoObject 노드를 재귀적으로 전수 수집(@graph, subjectOf 등 중첩 포함)
- 필수 점검: thumbnailUrl 존재 + HTTP 200(이미지), uploadDate ISO-8601 + 시간대
- 사용: python3 tools/validate_video_structured_data.py [--offline]
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ISO_DT_TZ = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$"
)
DURATION = re.compile(r"^P(?=\d|T\d)(?:\d+Y)?(?:\d+M)?(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?(?:\d+S)?)?$")
SCRIPT_RE = re.compile(
    r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', re.S | re.I
)


def walk(node, path, found):
    """VideoObject 노드를 재귀적으로 수집한다."""
    if isinstance(node, dict):
        types = node.get("@type")
        types = types if isinstance(types, list) else [types]
        if "VideoObject" in types:
            found.append((path, node))
        for key, value in node.items():
            walk(value, f"{path}.{key}", found)
    elif isinstance(node, list):
        for i, value in enumerate(node):
            walk(value, f"{path}[{i}]", found)


def http_status(url, offline):
    if offline:
        return "SKIP"
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "Mozilla/5.0 (validator)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            ctype = resp.headers.get("Content-Type", "")
            body = resp.read()
            ok = resp.status == 200 and ctype.startswith("image/") and len(body) > 1000
            return f"{resp.status} {ctype} {len(body)}B" + ("" if ok else "  <-- NOT A VALID IMAGE")
    except Exception as exc:  # noqa: BLE001
        return f"ERROR {exc}"


def main():
    offline = "--offline" in sys.argv
    errors, checked, videos = [], 0, 0
    for html in sorted(ROOT.rglob("*.html")):
        if ".git" in html.parts:
            continue
        text = html.read_text(encoding="utf-8")
        blocks = SCRIPT_RE.findall(text)
        if not blocks:
            continue
        for bi, block in enumerate(blocks):
            checked += 1
            try:
                data = json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(f"{html.relative_to(ROOT)} block#{bi}: JSON 파싱 실패 - {exc}")
                continue
            found = []
            walk(data, "$", found)
            for path, node in found:
                videos += 1
                label = f"{html.relative_to(ROOT)} {path}"
                thumb = node.get("thumbnailUrl")
                thumb_list = thumb if isinstance(thumb, list) else ([thumb] if thumb else [])
                if not thumb_list:
                    errors.append(f"{label}: thumbnailUrl 누락")
                for t in thumb_list:
                    status = http_status(t, offline)
                    print(f"  thumbnailUrl {t} -> {status}")
                    if status != "SKIP" and not status.startswith("200 image/"):
                        errors.append(f"{label}: thumbnailUrl 접근 실패 ({status})")
                upload = node.get("uploadDate")
                if not upload:
                    errors.append(f"{label}: uploadDate 누락")
                elif not ISO_DT_TZ.match(str(upload)):
                    errors.append(f"{label}: uploadDate 형식 오류/시간대 누락 -> {upload!r}")
                dur = node.get("duration")
                if dur and not DURATION.match(str(dur)):
                    errors.append(f"{label}: duration 형식 오류 -> {dur!r}")
                if not (node.get("contentUrl") or node.get("embedUrl")):
                    errors.append(f"{label}: contentUrl/embedUrl 모두 없음")
                print(f"[VideoObject] {label}: uploadDate={upload} thumbnailUrl={thumb}")

    print(f"\nHTML/JSON-LD 블록 {checked}개 검사, VideoObject {videos}개 발견")
    if errors:
        print("실패:")
        for e in errors:
            print(" -", e)
        return 1
    print("통과: VideoObject 필수 항목·형식·썸네일 접근성 모두 정상")
    return 0


if __name__ == "__main__":
    sys.exit(main())
