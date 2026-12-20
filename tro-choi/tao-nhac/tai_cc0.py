# Tải nhạc và hiệu ứng CC0 từ OpenGameArt vào nhac-goc/cc0/<mã bài>/ (ngoài git). Chỉ nhận bài có giấy phép CC0.
# python -X utf8 tao-nhac/tai_cc0.py
import html, io, json, os, re, urllib.parse, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nhac-goc', 'cc0'); OGA = 'https://opengameart.org/'
LAY = {   # mã bài: mẫu tên tệp cần lấy
 'medieval-battle': r'\.wav$', 'medieval-victory-theme': r'\.wav$', 'medieval-defeat-theme': r'\.wav$', 'medieval-market-day': r'^Loop.*\.wav$', 'medieval-exploration': r'\.mp3$', 'medieval-the-old-tower-inn': r'\.wav$', 'medieval-rejoicing': r'\.wav$', 'medieval-harvest-season': r'\.wav$',
 'battle-theme-a': '.', 'boss-battle-theme': '.', 'boss-battle-music': '.', 'chill-lofi-inspired': r'\.ogg$', 'town-theme-rpg': '.',
 'interface-sounds': '.', '54-casino-sound-effects-cards-dice-chips': '.', '50-rpg-sound-effects': '.', '85-short-music-jingles': '.', '80-cc0-rpg-sfx': '.', '100-cc0-metal-and-wood-sfx': '.', '50-cc0-sci-fi-sfx': '.', 'magic-spell-sfx': '.', 'level-up-power-up-coin-get-13-sounds': '.', '20-sword-sound-effects-attacks-and-clashes': '.', 'pleasing-bell-sound-effect': '.', 'fantasy-sound-effects-tinysized-sfx': '.', 'ice-spells': '.', 'freeze-spell-0': '.', '75-cc0-breaking-falling-hit-sfx': '.', 'fantasy-weapons-and-apparel-sfx-library': '.', 'loopable-dungeon-ambience': '.', 'forest-ambience': '.', '7-assorted-sound-effects-menu-level-up': '.',
}
def lay(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=180).read()
def bai(k):
    t = lay(OGA + 'content/' + k).decode('utf8', 'ignore'); gp = sorted(set(re.findall(r"license-name'?\"?>([^<]+)<", t)))
    if gp != ['CC0']: return k, None, f'BỎ QUA, giấy phép {gp}'
    tg = re.search(r'field-name-author-submitter.*?/users/[^"]*"[^>]*>([^<]+)', t, re.S); ten = re.search(r'<title>([^|<]+)', t); d = os.path.join(GOC, k); os.makedirs(d, exist_ok=True); n = 0
    for u in dict.fromkeys(html.unescape(x) for x in re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+\.(?:ogg|mp3|wav|zip))"', t)):
        f = os.path.basename(urllib.parse.unquote(u))
        if not re.search(LAY[k], f): continue
        p = os.path.join(d, re.sub(r'[^\w.\- ]', '_', f))
        if not os.path.exists(p): open(p, 'wb').write(lay(u))
        n += os.path.getsize(p)
        if p.endswith('.zip'):
            with zipfile.ZipFile(p) as z:
                for i in z.infolist():
                    b = os.path.basename(i.filename)
                    if not i.is_dir() and '__MACOSX' not in i.filename and re.search(r'\.(wav|ogg|mp3|flac)$', b, re.I): open(os.path.join(d, re.sub(r'[^\w.\- ]', '_', b)), 'wb').write(z.read(i))
    return k, dict(ten=html.unescape(ten[1]).strip(), tac_gia=html.unescape(tg[1]), giay_phep='CC0 1.0', nguon=OGA + 'content/' + k), f'{n / 1e6:.1f} MB, {len(os.listdir(d))} tệp'
if __name__ == '__main__':
    ng = {}
    with ThreadPoolExecutor(6) as ex:
        for k, t, m in ex.map(bai, LAY): print(k, '|', t and t['tac_gia'], '|', m, flush=True); t and ng.update({k: t})
    json.dump(ng, open(os.path.join(GOC, 'nguon.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
