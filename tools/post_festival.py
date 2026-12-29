"""
โพสต์ภาพวันเทศกาลลงเพจคลินิกตาม festivals/calendar.json (เวลาไทย)
ทุกวันจะดูว่ามีเทศกาลใน AHEAD_DAYS วันข้างหน้าไหม ถ้ามีก็ส่งไป "ตั้งเวลา" ไว้กับ Facebook ให้ขึ้นตรงเวลาเอง
กันโพสต์ซ้ำ 2 ชั้น: festivals/posted.json และเทียบแคปชั่นกับโพสต์/คิวจริงบนเพจ
DRY_RUN=1 = ตรวจอย่างเดียว ไม่ส่งอะไร
"""
import json, os, sys
from datetime import datetime, timedelta, timezone
import requests
sys.path.insert(0, os.path.dirname(__file__))
from post_reel import GRAPH, FBError, check, summary

TH = timezone(timedelta(hours=7))
AHEAD_DAYS = 14
LOG = "festivals/posted.json"


def norm(s):
    return "".join((s or "").split())


def on_page(page, token, caption, since):
    """คืน id ถ้าแคปชั่นนี้อยู่ในคิวหรือโพสต์ไปแล้ว"""
    key = norm(caption)[:150]
    for edge, extra in (("scheduled_posts", {}), ("published_posts", {"since": since})):
        url, params = f"{GRAPH}/{page}/{edge}", {"fields": "id,message", "limit": 100, "access_token": token, **extra}
        for _ in range(5):
            d = check(requests.get(url, params=params, timeout=60), f"อ่าน {edge}")
            for p in d.get("data", []):
                if norm(p.get("message"))[:150] == key:
                    return p["id"]
            url, params = d.get("paging", {}).get("next"), None
            if not url:
                break
    return None


def send(page, token, img, caption, when):
    now = datetime.now(TH)
    scheduled = when > now + timedelta(minutes=15)
    data = {"published": "false", "access_token": token}
    if scheduled:
        data["temporary"] = "true"
    with open(img, "rb") as fh:
        photo = check(requests.post(f"{GRAPH}/{page}/photos", data=data, files={"source": fh}, timeout=180), "อัปโหลดรูป")["id"]
    post = {"message": caption, "attached_media[0]": json.dumps({"media_fbid": photo}), "access_token": token}
    if scheduled:
        post.update(published="false", scheduled_publish_time=int(when.timestamp()), unpublished_content_type="SCHEDULED")
    pid = check(requests.post(f"{GRAPH}/{page}/feed", data=post, timeout=120), "สร้างโพสต์")["id"]
    return pid, "scheduled" if scheduled else "published"


def main():
    dry = os.environ.get("DRY_RUN") == "1"
    page, token = os.environ.get("FB_PAGE_ID", "").strip(), os.environ.get("FB_PAGE_TOKEN", "").strip()
    log = json.load(open(LOG, encoding="utf-8")) if os.path.exists(LOG) else {}
    now, failed = datetime.now(TH), False
    for f in json.load(open("festivals/calendar.json", encoding="utf-8")):
        when = datetime.strptime(f"{f['date']} {f['time']}", "%Y-%m-%d %H:%M").replace(tzinfo=TH)
        key = f"{f['date']}-{f['slug']}"
        img, cap = f"festivals/images/{f['slug']}.jpg", f"festivals/captions/{f['slug']}.txt"
        caption = open(cap, encoding="utf-8").read().strip()
        assert os.path.exists(img), img
        # เลยวันไปแล้วไม่โพสต์ย้อนหลัง
        if key in log or when.date() < now.date() or when > now + timedelta(days=AHEAD_DAYS):
            continue
        if dry:
            print(f"[dry-run] {f['name']} -> {when:%Y-%m-%d %H:%M} ({len(caption)} ตัวอักษร)")
            continue
        try:
            pid = on_page(page, token, caption, int((now - timedelta(days=20)).timestamp()))
            state = "found"
            if not pid:
                pid, state = send(page, token, img, caption, when)
            log[key] = {"id": pid, "state": state, "publish_at": when.isoformat(), "sent_at": now.isoformat(timespec="seconds")}
            with open(LOG, "w", encoding="utf-8") as fh:
                json.dump(log, fh, ensure_ascii=False, indent=1)
            print(f"{f['name']}: {state} {pid} ขึ้นเพจ {when:%Y-%m-%d %H:%M}")
            summary(f"{f['name']}: {state} ขึ้นเพจ {when:%Y-%m-%d %H:%M}")
        except (FBError, requests.RequestException) as e:
            msg = str(e).replace(token, "***") if token else str(e)
            print(f"::error::{f['name']}: {msg}")
            summary(f"{f['name']} ไม่สำเร็จ: {msg}")
            failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
