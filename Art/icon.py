#!/usr/bin/env python3
"""Draws the app icon and the extension's icons. A page, and the banner hanging off its last nail. Needs rsvg-convert."""
import pathlib, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
app, ext = root / "App/Assets.xcassets/AppIcon.appiconset", root / "Extension/Resources/images"

def icon(top, bottom, line, red, red2, pill, nail, shade):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{red}"/><stop offset="1" stop-color="{red2}"/></linearGradient>
<filter id="s" x="-20%" y="-40%" width="140%" height="200%"><feGaussianBlur stdDeviation="22"/></filter></defs>
<rect width="1024" height="1024" fill="url(#g)"/>
<g fill="{line}"><rect x="560" y="196" width="300" height="64" rx="32"/><rect x="164" y="640" width="300" height="64" rx="32"/><rect x="164" y="772" width="520" height="64" rx="32"/></g>
<g transform="rotate(27 214 228)">
<rect x="142" y="172" width="800" height="216" rx="58" fill="{shade}" filter="url(#s)" transform="translate(16 40)"/>
<rect x="124" y="138" width="800" height="216" rx="58" fill="url(#r)"/>
<rect x="664" y="194" width="200" height="104" rx="52" fill="{pill}"/>
<circle cx="192" cy="246" r="24" fill="{nail}"/><rect x="252" y="182" width="128" height="128" rx="34" fill="{pill}"/></g></svg>'''

bar = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="#DB4522"><rect x="4" y="32" width="15" height="4.5" rx="2.25"/><rect x="4" y="40" width="28" height="4.5" rx="2.25"/>
<path transform="rotate(27 8 9)" fill-rule="evenodd" d="M7 3h33a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm2.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm20 0a2.5 2.5 0 0 0 0 5h8a2.5 2.5 0 0 0 0-5Z"/></g></svg>'''

def png(svg, out, size):
    subprocess.run(["rsvg-convert", "-w", str(size), "-h", str(size), "-o", str(out)], input=svg.encode(), check=True)

day = icon("#FBF8F2", "#EDE6DB", "#D9CFC1", "#F4633D", "#DB4120", "#FFF6EE", "#5E1B0B", "#5b2a1855")
night = icon("#2A2521", "#171412", "#463E37", "#F4633D", "#D43E1E", "#FFF3E9", "#4A1508", "#00000099")
grey = icon("#1c1c1c", "#000000", "#3a3a3a", "#ffffff", "#cfcfcf", "#3a3a3a", "#1c1c1c", "#00000099")
for name, svg in (("icon", day), ("icon-night", night), ("icon-tint", grey)): png(svg, app / f"{name}.png", 1024)
for s in (48, 96, 128, 256, 512): png(day, ext / f"icon-{s}.png", s)
for s in (16, 32, 48, 72): png(bar, ext / f"bar-{s}.png", s)
