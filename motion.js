// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // Four jumps, each higher than the last, and the camera follows
  function scene(p) {
    const J = [[0, 0.12, 80], [0.12, 0.24, 130], [0.24, 0.47, 270], [0.47, 0.74, 540], [0.74, 1.5, 1040]], j = J.find((k) => p < k[1]), t = j[0] === 0.74 ? Math.min(0.5, ((p - 0.74) / 0.2) * 0.5) : (p - j[0]) / (j[1] - j[0]), h = Math.sin(t * Math.PI) * j[2], cam = Math.max(0, h - 160); $("wo").setAttribute("transform", `translate(0 ${cam})`);
    const y = 468 - h + cam, s = Math.sin(p * 90) * 24; $("pe").setAttribute("transform", `translate(172 ${y}) scale(.72) rotate(${j[2] > 500 ? Math.sin(t * 6) * 14 : 0} 0 -150)`); walk("w", h > 40 ? s : 0); turn("wa", h > 40 ? -150 + s : -20, -216); turn("wb", h > 40 ? 150 - s : 20, -216);
    $("ne").setAttribute("transform", "translate(520 560) scale(-.86 .86)"); turn("na", h > 200 && j[2] === 270 ? -140 : -10, -216); const top = j[2] === 1040 && t > 0.4; $("bi").setAttribute("transform", `translate(${top ? 440 + Math.sin(p * 30) * 14 : 760} ${300 + Math.sin(p * 40) * 10}) scale(-1.1 1.1)`); $("wi").setAttribute("transform", `rotate(${Math.sin(p * 200) * 40} -10 0)`);
    const b = h > j[2] * 0.72 && j[2] > 200; $("bb").style.opacity = b ? 1 : 0; $("bt").textContent = j[2] === 270 ? "Hello!" : j[2] === 540 ? "A ball!" : "Hello?"; $("bb").setAttribute("transform", `translate(400 86)`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
