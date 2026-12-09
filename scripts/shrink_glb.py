"""Downscale the textures inside a .glb so the page does not ship 9 MB of PNG.

Usage: python3 -I scripts/shrink_glb.py in.glb out.glb [max_side]
Geometry is untouched. Textures with transparency stay PNG; opaque ones become JPEG.
"""
import io, json, struct, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
max_side = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
data = open(src, "rb").read()
jlen, _ = struct.unpack("<II", data[12:20])
j = json.loads(data[20:20 + jlen])
bpos = 20 + jlen
blen, _ = struct.unpack("<II", data[bpos:bpos + 8])
bin_ = data[bpos + 8:bpos + 8 + blen]

image_views = {im["bufferView"]: im for im in j.get("images", []) if "bufferView" in im}
chunks, offset = [], 0
for i, bv in enumerate(j["bufferViews"]):
    raw = bin_[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
    if i in image_views:
        im = Image.open(io.BytesIO(raw))
        im.load()
        if max(im.size) > max_side:
            k = max_side / max(im.size)
            im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
        out = io.BytesIO()
        has_alpha = im.mode in ("RGBA", "LA") and im.getchannel("A").getextrema()[0] < 255
        if has_alpha:
            im.convert("RGBA").save(out, "PNG", optimize=True)
            image_views[i]["mimeType"] = "image/png"
        else:
            im.convert("RGB").save(out, "JPEG", quality=82, optimize=True)
            image_views[i]["mimeType"] = "image/jpeg"
        raw = out.getvalue()
    pad = (-len(raw)) % 4
    bv["byteOffset"], bv["byteLength"] = offset, len(raw)
    chunks.append(raw + b"\0" * pad)
    offset += len(raw) + pad
new_bin = b"".join(chunks)
j["buffers"][0]["byteLength"] = len(new_bin)
jb = json.dumps(j, separators=(",", ":")).encode()
jb += b" " * ((-len(jb)) % 4)
total = 12 + 8 + len(jb) + 8 + len(new_bin)
with open(dst, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, total))
    f.write(struct.pack("<II", len(jb), 0x4E4F534A) + jb)
    f.write(struct.pack("<II", len(new_bin), 0x004E4942) + new_bin)
print(src, len(data), "->", dst, total)
