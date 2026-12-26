# Code answers and output

Build a personal profile using semantic sections, an avatar, a blockquote, readable typography and layered backgrounds. Demonstrate the 30px collapsing margins and a centred 720px content area. Restyle the page as Field Notes with original illustrations.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Field Notes | Profile</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&amp;family=Space+Grotesk:wght@500;700&amp;display=swap">
</head>
<body>
  <header class="banner">
    <img class="avatar" src="avatar.svg" alt="Illustrated profile avatar" width="140" height="140">
    <h1>Field Notes</h1><p>Student designer portfolio</p>
  </header>
  <main>
    <section><h2>About</h2><p class="label">Profile</p>
      <p>I enjoy building accessible web pages.</p>
      <blockquote>Make the useful clear.</blockquote>
      <div class="margin-demo"><p>First paragraph</p><p>Second paragraph</p></div>
    </section>
    <section><h2>Skills</h2><ul><li>HTML</li><li>CSS</li><li>JavaScript</li></ul></section>
    <section><h2>Contact</h2><p>Find me during the web lab discussion.</p></section>
  </main>
  <footer>Field Notes · Web Dev Lab</footer>

</body>
</html>
```

**Output**

A Field Notes profile with About, Skills and Contact sections, a quote and an illustrated avatar.

## [style.css](style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

body { background: #eaf1f3; font-family: "DM Sans", system-ui, sans-serif; }
h1, h2 { font-family: "Space Grotesk", system-ui, sans-serif; }
h1 { font-size: clamp(2rem, 5vw, 3rem); margin: .3rem 0; }
.banner { text-align: center; color: white; padding: 2.5rem 1rem;
  background: linear-gradient(#10283bbd, #10283bbd), url("banner.svg") center / cover; }
.avatar { width: 140px; height: 140px; border: 4px solid white; border-radius: 50%; }
main { max-width: 720px; margin: 2rem auto; padding: 0 1rem; }
section { background: white; padding: 1.25rem; border: 2px solid #9db8c2;
  border-radius: 16px; box-shadow: 0 4px 14px #20304418; margin-bottom: 1rem; }
blockquote { font-style: italic; border-left: 3px solid #007d83; padding-left: 1rem; }
.label { text-transform: uppercase; letter-spacing: .12em; font-size: .8rem; }
.margin-demo p { margin: 30px 0; }
footer { padding: 1rem; text-align: center; color: white; background: linear-gradient(90deg, #315b72, #007d83); }
```

**Output**

A dark image overlay, rounded cards, readable type and a horizontal footer gradient. The adjacent paragraph gap measured 30px.

Measured paragraph gap 30px. First section content 644 × 323px, padding 20px, border 2px, margin 0px 0px 16px.

[Computed box-model diagram](box-model.svg) shows the measured values. Capture the actual DevTools diagram separately for the workbook submission.


### Screenshots

![desktop.png](desktop.png)

![phone.png](phone.png)
