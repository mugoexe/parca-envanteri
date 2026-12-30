"""Gerçek arayüzden, örnek verili tek dosyalık önizleme üretir. Kayıtlara dokunmaz."""
import base64, json, pathlib, re
d = pathlib.Path(__file__).parent; W = d.parent / "web"; s = (W / "index.html").read_text()
B = [("k1", "Kutu 1", "Masa altı"), ("k2", "Kutu 2", "Dolap"), ("k3", "Kutu 3", "Yatak altı")]
P = [("Raspberry Pi 4", 1, "k1"), ("ESP32", 3, "k1"), ("Arduino Uno", 2, "k1"), ("SG90 servo", 4, "k2"), ("HC-SR04 mesafe sensörü", 2, "k2"), ("Kırmızı LED", 24, "k1"), ("Yeşil LED", 18, "k1"), ("Mavi LED", 10, "k1"), ("Direnç 220 ohm", 50, "k1"), ("Röle modülü", 2, "k2"), ("Buton", 12, "k2"), ("Potansiyometre", 3, "k2"), ("Buzzer", 2, "k2"), ("L298N motor sürücü", 1, "k2"), ("DHT11", 1, "k2"),
     ("Sandalye", 4, "k3"), ("Bisiklet", 1, "k3"), ("Tornavida", 3, "k3"), ("Çekiç", 1, "k3"), ("Havya", 1, "k3"), ("Kulaklık", 1, "k3"), ("Masa lambası", 1, "k3"), ("Makas", 2, "k3"), ("Kitap", 7, "k3"), ("Şemsiye", 1, "k3"), ("Yastık", 2, "k3")]
docs = {f"boxes/{i}": {"name": n, "place": p, "order": k} for k, (i, n, p) in enumerate(B)} | {f"parts/p{i}": {"name": n, "qty": q, "note": "", "box": b} for i, (n, q, b) in enumerate(P)}
stub = "const D=new Map(Object.entries(" + json.dumps(docs, ensure_ascii=False) + "));" + """const F=new Set(),U={};window.blobURL=i=>U[i]??'data:,';const go=()=>F.forEach(f=>f());
const db={many:async l=>{for(const[k,v]of l)v?D.set(k,{...v}):D.delete(k);go()},collection:c=>({limit(){return this},onSnapshot(f){const g=()=>f({docs:[...D].filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.slice(c.length+1),data:()=>({...v})}))});F.add(g);g()}}),doc:k=>({set:async v=>{D.set(k,{...v});go()},update:async v=>{D.set(k,{...D.get(k),...v});go()},delete:async()=>{D.delete(k);go()}})};
window.Kayit={use:async n=>n==='db'?db:{upload:async b=>{const id=crypto.randomUUID();U[id]=URL.createObjectURL(b);return{id}},delete:async()=>({deleted:true})}};"""
imgs = {f"img/{f.name}": "data:image/jpeg;base64," + base64.b64encode(f.read_bytes()).decode() for f in (W / "img").glob("*.jpg")}
s = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', "", s)
s = re.sub(r'<link rel="stylesheet" href="(\w+)\.css" ?/?>', lambda m: "<style>" + (W / (m[1] + ".css")).read_text() + "</style>", s)
s = s.replace("</head>", "<style>#set,#scan{display:none!important}</style></head>")
s = s.replace('<script src="platform.js"></script>', "<script>" + stub + "</script>")
s = re.sub(r'<script src="(jsqr|app)\.js"></script>', "", s)
s = re.sub(r'<script src="(\w+)\.js"></script>', lambda m: "<script>" + (W / (m[1] + ".js")).read_text() + "</script>", s)
s = re.sub(r'(?<!\w)"(img/\w+\.jpg)"', lambda m: json.dumps(imgs[m[1]]), s)
s = s.replace("<body>", "<body><script>if(!location.hash)location.hash='koleksiyon'</script>")
(d.parent / "dagitim").mkdir(exist_ok=True)
(d.parent / "dagitim" / "canta-onizleme.html").write_text(s)
