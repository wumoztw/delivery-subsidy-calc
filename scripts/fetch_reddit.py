#!/usr/bin/env python3
"""抓取 Reddit r/UberEatsDrivers 最新討論，經 Gemini 3.5 Flash-Lite 篩選並整理成 zh-TW，輸出 data/reddit_feed.json。

任何失敗都不會中斷：保留既有檔案（不存在則寫入預設備援資料）。
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "reddit_feed.json"
SUBREDDIT = "UberEatsDrivers"
JSON_URL = f"https://www.reddit.com/r/{SUBREDDIT}/new.json?limit=30"
RSS_URL = f"https://www.reddit.com/r/{SUBREDDIT}/new/.rss?limit=30"
USER_AGENT = "delivery-subsidy-calc/1.0 (https://github.com/wumoztw/delivery-subsidy-calc)"
GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_ENDPOINT = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
PICK = 12
TZ = timezone(timedelta(hours=8))
VALID_TAGS = {"演算法/接單", "收入/保底", "App異常", "經驗/避雷", "趨勢"}

FALLBACK = {
    "updatedAt": "",
    "source": "fallback",
    "subreddit": SUBREDDIT,
    "items": [
        {
            "title": "海外外送司機討論持續更新中",
            "origTitle": "r/UberEatsDrivers feed updating",
            "summary": "目前暫時無法取得最新討論，請稍後再回來查看或點擊下方連結前往 Reddit 原版瀏覽。",
            "url": f"https://www.reddit.com/r/{SUBREDDIT}/new/",
            "tag": "趨勢",
            "score": 0,
            "comments": 0,
            "date": "",
        }
    ],
}


def fetch_reddit_json():
    r = requests.get(JSON_URL, timeout=20, headers={"User-Agent": USER_AGENT})
    r.raise_for_status()
    children = r.json().get("data", {}).get("children", [])
    posts = []
    for c in children:
        d = c.get("data", {})
        if d.get("stickied"):
            continue
        title = (d.get("title") or "").strip()
        permalink = (d.get("permalink") or "").strip()
        url = f"https://www.reddit.com{permalink}" if permalink else (d.get("url") or "").strip()
        selftext = (d.get("selftext") or "").strip().replace("\n", " ")[:400]
        created_utc = d.get("created_utc")
        try:
            date = datetime.fromtimestamp(float(created_utc), tz=TZ).strftime("%Y-%m-%d")
        except (TypeError, ValueError):
            date = ""
        if title and url.startswith("http"):
            posts.append({
                "title": title,
                "body": selftext,
                "url": url,
                "score": int(d.get("score") or 0),
                "comments": int(d.get("num_comments") or 0),
                "date": date,
            })
    return posts


def fetch_reddit_rss():
    r = requests.get(RSS_URL, timeout=20, headers={"User-Agent": USER_AGENT})
    r.raise_for_status()
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    root = ET.fromstring(r.content)
    posts = []
    for entry in root.findall("atom:entry", ns):
        title = (entry.findtext("atom:title", default="", namespaces=ns) or "").strip()
        link_el = entry.find("atom:link", ns)
        url = (link_el.attrib.get("href", "") if link_el is not None else "").strip()
        updated = (entry.findtext("atom:updated", default="", namespaces=ns) or "").strip()
        content = (entry.findtext("atom:content", default="", namespaces=ns) or "").strip()
        body = re.sub(r"<[^>]+>", " ", content)
        body = re.sub(r"\s+", " ", body).strip()[:400]
        date = ""
        if updated:
            try:
                date = datetime.fromisoformat(updated.replace("Z", "+00:00")).astimezone(TZ).strftime("%Y-%m-%d")
            except ValueError:
                date = ""
        if title and url.startswith("http"):
            posts.append({
                "title": title,
                "body": body,
                "url": url,
                "score": 0,
                "comments": 0,
                "date": date,
            })
    return posts


def fetch_posts():
    try:
        posts = fetch_reddit_json()
        if posts:
            return posts
    except Exception as e:
        print(f"WARN: Reddit JSON 抓取失敗，嘗試 RSS 備援: {type(e).__name__}: {e}", file=sys.stderr)
    return fetch_reddit_rss()


def summarize(posts, api_key):
    lines = []
    for i, p in enumerate(posts, 1):
        body_part = f" | 內文摘要: {p['body']}" if p["body"] else ""
        lines.append(
            f"{i}. [{p['date']}] (讚:{p['score']}/留言:{p['comments']}) {p['title']}{body_part} | {p['url']}"
        )
    listing = "\n".join(lines)
    prompt = (
        f"以下是 Reddit 外送司機板 r/{SUBREDDIT} 最新討論貼文。"
        f"請過濾掉純圖片無內容、情緒發洩無參考價值或重複主題，挑選最多 {PICK} 則對台灣 Uber Eats 外送員有參考價值的討論，"
        "翻譯與摘要成台灣繁體中文（zh-TW）。\n"
        '只輸出 JSON 陣列，每個元素格式：'
        '{"title": "繁中標題", "origTitle": "英文原標題", "summary": "2句話以內的繁中重點摘要", '
        '"url": "原文網址（必須與列表一致）", '
        '"tag": "只能選其一：演算法/接單 | 收入/保底 | App異常 | 經驗/避雷 | 趨勢", '
        '"score": 原文讚數整數, "comments": 原文留言數整數, "date": "YYYY-MM-DD"}。\n'
        "不得輸出 JSON 以外的文字。\n\n" + listing
    )
    # Gemini 3.5 Flash-Lite 不支援自訂 temperature/top-K/top-P，僅保留 responseMimeType
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
        },
    }
    r = requests.post(
        f"{GEMINI_ENDPOINT}?key={api_key}",
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=60,
    )
    if not r.ok:
        print(f"Gemini API Error [{r.status_code}]: {r.text}", file=sys.stderr)
    r.raise_for_status()
    text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    m = re.search(r"\[.*\]", text, re.S)
    data = json.loads(m.group(0) if m else text)
    valid = {p["url"]: p for p in posts}
    out = []
    for d in data:
        url = str(d.get("url", "")).strip()
        title = str(d.get("title", "")).strip()
        summary = str(d.get("summary", "")).strip()
        if not title or not summary or not url.startswith("http"):
            continue
        src = valid.get(url, {})
        tag = str(d.get("tag") or "趨勢").strip()
        if tag not in VALID_TAGS:
            tag = "趨勢"
        out.append({
            "title": title,
            "origTitle": str(d.get("origTitle") or src.get("title", "")).strip(),
            "summary": summary,
            "url": url,
            "tag": tag,
            "score": int(src.get("score", d.get("score") or 0)),
            "comments": int(src.get("comments", d.get("comments") or 0)),
            "date": str(d.get("date") or src.get("date", "")).strip(),
        })
    if not out:
        raise ValueError("模型未回傳有效 Reddit 討論")
    return out[:PICK]


def write(payload):
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    try:
        if not api_key:
            raise RuntimeError("未設定 GEMINI_API_KEY")
        posts = fetch_posts()
        if not posts:
            raise RuntimeError("Reddit 無結果")
        items = summarize(posts, api_key)
        write({
            "updatedAt": datetime.now(TZ).isoformat(timespec="seconds"),
            "source": GEMINI_MODEL,
            "subreddit": SUBREDDIT,
            "items": items,
        })
        print(f"OK: 已寫入 {len(items)} 則 Reddit 討論")
    except Exception as e:
        print(f"WARN: {type(e).__name__}: {e}", file=sys.stderr)
        if not OUT.exists():
            fb = dict(FALLBACK, updatedAt=datetime.now(TZ).isoformat(timespec="seconds"))
            write(fb)
            print("已寫入預設備援資料", file=sys.stderr)
        else:
            print("維持既有 data/reddit_feed.json", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
