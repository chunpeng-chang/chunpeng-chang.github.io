// A pixel cat with a rocket jetpack that chases the mouse. When it catches it, an animation of
// two fighting cats plays next to the pointer (assets/img/cat-fight.webp, loaded at the first catch).
// Purely decorative: it never blocks clicks, sleeps once it has caught up, and stays away on touch
// screens and when reduced motion is requested.
// To remove it, delete both files and the <script> line in _includes/head.liquid.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

  const SCALE = 2; // size of one pixel
  const SPEED = 450; // top speed, in px per second
  const GAP = 45; // how far from the pointer it stops, in px
  const FIGHT = 6000; // how long the fight is shown, in ms
  const FIGHT_SIZE = 140; // its width and height, in px
  const FIGHT_URL = new URL("../img/cat-fight.webp", document.currentScript.src).href;

  const COLORS = { K: "#2b2d42", O: "#f6a04d", D: "#d97b29", W: "#fff", P: "#ff8fa3", G: "#e9ecf5", S: "#b9c0d4", R: "#e63946", B: "#4cc9f0", Y: "#ffd166", F: "#ff7b00" };
  const CAT = [
    "....K....KK.......KK",
    "...KRK...KOK.....KOK",
    "..KRRRK..KOOKKKKKOOK",
    "..KRRRK..KOOODODOOOK",
    ".KRRRRRK.KOOOODOOOOK",
    ".KKKKKKK.KOOKOOOKOOK",
    ".KGGGGSK.KPOOWPWOOPK",
    ".KGKKKSK.KOOWWWWWOOK",
    ".KGKBKSK..KKOOOOOKK",
    ".KGKKKSK..KOOOOOOKKK",
    ".KGGGGSK.KBBOOOBBOOWK",
    ".KGGGGSKKOOBWWWBOKKK",
    ".KGGGGSKKBBBBBBBOK",
    "KRKGGSKRKOOOWWWOOK",
    "KRKGGSKRKOOOWWWOOK",
    "KRKKKKKRKOOOKKOOOK",
    "KK.KSK.KKKWWK.KWWK",
    "...KKK...KKKK.KKKK",
  ];
  // two frames for flying, then a small one for hovering
  const FLAMES = [
    ["...YYY", "..FYYYF", "..FYWYF", "..FYYYF", "...FYF", "....F"],
    ["...YYY", "..FYWYF", "..FYYYF", "...FYF", "....F"],
    ["...FYF", "....F"],
  ];
  const WIDTH = 21;
  const HEIGHT = CAT.length + 6;

  const cat = document.createElement("canvas");
  cat.width = WIDTH;
  cat.height = HEIGHT;
  cat.setAttribute("aria-hidden", "true");
  cat.style.cssText = `position:fixed;top:0;left:0;width:${WIDTH * SCALE}px;height:${HEIGHT * SCALE}px;image-rendering:pixelated;pointer-events:none;z-index:1000`;
  const context = cat.getContext("2d");

  function draw(rows, top) {
    rows.forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (!COLORS[key]) return;
        context.fillStyle = COLORS[key];
        context.fillRect(x, top + y, 1, 1);
      })
    );
  }

  let fight;
  let fightTimer;
  function showFight() {
    if (!fight) {
      fight = new Image(FIGHT_SIZE, FIGHT_SIZE);
      fight.alt = "";
      fight.style.cssText = "position:fixed;pointer-events:none;z-index:999";
      fight.src = FIGHT_URL;
    }
    // on the far side of the pointer, or on the near side of the cat if that is off the screen
    const room = document.documentElement.clientWidth - FIGHT_SIZE;
    let left = facing > 0 ? mouseX + 20 : mouseX - 20 - FIGHT_SIZE;
    if (left < 0 || left > room) left = facing > 0 ? x - 30 - FIGHT_SIZE : x + 30;
    fight.style.left = `${Math.max(0, Math.min(left, room))}px`;
    fight.style.top = `${Math.max(0, Math.min(mouseY - FIGHT_SIZE / 2, innerHeight - FIGHT_SIZE))}px`;
    document.body.append(fight);
    fightTimer = setTimeout(() => fight.remove(), FIGHT);
  }
  function hideFight() {
    clearTimeout(fightTimer);
    fight?.remove();
  }

  let x = -60;
  let y = innerHeight * 0.7;
  let mouseX, mouseY;
  let facing = 1;
  let tilt = 0;
  let chasing = true;
  let caught = false;
  let flame = -1;
  let last = 0;
  let running = false;

  function frame(now) {
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    const dx = mouseX - x;
    const dy = mouseY - y;
    const distance = Math.hypot(dx, dy);
    const left = distance - GAP;
    // once caught, small mouse movements do not interrupt the fight
    chasing = left > (chasing ? 1 : 25);

    if (chasing) {
      const step = Math.min(left, Math.max(60, Math.min(left * 2, SPEED)) * seconds);
      x += (dx / distance) * step;
      y += (dy / distance) * step;
      if (Math.abs(dx) > 10) facing = Math.sign(dx);
      if (caught) hideFight();
      caught = false;
    }
    // lean into the flight: the faster it goes sideways, the further forward
    const goal = chasing ? (Math.abs(dx) / distance) * Math.min(left / 200, 1) * 0.7 : 0;
    tilt += (goal - tilt) * Math.min(seconds * 8, 1);
    running = chasing || Math.abs(tilt) > 0.02;
    if (!running) tilt = 0;
    if (!running && !caught) {
      caught = true;
      showFight();
    }

    // the flame flickers in flight and shrinks to a still one at rest
    const next = running ? Math.floor(now / 90) % 2 : 2;
    if (next !== flame) {
      flame = next;
      context.clearRect(0, 0, WIDTH, HEIGHT);
      draw(CAT, 0);
      draw(FLAMES[flame], CAT.length);
    }
    cat.style.transform = `translate(${x - (WIDTH * SCALE) / 2}px, ${y - (HEIGHT * SCALE) / 2}px) scaleX(${facing}) rotate(${tilt}rad)`;
    if (running) requestAnimationFrame(frame);
  }

  addEventListener(
    "mousemove",
    (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (running) return;
      if (!cat.isConnected) document.body.append(cat);
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    },
    { passive: true }
  );
})();
