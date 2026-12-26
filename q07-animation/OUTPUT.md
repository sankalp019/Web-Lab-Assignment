# Code answers and output

Extend the landing page with hover and focus transitions, a growing underline, staggered entrance, pulsing button and reusable spinner. Use mobile-first breakpoints at 768px and 1100px, dark and print styles, reduced-motion support and scroll reveal.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [app.js](app.js)

```js
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll("main section").forEach((section) => {
    section.classList.add("reveal", "waiting");
    observer.observe(section);
  });
}
```

**Output**

Sections reveal when they enter the viewport. Reduced-motion users see the sections immediately.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Orbit | Motion</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <nav class="nav" aria-label="Main navigation">
    <a class="logo" href="#top">Orbit</a>
    <ul><li><a href="#features">Features</a></li><li><a href="#pricing">Pricing</a></li><li><a href="#contact">Contact</a></li></ul>
    <a class="button" href="#contact">Sign up</a>
  </nav>
  <header class="hero" id="top"><h1>Plan your learning orbit</h1>
    <p>A fictional workspace for focused study.</p><a class="button pulse" href="#features">Explore features</a>
  </header>
  <main>
    <section id="features"><h2>Features</h2>
      <div class="cards">
      <article class="card"><span aria-hidden="true">◉</span><h3>Focus</h3><p>Keep one task in view.</p><a href="#contact">Learn more</a></article>
      <article class="card"><span aria-hidden="true">▦</span><h3>Boards</h3><p>Organise study work into simple boards.</p><a href="#contact">Learn more</a></article>
      <article class="card"><span aria-hidden="true">◷</span><h3>Timers</h3><p>Plan focused sessions.</p><a href="#contact">Learn more</a></article>
      <article class="card"><span aria-hidden="true">✎</span><h3>Notes</h3><p>Capture ideas as they happen.</p><a href="#contact">Learn more</a></article>
      <article class="card"><span aria-hidden="true">◇</span><h3>Goals</h3><p>Track small milestones.</p><a href="#contact">Learn more</a></article>
      <article class="card"><span aria-hidden="true">↗</span><h3>Progress</h3><p>Review your learning progress each week.</p><a href="#contact">Learn more</a></article>
      </div>
    </section>
    <section id="testimonials"><h2>Testimonials</h2><div class="quotes">
      <blockquote><span>AM</span> “The boards keep my notes together.”</blockquote>
      <blockquote><span>JR</span> “I like the simple weekly view.”</blockquote>
      <blockquote><span>SK</span> “The timer helps me focus.”</blockquote>
    </div></section>
    <section id="pricing"><h2>Pricing</h2><div class="prices">
      <article><h3>Starter</h3><p>Free</p></article>
      <article class="featured"><h3>Studio</h3><p>₹199 / month</p></article>
      <article><h3>Team</h3><p>₹499 / month</p></article>
    </div></section>
    <section id="contact"><h2>Contact</h2><p>Ask your lab instructor about this demo.</p></section>
  </main>
  <footer>Orbit · Fictional product</footer>
  <script src="app.js" defer></script>
</body>
</html>
```

**Output**

Orbit landing page with motion, responsive layout and a scroll reveal.

## [style.css](style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

body { min-height: 100vh; display: flex; flex-direction: column; }
a { color: inherit; text-decoration: none; }
.nav { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; position: sticky; top: 0;
  z-index: 5; padding: 1rem 5%; background: white; box-shadow: 0 2px 8px #20304418; }
.logo { font-size: 1.5rem; font-weight: 750; color: #00676c; margin-right: auto; }
.nav ul { display: flex; gap: 1.25rem; list-style: none; margin: 0; padding: 0; }
.button { display: inline-block; border-radius: 999px; background: #00676c; color: white; padding: .65rem 1.25rem; }
.hero { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: .8rem; padding: 2rem 1rem; text-align: center; background: linear-gradient(125deg, #d4f1e9, #dce7ff); }
.hero h1, .hero p { margin: 0; }
.hero h1 { font-size: clamp(2rem, 5vw, 3.5rem); }
main { flex: 1; }
main section { padding: 1.5rem 5%; }
.cards, .quotes, .prices { display: flex; flex-wrap: wrap; gap: 1rem; align-items: stretch; }
.cards { max-width: 1000px; margin-inline: auto; }
.card, .prices article, .quotes blockquote { background: white; border: 1px solid #b9cbd5; border-radius: 14px; padding: 1.25rem; }
.card { display: flex; flex-direction: column; flex: 1 1 260px; }
.card h3 { margin: .4rem 0; }
.card a { margin-top: auto; color: #00676c; text-decoration: underline; }
.quotes blockquote { flex: 1 1 260px; margin: 0; display: flex; gap: 1rem; align-items: center; }
.quotes span { display: grid; place-items: center; background: #d4f1e9; border-radius: 50%; width: 44px; height: 44px; flex: none; }
.prices { align-items: center; }
.prices article { flex: 1 1 220px; }
.prices .featured { padding-block: 2.5rem; border: 2px solid #00676c; background: #e4f7f2; }
footer { margin-top: auto; padding: 1rem 5%; background: #203044; color: white; }
.nav ul { order: 3; width: 100%; justify-content: center; }
@media (min-width: 600px) { .nav { flex-wrap: nowrap; } .nav ul { order: 0; width: auto; } }

body { background: #f4f6fa; }
.nav a { position: relative; }
.nav li a::after { content: ""; position: absolute; left: 0; bottom: -3px; width: 100%; height: 2px;
  background: #00676c; transform: scaleX(0); transform-origin: left; transition: transform .2s; }
.nav li a:hover::after, .nav li a:focus-visible::after { transform: scaleX(1); }
.button, .card { transition: transform .2s, box-shadow .2s; }
.button:hover, .button:focus-visible { transform: translateY(-2px); box-shadow: 0 5px 12px #20304433; }
.button:active { transform: translateY(1px); }
.card:hover { transform: translateY(-6px); box-shadow: 0 8px 18px #20304430; }
@keyframes enter { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
@keyframes glow { 0%,100% { box-shadow: 0 0 0 0 #007d8370; } 50% { box-shadow: 0 0 0 12px #007d8300; } }
.hero h1 { animation: enter .55s both; }
.card { animation: enter .55s backwards; }
.card:nth-child(2) { animation-delay: .1s; } .card:nth-child(3) { animation-delay: .2s; }
.card:nth-child(4) { animation-delay: .3s; } .card:nth-child(5) { animation-delay: .4s; }
.card:nth-child(6) { animation-delay: .5s; }
.pulse { animation: glow 2s infinite; }
.spinner { width: 40px; height: 40px; border: 4px solid #c0d0d9; border-top-color: #00676c;
  border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.reveal { transition: opacity .5s, transform .5s; }
.reveal.waiting { opacity: 0; transform: translateY(16px); }
@media (min-width: 768px) { .nav { flex-wrap: nowrap; } .hero h1 { font-size: 3.5rem; } }
@media (min-width: 1100px) { #features { max-width: 1100px; margin: auto; } }
@media (prefers-color-scheme: dark) {
  body, .nav, .card, .quotes blockquote, .prices article { background: #172536; color: #f3f6ff; }
  .hero, .prices .featured { background: #243e50; }
  .card a, .logo { color: #9be1d5; }
}
@media print { .nav, .button { display: none; } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .reveal.waiting { opacity: 1; transform: none; }
}
```

**Output**

Hover and focus lifts, underline, staggered entrance, pulse, spinner, dark mode and print styling. Reduced motion disables visible movement.


### Screenshots

![width-360.png](width-360.png)

![width-768.png](width-768.png)

![width-1280.png](width-1280.png)
