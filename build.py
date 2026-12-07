#!/usr/bin/env python3
"""Emberdeep build: inlines src/style.css + src/*.js into a single self-contained index.html."""
import pathlib

root = pathlib.Path(__file__).parent
css = (root / "src" / "style.css").read_text(encoding="utf-8")
parts = sorted((root / "src").glob("*.js"))
js = "\n\n".join(p.read_text(encoding="utf-8") for p in parts)

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Emberdeep — The Last Light</title>
<meta name="description" content="A 2D dungeon descent in nine floors. Relight the Ember, or learn why it went out.">
<style>
"""

MID = """
</style>
</head>
<body>
<div id="wrap"><div id="stage">
  <canvas id="game"></canvas>

  <div id="hud" class="hidden">
    <div class="corner" id="floorName"></div>
    <div class="corner" id="minimapBox"><canvas id="minimap" width="150" height="104"></canvas></div>
    <div class="corner" id="vitals">
      <div id="portraitRow"><canvas id="portrait" width="44" height="44"></canvas><div id="vitalText"></div></div>
      <div class="bar hp"><i id="hpFill"></i><span class="lbl" id="hpLbl"></span></div>
      <div class="bar mp"><i id="mpFill"></i><span class="lbl" id="mpLbl"></span></div>
    </div>
    <div class="corner" id="pouch"></div>
    <div id="abilities"></div>
    <div id="log"></div>
  </div>

  <div id="screen-title" class="screen hidden">
    <h1 class="logo">EMBER<em>DEEP</em></h1>
    <div class="tagline">The Last Light — a descent in nine floors</div>
    <div class="menu">
      <button class="btn" id="btn-new">New Descent</button>
      <button class="btn" id="btn-continue">Continue</button>
      <button class="btn" id="btn-howto">How to Play</button>
    </div>
    <div id="howto" class="panel hidden" style="margin-top:22px; width:520px;">
      <h2>How to Play</h2>
      <p style="font-size:13px; line-height:1.7; color:#b3a794;">
        <b>WASD / Arrows</b> — move (bump enemies to attack, bump walls to search)<br>
        <b>Space</b> — wait a turn &nbsp;·&nbsp; <b>E</b> — interact with what you face<br>
        <b>1 · 2 · 3</b> — class abilities &nbsp;·&nbsp; <b>I</b> — inventory &nbsp;·&nbsp; <b>C</b> — codex &nbsp;·&nbsp; <b>Esc</b> — menu<br><br>
        Turn-based: the world moves when you move. Nine floors down, the Great Ember of Vareth
        has gone out and the dead keep their appointments. Recover lore, gather gear, meet what
        remains — and decide, at the bottom, what the light is for.
      </p>
    </div>
    <div class="footHint">Made of HTML, canvas and WebAudio — no assets, no network.</div>
  </div>

  <div id="screen-class" class="screen hidden dim">
    <h1 class="logo" style="font-size:34px;">Choose the hand you'll fight with</h1>
    <div class="cards" id="cards"></div>
    <div class="diffrow" id="diffRow"></div>
  </div>

  <div id="screen-inv" class="screen hidden dim">
    <div class="panel">
      <h2>Inventory <small id="invStats"></small></h2>
      <div class="klist scroll-thin" id="invBody"></div>
      <div style="text-align:right; margin-top:12px;"><button class="btn small" id="inv-close">Close (I / Esc)</button></div>
    </div>
  </div>

  <div id="screen-codex" class="screen hidden dim">
    <div class="panel codex-col">
      <h2>Codex <small>what the dark admitted</small></h2>
      <div class="codex-cols">
        <div class="klist scroll-thin" id="codexLore" style="max-height:60vh;"></div>
        <div class="klist scroll-thin" id="codexBest" style="max-height:60vh;"></div>
      </div>
      <div style="text-align:right; margin-top:12px;"><button class="btn small" id="codex-close">Close (C / Esc)</button></div>
    </div>
  </div>

  <div id="screen-shop" class="screen hidden dim">
    <div class="panel" style="width:860px; max-width:94vw;">
      <h2 id="shopTitle"></h2>
      <div style="font-family:Consolas,monospace; color:#d9a441; margin-bottom:10px;" id="shopGold"></div>
      <div class="codex-cols">
        <div class="klist scroll-thin" id="shopBuy" style="max-height:56vh;"></div>
        <div class="klist scroll-thin" id="shopSell" style="max-height:56vh;"></div>
      </div>
      <div style="text-align:right; margin-top:12px;"><button class="btn small" id="shop-close">Leave (Esc)</button></div>
    </div>
  </div>

  <div id="screen-menu" class="screen hidden dim">
    <div class="panel" style="width:360px;">
      <h2>Paused</h2>
      <div class="menu" style="width:100%; margin-top:6px;">
        <button class="btn" id="btn-resume">Resume</button>
        <button class="btn" id="btn-save">Save Now</button>
        <button class="btn" id="btn-sound">Sound: On</button>
        <button class="btn" id="btn-shake">Screen shake: On</button>
        <button class="btn danger" id="btn-abandon">Abandon Descent (to title)</button>
      </div>
      <p style="font-size:11.5px; color:#7d7362; margin-top:14px; line-height:1.6;">
        WASD move · Space wait · E interact · 1-3 abilities · I inventory · C codex
      </p>
    </div>
  </div>

  <div id="screen-dead" class="screen hidden dim">
    <div class="endTitle bad" id="deadTitle"></div>
    <div class="epilogue" id="deadCause"></div>
    <div class="stats" id="deadStats"></div>
    <div class="centerRow"><button class="btn" id="dead-retry">Return to the Title</button></div>
  </div>

  <div id="screen-victory" class="screen hidden dim">
    <div class="endTitle good" id="vicTitle"></div>
    <div class="epilogue" id="vicText"></div>
    <div class="stats" id="vicStats"></div>
    <div class="centerRow"><button class="btn" id="vic-title">Return to the Title</button></div>
  </div>

  <div id="dialog" class="hidden">
    <div class="panel">
      <div id="dlgFace"></div>
      <div class="dbody">
        <div class="speaker" id="dlgSpeaker"></div>
        <div class="dtext" id="dlgText"></div>
        <div class="choices" id="dlgChoices"></div>
        <div class="hint" id="dlgHint"></div>
      </div>
    </div>
  </div>

</div></div>
<noscript style="color:#d8cfc0; font-family:Georgia,serif; padding:2em; display:block;">Emberdeep needs JavaScript.</noscript>
<script>
"""

TAIL = """
</script>
</body>
</html>
"""

html = HEAD + css + MID + js + TAIL
out = root / "index.html"
out.write_text(html, encoding="utf-8")
print("built", out, "-", len(html), "bytes,", len(parts), "js parts:", ", ".join(p.name for p in parts))