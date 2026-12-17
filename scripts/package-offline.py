"""Bundle a tested offline build with its notices, keeping player data out."""
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import shutil
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OFFLINE = ROOT / "offline"
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
HISTORY = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
RELEASE = re.search(r"^## \[v" + re.escape(VERSION) + r"\].*?(\d{4}-\d{2}-\d{2})$", HISTORY, re.M)
RELEASE_DATE = date.fromisoformat(RELEASE[1]) if RELEASE else date.today()
SOURCE = f"https://github.com/xchangee/apu-wardrobe/blob/v{VERSION}/"
GAME_FILES = ["index.html", "apu-wardrobe.html", "beat-show.html", "cloud-post.html"]
NOTICES = ["LICENSE", "ASSETS.md", "THIRD_PARTY_NOTICES.md", "src/wardrobe/textiles/SOURCES.md"]
NOTICES += [p.relative_to(ROOT).as_posix() for p in sorted((ROOT / "licenses").glob("*.txt"))]
GUIDE = f"""小阿噗游乐场 · Apu Wardrobe v{VERSION}

完整解压，用支持 WebGL 2 的桌面浏览器打开 index.html 选择游戏。
每款游戏也可以单独打开。用浏览器的返回按钮回到合集。

beat-show.html      节拍秀     D F J K 或触摸音轨，金色音符触发换装。
apu-wardrobe.html   3D 衣橱    点选试穿，拖动旋转，双击复位。
cloud-post.html     云朵邮局   方向键移动，空格跳跃，Shift 冲刺。

三款游戏各自保存在当前浏览器。浏览器可能限制本地文件存储。
移动文件或清理浏览器数据前，可在邮局的「个人档案 → 切换存档」备份。
项目代码和文字说明采用 MIT。角色、美术和音乐另见 ASSETS.md。

Unzip the entire folder and open index.html in a desktop browser with WebGL 2.
Each game HTML also works on its own. The game interface is in Simplified Chinese.
Press D F J K to play Beat Show. Drag Apu to rotate in the wardrobe.
Use the arrow keys, Space and Shift to move, jump and dash in Cloud Post.
Local progress depends on browser storage. Back up Cloud Post before moving files.
MIT covers code and documentation. See ASSETS.md for artwork and music.

https://github.com/xchangee/apu-wardrobe
"""


def entry(name):
    # A fixed date, Unix permissions and stable ordering keep archives reproducible.
    info = ZipInfo("apu-wardrobe/" + name, (*RELEASE_DATE.timetuple()[:3], 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    info.compress_type = ZIP_DEFLATED
    return info


def notice(name):
    data = (ROOT / name).read_bytes()
    if name not in ("ASSETS.md", "THIRD_PARTY_NOTICES.md"):
        return data

    def online(match):
        target = match.group(1)
        if target.startswith("https://") or target in NOTICES:
            return match.group(0)
        return "](" + SOURCE + target + ")"

    return re.sub(r"\]\(([^)]+)\)", online, data.decode("utf-8")).encode("utf-8")


def package():
    if not all((OFFLINE / f).is_file() for f in GAME_FILES):
        raise SystemExit("Run npm run build:offline first.")
    with tempfile.TemporaryDirectory(dir=OFFLINE) as stage:
        archive = Path(stage) / "apu-wardrobe-offline.zip"
        with ZipFile(archive, "w") as out:
            out.writestr(entry("Readme.txt"), GUIDE.replace("\n", "\r\n").encode("utf-8-sig"))
            for name in NOTICES:
                out.writestr(entry(name), notice(name))
            for name in GAME_FILES:
                with (OFFLINE / name).open("rb") as src, out.open(entry(name), "w") as dest:
                    shutil.copyfileobj(src, dest, 1024 * 1024)
        with ZipFile(archive) as packed:
            bad = packed.testzip()
            if bad:
                raise ValueError("Corrupt archive entry " + bad)
        digest = hashlib.sha256()
        with archive.open("rb") as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(block)
        checks = Path(stage) / "SHA256SUMS"
        checks.write_bytes(f"{digest.hexdigest()}  {archive.name}\n".encode("ascii"))
        archive.replace(OFFLINE / archive.name)
        checks.replace(OFFLINE / checks.name)
        print(digest.hexdigest(), OFFLINE / archive.name)


if __name__ == "__main__":
    package()
