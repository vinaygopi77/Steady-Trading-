# End-to-end demo flow + screenshots of every screen, in dark and light.
import sys, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4180/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/v2/shots'
os.makedirs(OUT, exist_ok=True)
errors = []
def shot(pg, name): pg.wait_for_timeout(450); pg.screenshot(path=f'{OUT}/{name}.png')
with sync_playwright() as p:
    b = p.chromium.launch()
    for theme in ['dark', 'light']:
        ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        pg.goto(URL); pg.evaluate(f"localStorage.setItem('steady-theme','{theme}')"); pg.reload(); pg.wait_for_timeout(1200)
        T = theme[0].upper() + theme[1:]
        shot(pg, f'{T}-01-home')
        pg.get_by_role('button', name='Watchlist').click(); shot(pg, f'{T}-02-watchlist')
        pg.get_by_role('button', name='INFY Infosys').click(); shot(pg, f'{T}-03-stock')
        pg.get_by_role('button', name='Buy', exact=True).click()
        pg.get_by_label('Increase quantity').click()
        pg.get_by_role('button', name='Taxes & charges').click(); shot(pg, f'{T}-04-buy')
        pg.get_by_role('button', name='Buy 11').click(); pg.wait_for_timeout(900); shot(pg, f'{T}-05-order-live')
        pg.wait_for_timeout(3200); shot(pg, f'{T}-06-order-filled')
        assert pg.get_by_text('Order complete').count() == 1, 'order did not fill'
        pg.get_by_role('button', name='View holdings').click(); pg.wait_for_timeout(400)
        assert pg.get_by_text('51 shares').count() == 1, 'holding not updated to 51'
        pg.get_by_role('button', name='INFY 51 shares').click()
        pg.get_by_role('button', name='Trade INFY options').click(); shot(pg, f'{T}-07-option')
        pg.get_by_role('checkbox').click(); shot(pg, f'{T}-08-option-confirmed')
        pg.get_by_role('button', name='Buy 1 lot').click(); pg.wait_for_timeout(4000)
        pg.get_by_role('button', name='View positions').click()
        pg.get_by_role('button', name='Demo: simulate').click(); pg.wait_for_timeout(2700); shot(pg, f'{T}-09-positions-outage')
        pg.get_by_role('button', name='Exit all positions').click(); shot(pg, f'{T}-10-exit-sheet')
        pg.get_by_role('button', name='Exit all at market').click(); pg.wait_for_timeout(500)
        assert pg.get_by_text('No open positions').count() == 1, 'positions not closed'
        pg.get_by_role('button', name='Health').click(); shot(pg, f'{T}-11-health')
        pg.get_by_role('button', name='INFY', exact=False).count()
        ctx.close()
    b.close()
print('flow passed' if not errors else 'errors: ' + '; '.join(errors[:5]))
