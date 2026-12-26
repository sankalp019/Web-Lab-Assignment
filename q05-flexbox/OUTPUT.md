# Code answers and output

Build a fictional product landing page with a sticky navbar, centred hero, six wrapping feature cards and a sticky footer. Use Flexbox for equal-height cards and bottom-aligned links. Add three testimonials and three pricing cards with a highlighted middle tier.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Orbit | Flexbox</title>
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

</body>
</html>
```

**Output**

Orbit landing page with six cards, three testimonials and three pricing tiers.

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
```

**Output**

Cards wrap with equal heights in each row. At 375px there is one column, at 768px two, and at 1200px three.

### Measured first-row card counts

- 350px: 1
- 375px: 1
- 500px: 1
- 600px: 2
- 700px: 2
- 768px: 2
- 800px: 2
- 900px: 2
- 1000px: 3
- 1100px: 3
- 1200px: 3
- 1400px: 3

### Screenshots

![width-1200.png](width-1200.png)

![width-768.png](width-768.png)

![width-375.png](width-375.png)
