"""ลบวิดีโอ/Reel ออกจากเพจคลินิก: python tools/delete_video.py <video_id> [<video_id> ...]
พิมพ์ข้อมูลวิดีโอก่อนลบ แล้วลบผ่าน Graph API ด้วย Page token (ไม่พิมพ์ token) — ใช้กับ .github/workflows/facebook-delete-video.yml"""
import json, os, sys, requests
G = "https://graph.facebook.com/v21.0"; tok = os.environ["FB_PAGE_TOKEN"]
fail = 0
for vid in sys.argv[1:]:
    info = requests.get(f"{G}/{vid}", params={"fields": "created_time,length,permalink_url,description", "access_token": tok}, timeout=60).json()
    print(f"== {vid}: {json.dumps(info, ensure_ascii=False)[:600]}")
    r = requests.delete(f"{G}/{vid}", params={"access_token": tok}, timeout=60)
    print(f"DELETE {vid} -> HTTP {r.status_code} {r.text[:300]}")
    if r.status_code >= 400 or not r.json().get("success"):
        fail = 1
sys.exit(fail)
