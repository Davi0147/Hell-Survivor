"""Gera e SALVA as imagens: px_save.py <endpoint> <body.json> <saida_sem_extensao> [chave=<json> ...]

Diferente do px.py (que só imprime o resumo), grava cada imagem como <saida>_<n>.png.
Corpo aceita "@img:caminho.png" em qualquer campo de imagem (vira base64).
Lição de 2026-11-28: /generate-image-v2 custa 10 gerações por chamada; /create-image-pixen e
/edit-image-pixen custam 1.
"""
import base64, json, sys

from px import b64img, call, poll


def collect_images(obj, found):
    if isinstance(obj, dict):
        if obj.get("type") == "base64" and "base64" in obj:
            found.append(obj["base64"])
            return
        for v in obj.values():
            collect_images(v, found)
    elif isinstance(obj, list):
        for v in obj:
            collect_images(v, found)


def resolve(v):
    if isinstance(v, str) and v.startswith("@img:"):
        return b64img(v[5:])
    if isinstance(v, dict):
        return {k: resolve(x) for k, x in v.items()}
    if isinstance(v, list):
        return [resolve(x) for x in v]
    return v


if __name__ == "__main__":
    endpoint, body_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
    body = json.load(open(body_file, encoding="utf-8-sig"))
    for kv in sys.argv[4:]:
        k, v = kv.split("=", 1)
        try:
            body[k] = json.loads(v)
        except ValueError:
            body[k] = v
    r = call("POST", endpoint, resolve(body))
    ids = r.get("background_job_ids") or ([r["background_job_id"]] if r.get("background_job_id") else [])
    results = [poll(j) for j in ids] if ids else [r]
    images = []
    for res in results:
        collect_images(res, images)
    for i, b in enumerate(images):
        path = f"{out}_{i}.png"
        open(path, "wb").write(base64.b64decode(b))
        print("saved", path)
    if not images:
        print("no images in response:", json.dumps(results)[:1500])
