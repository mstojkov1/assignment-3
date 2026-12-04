import json
import os
import sys
import zipfile

def outline(node, depth=0, max_depth=6, indent="  "):
    pad = indent * depth
    if depth > max_depth:
        return [f"{pad}..."]
    if isinstance(node, dict):
        lines = [f"{pad}object with {len(node)} keys"]
        for key, value in list(node.items())[:25]:
            kind = type(value).__name__
            if isinstance(value, (dict, list)):
                lines.append(f"{pad}{indent}{key!r}: {kind}")
                lines.extend(outline(value, depth + 2, max_depth, indent))
            else:
                lines.append(f"{pad}{indent}{key!r}: {kind} = {value!r:.60}")
        if len(node) > 25:
            lines.append(f"{pad}{indent}... {len(node) - 25} more keys")
        return lines
    if isinstance(node, list):
        lines = [f"{pad}list of {len(node)}"]
        if node:
            lines.append(f"{pad}{indent}first item:")
            lines.extend(outline(node[0], depth + 2, max_depth, indent))
        return lines
    return [f"{pad}{type(node).__name__} = {node!r:.60}"]

def show_json(label, raw_bytes):
    print(f"\n=== {label} ({len(raw_bytes):,} bytes) ===")
    try:
        data = json.loads(raw_bytes)
    except json.JSONDecodeError as err:
        print(f"Not plain JSON: {err}. First 300 bytes:\n{raw_bytes[:300]!r}")
        return
    print("\n".join(outline(data)))

def main():
    if len(sys.argv) != 2:
        sys.exit("usage: inspect_raw.py <zip | json | folder>")
    path = sys.argv[1]
    if os.path.isdir(path):
        for name in sorted(os.listdir(path)):
            if name.lower().endswith(".json"):
                with open(os.path.join(path, name), "rb") as f:
                    show_json(name, f.read())
    elif path.lower().endswith(".zip"):
        with zipfile.ZipFile(path) as z:
            print("Members:")
            for info in z.infolist():
                print(f"  {info.filename}  {info.file_size:,} bytes")
            for info in z.infolist():
                if info.filename.lower().endswith(".json"):
                    show_json(info.filename, z.read(info))
    else:
        with open(path, "rb") as f:
            show_json(path, f.read())

if __name__ == "__main__":
    main()