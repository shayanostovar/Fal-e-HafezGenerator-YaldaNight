import json
import re

def normalize_lines(poem: str):
    if not poem:
        return []
    t = poem.replace("\r", "").strip()
    t = re.sub(r"(\S)که\b", r"\1\nکه", t)
    t = re.sub(r"یای\s+", "ی\nای ", t)
    starters = ["وین","وآن","واین","رقم","عجز","جز","در","آن","این","چو","که"]
    t = re.sub(rf"([\u0600-\u06FF])({'|'.join(starters)})\b", r"\1\n\2", t)
    return [ln.strip() for ln in t.split("\n") if ln.strip()]

def build_couplets_and_poem_text(poem: str):
    lines = normalize_lines(poem)
    couplets = []
    out_lines = []
    i = 0
    while i < len(lines):
        a = lines[i]
        b = lines[i+1] if i+1 < len(lines) else ""
        couplets.append({"a": a, "b": b})
        out_lines.append(a)
        if b:
            out_lines.append(b)
        out_lines.append("")
        i += 2
    poem_text = "\n".join(out_lines).strip()
    return couplets, poem_text

def main():
    with open("hafez.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    out = []
    for item in data:
        gh_id = item.get("id")
        title = item.get("title") or (f"غزل #{gh_id}" if gh_id else "غزل")
        summary = (item.get("interpretation") or "").strip()
        couplets, poem_text = build_couplets_and_poem_text(item.get("poem",""))
        out.append({
            "id": gh_id,
            "title": title,
            "summary": summary,
            "poem_text": poem_text,
            "couplets": couplets,
        })

    with open("hafez_clean.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

    print("✅ ساخته شد: hafez_clean.json")

if __name__ == "__main__":
    main()
