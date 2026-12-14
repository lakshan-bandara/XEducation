import http.server
import json
import os
import time
import urllib.parse
from email.parser import BytesParser
from email.policy import default
import boto3

PORT = 4500
ARTICLES_PATH = os.path.join(os.path.dirname(__file__), "..", "r2-content", "articles.json")
BOOKMARKS_PATH = os.path.join(os.path.dirname(__file__), "..", "r2-content", "video_bookmarks.json")
R2_ENDPOINT = "https://fbb1960272d7e935159df1cde6158481.r2.cloudflarestorage.com"
R2_ACCESS_KEY = "5d6e5c3b06b0203ddb6ae7fb5966a53e"
R2_SECRET_KEY = "f621699c31ec121869b61a55723a7fc55b6d82059985e7d466db78ff3bc1fc8e"
R2_PUBLIC_URL = "https://pub-7f6200701c654babb1820cdceb63b919.r2.dev"
BUCKET = "x-education"

s3 = boto3.client(
    "s3",
    endpoint_url=R2_ENDPOINT,
    aws_access_key_id=R2_ACCESS_KEY,
    aws_secret_access_key=R2_SECRET_KEY,
    region_name="auto",
)

HTML_PAGE = """<!DOCTYPE html>
<html lang="si">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>XEducation Admin Panel</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f4f7f8; margin: 0; padding: 24px; color: #1a1c1e; }
    .container { max-width: 1080px; margin: auto; background: #fff; padding: 24px; border-radius: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    h1 { color: #006D77; margin-top: 0; }
    label { display: block; font-weight: 600; margin-top: 14px; margin-bottom: 6px; }
    input[type="text"], select, textarea { width: 100%; padding: 10px; border: 1px solid #d0d7de; border-radius: 8px; font-size: 14px; box-sizing: border-box; }
    textarea { min-height: 160px; resize: vertical; }
    .row { display: flex; align-items: center; gap: 8px; margin-top: 14px; }
    button { background: #006D77; color: #fff; border: none; padding: 12px 20px; border-radius: 10px; font-size: 15px; font-weight: bold; cursor: pointer; margin-top: 18px; width: 100%; }
    button:hover { background: #00565e; }
    .msg { padding: 12px; border-radius: 8px; margin-bottom: 16px; background: #d4edda; color: #155724; font-weight: 600; }
    .list { margin-top: 28px; border-top: 1px solid #eee; padding-top: 16px; }
    .item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
    .del-btn { background: #b3261e; width: auto; margin: 0; padding: 6px 12px; font-size: 12px; }
    .edit-btn { background: #3D5A80; width: auto; margin: 0; padding: 6px 12px; font-size: 12px; text-decoration: none; color: #fff; border-radius: 10px; font-weight: bold; }
    .actions { display: flex; gap: 6px; align-items: center; }
    .tabs { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 12px; }
    .tab { padding: 8px 16px; border-radius: 8px; text-decoration: none; font-weight: bold; color: #555; background: #f0f2f5; }
    .tab.active { background: #006D77; color: #fff; }
    .v-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; margin-top: 14px; }
    .v-card { border: 1px solid #e0e6ed; border-radius: 12px; padding: 12px; background: #fafafa; }
    .v-card video { width: 100%; height: 210px; border-radius: 8px; background: #000; object-fit: contain; }
  </style>
</head>
<body>
  <div class="container">
    <h1>XEducation Admin Panel</h1>
    <div class="tabs">
      <a href="/" class="tab __TAB_ART__">ලිපි (Articles)</a>
      <a href="/videos" class="tab __TAB_VID__">වීඩියෝ (Videos)</a>
    </div>
    __MSG__
    __BODY__
    <form method="POST" action="/add" enctype="multipart/form-data">
      <input type="hidden" name="edit_id" value="__EDIT_ID__" />
      <label>මාතෘකාව (Title)</label>
      <input type="text" name="title" required value="__TITLE__" placeholder="ලිපියේ මාතෘකාව..." />

      <label>කාණ්ඩය (Category)</label>
      <select name="category">
        __CAT_OPTIONS__
      </select>

      <label>කෙටි හැඳින්වීම (Summary)</label>
      <input type="text" name="summary" required value="__SUMMARY__" placeholder="පේළි 1-2ක කෙටි හැඳින්වීමක්..." />

      <label>සම්පූර්ණ ලිපිය (Content)</label>
      <textarea name="content" required placeholder="ඔයාගේ ලිපිය මෙතන paste කරන්න (Enter ගහලා ඡේද වෙන් කරන්න)...">__CONTENT__</textarea>

      <label>Poster Image (Optional — වෙනස් කරන්න ඕනෙ නම් විතරක් select කරන්න)</label>
      __CUR_IMG__
      <input type="file" name="image" accept="image/*" />

      <div class="row">
        <input type="checkbox" id="sens" name="isSensitive" value="1" __SENS_CHECKED__ />
        <label for="sens" style="margin:0;">18+ අවවාදාත්මක Popup එක පෙන්වන්න (Sensitive)</label>
      </div>

      <button type="submit">__BTN_TEXT__</button>
    </form>

    <div class="list">
      <h3>දැනට ඇති ලිපි (__COUNT__)</h3>
      __LIST__
    </div>
  </div>
</body>
</html>
"""

def load_bookmarks():
    if os.path.exists(BOOKMARKS_PATH):
        with open(BOOKMARKS_PATH, "r", encoding="utf-8") as f:
            return set(json.load(f))
    return set()

def save_bookmarks(bms):
    with open(BOOKMARKS_PATH, "w", encoding="utf-8") as f:
        json.dump(list(bms), f, ensure_ascii=False, indent=2)

def load_data():
    with open(ARTICLES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def save_and_upload(data):
    with open(ARTICLES_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    s3.upload_file(ARTICLES_PATH, BUCKET, "articles.json", ExtraArgs={"ContentType": "application/json"})

class AdminHandler(http.server.BaseHTTPRequestHandler):
    def render_videos(self, msg="", page_num=1, only_bookmarks=False):
        import html as html_lib
        resp = s3.list_objects_v2(Bucket=BUCKET, Prefix="videos/")
        objs = [o for o in resp.get("Contents", []) if o["Key"].endswith((".mp4", ".mov", ".webm"))]
        bookmarks = load_bookmarks()
        if only_bookmarks:
            objs = [o for o in objs if o["Key"] in bookmarks]
        per_page = 12
        total = len(objs)
        start = (page_num - 1) * per_page
        page_objs = objs[start : start + per_page]
        cards = ""
        for o in page_objs:
            key = o["Key"]
            url = f"{R2_PUBLIC_URL}/{key}"
            size_mb = round(o["Size"] / (1024 * 1024), 1)
            is_bm = key in bookmarks
            bm_label = "⭐ Bookmarked" if is_bm else "☆ Bookmark"
            bm_bg = "#ed6c02" if is_bm else "#6c757d"
            cards += f'''<div class="v-card">
              <video src="{html_lib.escape(url)}#t=0.5" preload="metadata" onmouseenter="this.controls=true" onmouseleave="this.controls=false"></video>
              <div style="margin:8px 0;font-size:12px;word-break:break-all;"><strong>{html_lib.escape(key.replace("videos/", ""))}</strong><br><small>{size_mb} MB</small></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <form method="POST" action="/toggle-bookmark" style="margin:0;flex:1;">
                  <input type="hidden" name="key" value="{html_lib.escape(key)}" />
                  <input type="hidden" name="page" value="{page_num}" />
                  <input type="hidden" name="bm" value="{1 if only_bookmarks else 0}" />
                  <button type="submit" style="width:100%;margin:0;padding:6px 8px;font-size:12px;background:{bm_bg};">{bm_label}</button>
                </form>
                <button type="button" class="edit-btn" style="flex:1;border:none;cursor:pointer;" onclick="navigator.clipboard.writeText('{html_lib.escape(url)}');this.innerText='Copied!';setTimeout(()=>this.innerText='Copy Link',1500);">Copy Link</button>
                <form method="POST" action="/delete-video" style="margin:0;flex:1;">
                  <input type="hidden" name="key" value="{html_lib.escape(key)}" />
                  <button type="submit" class="del-btn" style="width:100%;">Delete</button>
                </form>
              </div>
            </div>'''
        bm_param = "&bm=1" if only_bookmarks else ""
        nav = '<div style="display:flex;gap:10px;margin-top:18px;justify-content:center;">'
        if page_num > 1:
            nav += f'<a href="/videos?page={page_num - 1}{bm_param}" class="edit-btn">⬅️ Previous</a>'
        if start + per_page < total:
            nav += f'<a href="/videos?page={page_num + 1}{bm_param}" class="edit-btn">Next ➡️</a>'
        nav += "</div>"
        filter_bar = f'''<div style="display:flex;gap:8px;margin-bottom:14px;">
          <a href="/videos" class="tab {"active" if not only_bookmarks else ""}">සියලුම වීඩියෝ</a>
          <a href="/videos?bm=1" class="tab {"active" if only_bookmarks else ""}">⭐ Bookmarks ({len(bookmarks)})</a>
        </div>'''
        body = f'{filter_bar}<h3>R2 හි ඇති වීඩියෝ ({total}) — පිටුව {page_num}</h3><div class="v-grid">{cards or "<p>වීඩියෝ නැත.</p>"}</div>{nav}'
        msg_html = f'<div class="msg">{html_lib.escape(msg)}</div>' if msg else ""
        page = (
            HTML_PAGE.split("__BODY__")[0]
            .replace("__TAB_ART__", "")
            .replace("__TAB_VID__", "active")
            .replace("__MSG__", msg_html)
            + body
            + "</div></body></html>"
        )
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(page.encode("utf-8"))

    def render(self, msg="", edit_article=None):
        import html as html_lib
        data = load_data()
        articles = data.get("articles", [])
        msg_html = f'<div class="msg">{msg}</div>' if msg else ""
        items_html = ""
        for a in reversed(articles):
            thumb = (
                f'<img src="{html_lib.escape(a["imageUrl"])}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;margin-right:12px;background:#eee;" />'
                if a.get("imageUrl")
                else '<div style="width:48px;height:48px;border-radius:8px;margin-right:12px;background:#eaecef;display:flex;align-items:center;justify-content:center;font-size:11px;color:#888;">No Img</div>'
            )
            items_html += f'''<div class="item">
              <div style="display:flex;align-items:center;flex:1;padding-right:10px;">
                {thumb}
                <div><strong>{html_lib.escape(a["title"])}</strong><br><small style="color:#666;">{html_lib.escape(a["category"])}</small></div>
              </div>
              <div class="actions">
                <a href="/?edit={a["id"]}" class="edit-btn">Edit</a>
                <form method="POST" action="/delete" style="margin:0;">
                  <input type="hidden" name="id" value="{a["id"]}" />
                  <button type="submit" class="del-btn">Delete</button>
                </form>
              </div>
            </div>'''
        cats = ["මූලික දැනුම", "සෞඛ්‍යය", "නීති සහ අයිතිවාසිකම්", "මානසික සෞඛ්‍යය", "සමාජ දැනුවත්වීම", "උපකාරක සේවා"]
        cur_cat = edit_article["category"] if edit_article else cats[0]
        cat_opts = "".join(
            f'<option value="{c}" {"selected" if c == cur_cat else ""}>{c}</option>' for c in cats
        )
        cur_img_html = (
            f'<div style="margin-bottom:8px;"><img src="{html_lib.escape(edit_article["imageUrl"])}" style="max-width:220px;max-height:140px;border-radius:10px;border:1px solid #ddd;" /></div>'
            if (edit_article and edit_article.get("imageUrl"))
            else ""
        )
        page = (
            HTML_PAGE.replace("__TAB_ART__", "active")
            .replace("__TAB_VID__", "")
            .replace("__BODY__", "")
            .replace("__MSG__", msg_html)
            .replace("__COUNT__", str(len(articles)))
            .replace("__LIST__", items_html)
            .replace("__EDIT_ID__", edit_article["id"] if edit_article else "")
            .replace("__TITLE__", html_lib.escape(edit_article["title"]) if edit_article else "")
            .replace("__SUMMARY__", html_lib.escape(edit_article["summary"]) if edit_article else "")
            .replace("__CONTENT__", html_lib.escape(edit_article["content"]) if edit_article else "")
            .replace("__CAT_OPTIONS__", cat_opts)
            .replace("__CUR_IMG__", cur_img_html)
            .replace("__SENS_CHECKED__", "checked" if (edit_article and edit_article.get("isSensitive")) else "")
            .replace("__BTN_TEXT__", "Update & Upload to Cloudflare R2" if edit_article else "Submit & Upload to Cloudflare R2")
        )
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(page.encode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        msg = qs.get("msg", [""])[0]
        if parsed.path == "/videos":
            page_num = int(qs.get("page", ["1"])[0])
            only_bm = qs.get("bm", ["0"])[0] == "1"
            self.render_videos(msg=msg, page_num=page_num, only_bookmarks=only_bm)
            return
        edit_id = qs.get("edit", [None])[0]
        edit_article = None
        if edit_id:
            data = load_data()
            edit_article = next((a for a in data.get("articles", []) if a["id"] == edit_id), None)
        self.render(msg=msg, edit_article=edit_article)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(length)
        if self.path == "/add":
            ctype = self.headers.get("Content-Type", "")
            msg = BytesParser(policy=default).parsebytes(
                f"Content-Type: {ctype}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8") + raw_body
            )
            fields = {}
            image_bytes = None
            image_filename = None
            for part in msg.iter_parts():
                name = part.get_param("name", header="content-disposition")
                filename = part.get_filename()
                if filename:
                    data_bytes = part.get_payload(decode=True)
                    if data_bytes:
                        image_bytes = data_bytes
                        image_filename = filename
                elif name:
                    payload = part.get_payload(decode=True)
                    fields[name] = payload.decode("utf-8", errors="replace") if payload else ""

            edit_id = str(fields.get("edit_id", "")).strip()
            title = str(fields.get("title", "")).strip()
            category = str(fields.get("category", "මූලික දැනුම")).strip()
            summary = str(fields.get("summary", "")).strip()
            content = str(fields.get("content", "")).replace("\r\n", "\n").strip()
            is_sensitive = fields.get("isSensitive") == "1"

            image_url = None
            if image_bytes and image_filename:
                ext = os.path.splitext(image_filename)[1] or ".jpg"
                key = f"images/custom_{int(time.time())}{ext}"
                s3.put_object(Bucket=BUCKET, Key=key, Body=image_bytes, ContentType="image/jpeg")
                image_url = f"{R2_PUBLIC_URL}/{key}"

            data = load_data()
            if edit_id:
                for a in data["articles"]:
                    if a["id"] == edit_id:
                        a["title"] = title
                        a["category"] = category
                        a["summary"] = summary
                        a["content"] = content
                        a["readTimeMinutes"] = max(2, len(content) // 600)
                        if image_url:
                            a["imageUrl"] = image_url
                        if is_sensitive:
                            a["isSensitive"] = True
                        else:
                            a.pop("isSensitive", None)
                        break
                save_and_upload(data)
                self.send_response(303)
                self.send_header("Location", "/?msg=" + urllib.parse.quote("✅ ලිපිය සාර්ථකව Update කර Cloudflare R2 එකට upload කළා!"))
                self.end_headers()
            else:
                new_article = {
                    "id": f"custom_{int(time.time())}",
                    "title": title,
                    "category": category,
                    "summary": summary,
                    "content": content,
                    "readTimeMinutes": max(2, len(content) // 600),
                }
                if image_url:
                    new_article["imageUrl"] = image_url
                if is_sensitive:
                    new_article["isSensitive"] = True

                data["articles"].append(new_article)
                save_and_upload(data)
                self.send_response(303)
                self.send_header("Location", "/?msg=" + urllib.parse.quote("✅ ලිපිය සාර්ථකව Cloudflare R2 එකට upload කළා!"))
                self.end_headers()
        elif self.path == "/delete":
            params = urllib.parse.parse_qs(raw_body.decode("utf-8"))
            aid = params.get("id", [""])[0].strip()
            data = load_data()
            data["articles"] = [a for a in data.get("articles", []) if a["id"] != aid]
            save_and_upload(data)
            self.send_response(303)
            self.send_header("Location", "/?msg=" + urllib.parse.quote("🗑️ ලිපිය ඉවත් කර R2 update කළා!"))
            self.end_headers()
        elif self.path == "/delete-video":
            params = urllib.parse.parse_qs(raw_body.decode("utf-8"))
            key = params.get("key", [""])[0].strip()
            if key:
                s3.delete_object(Bucket=BUCKET, Key=key)
            self.send_response(303)
            self.send_header("Location", "/videos?msg=" + urllib.parse.quote("🗑️ වීඩියෝව R2 එකෙන් ඉවත් කළා!"))
            self.end_headers()
        elif self.path == "/toggle-bookmark":
            params = urllib.parse.parse_qs(raw_body.decode("utf-8"))
            key = params.get("key", [""])[0].strip()
            page_num = params.get("page", ["1"])[0]
            bm = params.get("bm", ["0"])[0]
            bms = load_bookmarks()
            if key in bms:
                bms.remove(key)
            elif key:
                bms.add(key)
            save_bookmarks(bms)
            self.send_response(303)
            self.send_header("Location", f"/videos?page={page_num}&bm={bm}")
            self.end_headers()

if __name__ == "__main__":
    print(f"XEducation Admin Panel running at http://localhost:{PORT}")
    http.server.HTTPServer(("localhost", PORT), AdminHandler).serve_forever()
