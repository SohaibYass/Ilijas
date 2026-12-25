"""3D/map/bih/country.png + points.json -> site/assets/map/country-{2400,1200}.webp, build/map/points.json (positions in % of the cut picture)."""
import cv2, os, json, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/../../3D/map/bih/'; O = H + '/../site/assets/map/'
os.makedirs(O, exist_ok=True); os.makedirs(H + '/map', exist_ok=True)
a = cv2.imread(M + 'country.png', -1); h, w = a.shape[:2]
ys, xs = np.where(a[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
a = a[y0:y1, x0:x1].astype('float32'); a[..., :3] *= a[..., 3:] / 255
J = json.load(open(M + 'points.json')); K = J.pop('km')
P = {k: [round(float((x * w - x0) / (x1 - x0) * 100), 2), round(float((y * h - y0) / (y1 - y0) * 100), 2)] for k, (x, y) in J.items()}
for W in (2400, 1200):
    b = cv2.resize(a, (W, round(W * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA); b[..., :3] *= 255 / b[..., 3:].clip(.5)
    f = f'{O}country-{W}.webp'; cv2.imwrite(f, b.clip(0, 255).astype('uint8'), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(W, b.shape[0], os.path.getsize(f) >> 10, 'KB')
    if W == 2400: S = [W, b.shape[0]]
json.dump(dict(p=P, km=K, size=S), open(H + '/map/points.json', 'w')); print(P, K)
