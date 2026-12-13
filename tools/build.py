#!/usr/bin/env python3
"""Tạo các trang tĩnh cho GitHub Pages từ mã Apps Script trong thư mục gas/.

    python3 tools/build.py

Đọc config.json (link Apps Script /exec) và gas/*.html, ghi ra:
  index.html      website giới thiệu (trang chủ cho khách)
  quan-tri.html   trang quản lý (đăng nhập nhân viên)
  dat-phong.html  trang khách tự đặt phòng
  goimon.html     trang khách gọi món qua QR
  version.json    số phiên bản, để trang đang mở biết có bản mới
"""
import json, os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAS = os.path.join(ROOT, 'gas')


def read(p):
    with open(os.path.join(GAS, p), encoding='utf-8') as f:
        return f.read()


def write(p, s):
    with open(os.path.join(ROOT, p), 'w', encoding='utf-8', newline='\n') as f:
        f.write(s)


def sub(s, old, new, name):
    if old not in s:
        sys.exit(f'Lỗi: không tìm thấy "{old[:60]}" trong {name}. File trong gas/ có thể đã đổi cấu trúc.')
    return s.replace(old, new, 1)


def js_str(v):
    return json.dumps(v).replace('/', '\\/')


def main():
    cfg = json.load(open(os.path.join(ROOT, 'config.json'), encoding='utf-8'))
    url = cfg['appUrl'].strip()
    if not re.match(r'^https://script\.google\.com/macros/s/[\w-]+/exec$', url):
        sys.exit('Lỗi: appUrl trong config.json phải có dạng https://script.google.com/macros/s/.../exec')
    m = re.search(r"const APP_VERSION = '([^']+)'", read('Code.gs'))
    if not m:
        sys.exit('Lỗi: không đọc được APP_VERSION trong gas/Code.gs')
    ver = m.group(1)
    css = read('Css.html')
    name = cfg.get('name', 'Hường Đỗ')
    theme = cfg.get('themeColor', '#0b4fb3')
    esc = html.escape

    def head(title, app=False):
        h = ('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
             f'<title>{esc(title)}</title><meta name="theme-color" content="{theme}">'
             '<link rel="icon" type="image/png" href="icon/icon-192.png">'
             '<link rel="apple-touch-icon" href="icon/apple-touch-icon.png">')
        if app:
            h += ('<link rel="manifest" href="manifest.webmanifest">'
                  '<meta name="apple-mobile-web-app-capable" content="yes">'
                  '<meta name="mobile-web-app-capable" content="yes">'
                  f'<meta name="apple-mobile-web-app-title" content="{esc(name)}">'
                  '<meta name="apple-mobile-web-app-status-bar-style" content="default">')
        return h

    # Trang quản lý
    a = read('App.html')
    a = sub(a, '<base target="_top">\n', '', 'App.html')
    a = sub(a, '<meta charset="utf-8">', '<meta charset="utf-8">' + head(name + ' · Quản lý', True), 'App.html')
    a = sub(a, "<?!= include('Css'); ?>", css, 'App.html')
    a = sub(a, "const STATIC_API = '';", 'const STATIC_API = ' + js_str(url) + ';', 'App.html')
    a = sub(a, "<?!= JSON.stringify(baseUrl).split('/').join('\\\\/') ?>", js_str(url), 'App.html')
    a = sub(a, "<?!= JSON.stringify(params.v || '') ?>", "''", 'App.html')
    a = sub(a, "<?!= JSON.stringify(appVer || '') ?>", json.dumps(ver), 'App.html')
    if '<?' in a:
        sys.exit('Lỗi: App.html còn thẻ mẫu <? ?> chưa thay')
    write('quan-tri.html', a)

    # Website giới thiệu (trang chủ)
    w = read('Web.html')
    w = sub(w, '<base target="_top">\n', '', 'Web.html')
    w = sub(w, '<meta charset="utf-8">', '<meta charset="utf-8">' + head(cfg.get('siteTitle', name + ' Hotel – Homestay')) + '<meta name="description" content="' + esc(cfg.get('siteDescription', 'Khách sạn, homestay và villa FLC Sầm Sơn – đặt phòng trực tuyến, xem phòng trống và giá.')) + '">', 'Web.html')
    w = sub(w, "const STATIC_API = '';", 'const STATIC_API = ' + js_str(url) + ';', 'Web.html')
    w = sub(w, "<?!= JSON.stringify(baseUrl).split('/').join('\\\\/') ?>", js_str(url), 'Web.html')
    if '<?' in w:
        sys.exit('Lỗi: Web.html còn thẻ mẫu <? ?> chưa thay')
    write('index.html', w)

    # Trang khách đặt phòng
    k = read('Khach.html')
    k = sub(k, '<base target="_top">\n', '', 'Khach.html')
    k = sub(k, '<meta charset="utf-8">', '<meta charset="utf-8">' + head('Đặt phòng · ' + name), 'Khach.html')
    k = sub(k, "<?!= include('Css'); ?>", css, 'Khach.html')
    k = sub(k, "const STATIC_API = '';", 'const STATIC_API = ' + js_str(url) + ';', 'Khach.html')
    k = sub(k, "<?!= JSON.stringify(params) ?>", 'null', 'Khach.html')
    k = sub(k, "<?!= JSON.stringify(baseUrl).split('/').join('\\\\/') ?>", js_str(url), 'Khach.html')
    if '<?' in k:
        sys.exit('Lỗi: Khach.html còn thẻ mẫu <? ?> chưa thay')
    write('dat-phong.html', k)

    # Trang gọi món
    g = read('Menu.html')
    g = sub(g, '<base target="_top">', '', 'Menu.html')
    g = sub(g, '<meta charset="utf-8">', '<meta charset="utf-8">' + head('Gọi món · ' + name), 'Menu.html')
    g = sub(g, "const STATIC_APP = '';", 'const STATIC_APP = ' + json.dumps(url) + ';', 'Menu.html')
    g = sub(g, "<?!= JSON.stringify(appVer || '') ?>", json.dumps(ver), 'Menu.html')
    g = sub(g, '<?!= JSON.stringify(params) ?>', 'null', 'Menu.html')
    if '<?' in g:
        sys.exit('Lỗi: Menu.html còn thẻ mẫu <? ?> chưa thay')
    write('goimon.html', g)

    write('version.json', json.dumps({'version': ver}, ensure_ascii=False) + '\n')
    write('manifest.webmanifest', json.dumps({
        'name': cfg.get('fullName', name), 'short_name': name, 'lang': 'vi',
        'start_url': 'quan-tri.html', 'scope': './', 'display': 'standalone',
        'background_color': '#f3f6fc', 'theme_color': theme,
        'icons': [
            {'src': 'icon/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icon/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icon/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
        ],
    }, ensure_ascii=False, indent=2) + '\n')
    print('Đã tạo index.html, quan-tri.html, dat-phong.html, goimon.html, version.json, manifest.webmanifest · phiên bản', ver)


if __name__ == '__main__':
    main()
