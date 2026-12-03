"""Draw the registrar's view of a binding against the NAT's view of the UDP mapping.
usage: python3 scripts/render_diagram.py docs/nat-binding-vs-register.png
Lane 1 is trace 03 (3600 s granted, no keepalives), lane 2 is trace 04 (same, plus OPTIONS answered every 60 s).
The 120 s NAT timeout is the RFC 4787 REQ-5 floor used as the tool's default assumption; real NATs vary.
Synthetic illustration, not a measurement."""
import sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

out = sys.argv[1]
NAT, END, INV = 120, 660, 600
fig, ax = plt.subplots(figsize=(13, 6.6), dpi=110)
ax.set_xlim(-170, END + 45); ax.set_ylim(-0.6, 6.2); ax.axis('off')
MONO = 'DejaVu Sans Mono'
GREEN, RED, BLUE, GREY = '#41ab5d', '#cb181d', '#2171b5', '#888'

def bar(y, x0, x1, color, label=None, alpha=0.85, h=0.36):
    ax.add_patch(Rectangle((x0, y - h / 2), x1 - x0, h, color=color, alpha=alpha, lw=0))
    if label: ax.text((x0 + x1) / 2, y, label, ha='center', va='center', fontsize=9.2, color='white', weight='bold')

def lane(y_reg, y_nat, title, refresh):
    ax.text(-160, y_reg + 0.62, title, fontsize=11.5, weight='bold', va='center')
    ax.text(-12, y_reg, 'registrar view', ha='right', va='center', fontsize=9.5, family=MONO)
    ax.text(-12, y_nat, 'NAT mapping', ha='right', va='center', fontsize=9.5, family=MONO)
    bar(y_reg, 0, END, BLUE, 'binding valid: 200 OK granted Expires 3600 s  ("Registered")', alpha=0.75)
    ax.annotate('', xy=(0, y_nat - 0.32), xytext=(0, y_nat - 0.8), arrowprops=dict(arrowstyle='-|>', color='#333', lw=1.4))
    ax.text(0, y_nat - 0.95, 'REGISTER', ha='center', va='top', fontsize=8.6, family=MONO)
    if not refresh:
        bar(y_nat, 0, NAT, GREEN, 'open')
        bar(y_nat, NAT, END, RED, 'gone: no packet from the UA since 0 s', alpha=0.8)
        ax.plot([NAT, NAT], [y_nat - 0.3, y_reg + 0.3], color=RED, lw=1.2, ls=(0, (3, 2)))
        ax.text(NAT + 4, y_nat - 0.42, f'{NAT} s', color=RED, fontsize=9, family=MONO, va='top')
    else:
        bar(y_nat, 0, END, GREEN, 'open: every 200 OK to OPTIONS is an outbound packet', alpha=0.85)
        for t in range(60, INV, 60):
            ax.annotate('', xy=(t, y_nat - 0.2), xytext=(t, y_nat - 0.7), arrowprops=dict(arrowstyle='-|>', color='#333', lw=1.1))
        ax.text(330, y_nat - 0.95, 'OPTIONS from registrar, 200 OK from UA, every 60 s', ha='center', va='top', fontsize=8.6, family=MONO)
    ok = refresh
    ax.annotate('', xy=(INV, y_nat + 0.05), xytext=(INV, y_reg + 0.55),
                arrowprops=dict(arrowstyle='-|>', color=GREEN if ok else RED, lw=2.4, mutation_scale=16))
    ax.text(INV + 8, y_reg + 0.62, 'INVITE @ 600 s', fontsize=9.6, weight='bold', color=GREEN if ok else RED, va='center')
    ax.text(INV + 8, y_nat + 0.0 if ok else y_nat, '', fontsize=9)
    ax.text(END + 8, y_nat, '180 Ringing' if ok else '7 sends,\nno reply', fontsize=9.6, weight='bold', color=GREEN if ok else RED, va='center')

lane(4.6, 3.95, 'Trace 03: Expires 3600, no keepalives', refresh=False)
lane(1.75, 1.1, 'Trace 04: same registration, server OPTIONS answered every 60 s', refresh=True)
for t in range(0, END + 1, 120):
    ax.text(t, -0.45, f'{t} s', ha='center', fontsize=8.6, family=MONO, color=GREY)
    ax.plot([t, t], [-0.3, -0.22], color=GREY, lw=1)
ax.plot([0, END], [-0.26, -0.26], color=GREY, lw=1)
ax.text(END / 2 - 60, 5.95, 'The registrar says "Registered" for an hour. The NAT forgets the UA after its UDP timeout.',
        ha='center', fontsize=12.6, weight='bold')
ax.text(END / 2 - 60, -0.92, f'NAT timeout drawn at {NAT} s = RFC 4787 REQ-5 minimum (default of --nat-timeout); real devices vary.   Synthetic traces 03 and 04.',
        ha='center', fontsize=9.2, color='#555')
plt.tight_layout(); plt.savefig(out, facecolor='white'); print(out)
