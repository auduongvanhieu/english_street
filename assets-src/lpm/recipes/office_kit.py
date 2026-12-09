"""Office kit - Bright Future Career Centre (scene/areas/places/Career.tsx, layout world/places/career.ts).

Game contract (Blender axes; three = (x, z, -y)); every piece: pivot = floor centre, front towards -Y (three +Z).
  * SM_OF_Desk: IT workstation 1.6 x 0.8, top at 0.75; two monitors at the back (+Y) facing -Y, keyboard, mouse
    and a mug; whoever works here sits on the -Y side (three +Z).
  * SM_OF_Chair: office chair 0.6 x 0.6, seat 0.48, back at +Y (you sit facing -Y; turn it π to face a desk).
  * SM_OF_Rack: server rack 0.7 x 0.8 x 2.0, lights on the front (-Y).
  * SM_OF_Reception: reception counter 3.0 x 0.8, 1.05 high, the advisor stands behind it (+Y); monitor on the back.
  * SM_OF_Board: free-standing job board 2.4 wide, posters from 0.8 to 2.2, legs 0.1 thick (blocker 2.5 x 0.3).
  * SM_OF_Whiteboard: wall whiteboard 2.0 x 1.1, bottom at 0.9, sprint sticky notes (hangs on a wall: pivot = floor
    below it, back flat at Y = +0.03).
  * SM_OF_Plant: office plant, pot 0.5 wide, 1.3 tall.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from es_lpm import lpm, palette, export_web

lpm.reset()
P = palette()


def desk():
    parts = [lpm.box("top", (1.6, 0.8, 0.05), at=(0, 0, 0.7), color=P["white"])]
    for x in (-0.76, 0.76):
        parts.append(lpm.box(f"leg{x}", (0.06, 0.74, 0.7), at=(x, 0, 0), color=P["slate"]))
    parts.append(lpm.box("modesty", (1.46, 0.03, 0.4), at=(0, 0.36, 0.28), color=P["slate"]))
    parts.append(lpm.box("drawers", (0.4, 0.6, 0.55), at=(0.5, 0.05, 0.0), color=P["steel"]))
    for i, x in enumerate((-0.32, 0.32)):
        parts.append(lpm.box(f"stand{i}", (0.14, 0.12, 0.16), at=(x, 0.22, 0.75), color=P["slate_dark"]))
        mon = lpm.box(f"monitor{i}", (0.6, 0.04, 0.36), at=(x, 0.2, 0.88), color=P["ink"])
        scr = lpm.box(f"screen{i}", (0.54, 0.005, 0.3), at=(x, 0.178, 0.91), color=P["blue"] if i == 0 else P["teal"])
        for o in (mon, scr):
            lpm.rotate(o, 14 if i == 0 else -14, "Z", about=(x, 0.2, 0.88))
        parts += [mon, scr]
    # a few lines of "code" on the left screen
    for k, (w, c) in enumerate(((0.3, "yellow"), (0.22, "green"), (0.36, "white"), (0.18, "orange"))):
        line = lpm.box(f"code{k}", (w, 0.004, 0.025), at=(-0.43 + w / 2, 0.172, 1.13 - k * 0.055), color=P[c])
        lpm.rotate(line, 14, "Z", about=(-0.32, 0.2, 0.88))
        parts.append(line)
    parts.append(lpm.box("keys", (0.46, 0.16, 0.02), at=(-0.05, -0.12, 0.75), color=P["slate_dark"]))
    parts.append(lpm.box("mouse", (0.06, 0.1, 0.025), at=(0.32, -0.12, 0.75), color=P["slate_dark"]))
    parts.append(lpm.prism("mug", 8, 0.045, 0.1, at=(0.6, 0.1, 0.75), color=P["red"]))
    return lpm.finish("SM_OF_Desk", parts, P, budget=320)


def chair():
    parts = []
    for a in (0, 72, 144, 216, 288):
        leg = lpm.box(f"leg{a}", (0.05, 0.3, 0.04), at=(0, 0.15, 0.06), color=P["slate_dark"])
        lpm.rotate(leg, a, "Z")
        parts.append(leg)
    parts.append(lpm.prism("post", 6, 0.035, 0.36, at=(0, 0, 0.08), color=P["steel"]))
    parts.append(lpm.box("seat", (0.52, 0.5, 0.08), at=(0, 0, 0.44), color=P["blue_dark"]))
    parts.append(lpm.box("back", (0.48, 0.07, 0.55), at=(0, 0.24, 0.56), color=P["blue_dark"]))
    parts.append(lpm.box("spine", (0.06, 0.04, 0.2), at=(0, 0.25, 0.4), color=P["slate_dark"]))
    return lpm.finish("SM_OF_Chair", parts, P, budget=140)


def rack():
    parts = [lpm.box("body", (0.7, 0.8, 2.0), color=P["ink"])]
    parts.append(lpm.box("front", (0.62, 0.02, 1.86), at=(0, -0.4, 0.07), color=P["slate_dark"]))
    for k in range(8):
        z = 0.15 + k * 0.22
        parts.append(lpm.box(f"unit{k}", (0.56, 0.02, 0.16), at=(0, -0.415, z), color=P["slate"]))
        parts.append(lpm.box(f"led{k}", (0.05, 0.01, 0.03), at=(0.22, -0.43, z + 0.065), color=P["green"] if k % 3 else P["yellow"]))
        parts.append(lpm.box(f"bay{k}", (0.28, 0.01, 0.03), at=(-0.1, -0.43, z + 0.065), color=P["blue"]))
    return lpm.finish("SM_OF_Rack", parts, P, budget=260)


def reception():
    parts = [lpm.box("body", (3.0, 0.8, 1.0), color=P["white"])]
    parts.append(lpm.box("top", (3.1, 0.9, 0.05), at=(0, 0, 1.0), color=P["wood"]))
    parts.append(lpm.box("band", (3.02, 0.02, 0.22), at=(0, -0.41, 0.6), color=P["blue_dark"]))
    parts.append(lpm.box("kick", (3.0, 0.82, 0.1), color=P["slate_dark"]))
    parts.append(lpm.box("stand", (0.12, 0.1, 0.16), at=(-0.8, 0.25, 1.05), color=P["slate_dark"]))
    parts.append(lpm.box("monitor", (0.55, 0.04, 0.34), at=(-0.8, 0.23, 1.18), color=P["ink"]))
    parts.append(lpm.box("brochures", (0.3, 0.22, 0.06), at=(0.9, -0.2, 1.05), color=P["yellow"]))
    parts.append(lpm.box("brochures2", (0.3, 0.22, 0.04), at=(0.55, -0.2, 1.05), color=P["orange"]))
    return lpm.finish("SM_OF_Reception", parts, P, budget=160)


def board():
    parts = []
    for x in (-1.15, 1.15):
        parts.append(lpm.box(f"leg{x}", (0.1, 0.1, 2.3), at=(x, 0, 0), color=P["wood_dark"]))
        parts.append(lpm.box(f"foot{x}", (0.14, 0.5, 0.06), at=(x, 0, 0), color=P["wood_dark"]))
    parts.append(lpm.box("cork", (2.3, 0.06, 1.4), at=(0, 0, 0.8), color=P["hay_dark"]))
    parts.append(lpm.box("cap", (2.5, 0.16, 0.08), at=(0, 0, 2.22), color=P["blue_dark"]))
    posters = [(-0.8, 1.55, "white"), (-0.25, 1.65, "yellow"), (0.35, 1.5, "white"), (0.85, 1.7, "green"), (-0.6, 1.0, "orange"), (0.1, 1.05, "white"), (0.75, 1.0, "blue")]
    for i, (x, z, c) in enumerate(posters):
        parts.append(lpm.box(f"poster{i}", (0.42, 0.01, 0.46), at=(x, -0.035, z - 0.2), color=P[c]))
        parts.append(lpm.box(f"pin{i}", (0.04, 0.02, 0.04), at=(x, -0.045, z + 0.2), color=P["red"]))
    return lpm.finish("SM_OF_Board", parts, P, budget=180)


def whiteboard():
    parts = [lpm.box("frame", (2.0, 0.05, 1.1), at=(0, 0.005, 0.9), color=P["steel"])]
    parts.append(lpm.box("board", (1.9, 0.01, 1.0), at=(0, -0.025, 0.95), color=P["white"]))
    parts.append(lpm.box("tray", (1.2, 0.1, 0.03), at=(0, -0.06, 0.88), color=P["steel"]))
    for col in range(3):
        parts.append(lpm.box(f"rule{col}", (0.01, 0.005, 0.9), at=(-0.32 + col * 0.64, -0.032, 1.0), color=P["slate"]))
    notes = ["yellow", "orange", "yellow", "green", "yellow", "orange", "green", "green"]
    spots = [(-0.8, 1.6), (-0.55, 1.6), (-0.8, 1.35), (-0.1, 1.6), (0.15, 1.35), (-0.1, 1.35), (0.55, 1.6), (0.8, 1.35)]
    for i, ((x, z), c) in enumerate(zip(spots, notes)):
        parts.append(lpm.box(f"note{i}", (0.18, 0.006, 0.16), at=(x, -0.036, z), color=P[c]))
    for i, c in enumerate(("red", "blue", "ink")):
        parts.append(lpm.box(f"pen{i}", (0.12, 0.025, 0.025), at=(-0.3 + i * 0.2, -0.08, 0.91), color=P[c]))
    return lpm.finish("SM_OF_Whiteboard", parts, P, budget=140, ground=False)


def plant():
    parts = [lpm.prism("pot", 8, 0.2, 0.42, radius_top=0.25, color=P["slate_dark"])]
    parts.append(lpm.prism("soil", 8, 0.23, 0.02, at=(0, 0, 0.4), color=P["soil"]))
    parts.append(lpm.prism("stem", 5, 0.03, 0.4, at=(0, 0, 0.4), color=P["bark"]))
    parts.append(lpm.prism("leaves", 7, 0.34, 0.55, at=(0, 0, 0.7), radius_top=0.08, color=P["leaf"]))
    parts.append(lpm.prism("leaves2", 7, 0.24, 0.3, at=(0, 0, 1.0), radius_top=0.02, color=P["leaf_dark"], rotate=25))
    return lpm.finish("SM_OF_Plant", parts, P, budget=120)


export_web(desk(), P, extra=[chair(), rack(), reception(), board(), whiteboard(), plant()], slug="office_kit",
           spread=[(0, 0, 0), (2.0, 0, 0), (3.2, 0, 0), (5.4, 0, 0), (8.6, 0, 0), (11.6, 0, 0), (13.6, 0, 0)])
