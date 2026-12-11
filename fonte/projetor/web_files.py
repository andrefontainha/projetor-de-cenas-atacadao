# Variant of the built page with the 3D models (GLB) as files of their own, loaded by fetch()
# instead of ~9,6 MB of base64 inside the HTML. Artifacts serve no .glb, so each model is a base64 .txt file. Usage: python3 web_files.py <built.html> <out_dir>
import sys, re, base64, os
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
os.makedirs(os.path.join(out, 'glb'), exist_ok=True)
def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:70], s.count(old)); s = s.replace(old, new)
for k in ('alta', 'baixa'):
    m = re.search(r'(<script type="text/plain" id="glb-%s">)([^<]*)(</script>)' % k, s)
    open(os.path.join(out, 'glb', k + '.txt'), 'w').write(m.group(2).strip())
    s = s[:m.start(2)] + s[m.end(2):]
m = re.search(r'const LOJA_GLB = "([^"]*)"', s)
open(os.path.join(out, 'glb', 'loja.txt'), 'w').write(m.group(1))
s = s[:m.start(1)] + s[m.end(1):]
rep("const parse = id => new Promise((res, rej) => loader.parse(bytesOf(id), '', g => res(g.scene), rej));",
    "const glbFile = n => fetch('glb/' + n + '.txt').then(r => { if (!r.ok) throw new Error('glb ' + n + ' ' + r.status); return r.text(); }).then(t => { const bin = atob(t.trim()), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; });\n"
    "const parse = id => glbFile(id.replace('glb-', '')).then(buf => new Promise((res, rej) => loader.parse(buf, '', g => res(g.scene), rej)));")
rep("  const bin = atob(LOJA_GLB); const u8 = new Uint8Array(bin.length);\n  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);\n  loader.parse(u8.buffer, '', g => {",
    "  glbFile('loja').then(buf => loader.parse(buf, '', g => {")
rep("  }, e => { console.error(e); });\n}", "  }, e => { console.error(e); })).catch(e => console.error(e));\n}")
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(s)
print('ok', len(s), sorted((f, os.path.getsize(os.path.join(out, 'glb', f))) for f in os.listdir(os.path.join(out, 'glb'))))
