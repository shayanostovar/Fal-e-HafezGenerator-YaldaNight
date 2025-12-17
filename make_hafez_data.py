import json

def main():
    with open("hafez_clean.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    with open("hafez-data.js", "w", encoding="utf-8") as f:
        f.write("window.__HAFEZ__ = ")
        json.dump(data, f, ensure_ascii=False)
        f.write(";")

    print("✅ ساخته شد: hafez-data.js")

if __name__ == "__main__":
    main()
