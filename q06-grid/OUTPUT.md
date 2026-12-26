# Code answers and output

Create a 12-image dense, responsive gallery with 180px rows, 12px gaps and varied spans. Build a linked dashboard using named grid areas, a 220px sidebar, KPI cards, chart and activity table. Stack the regions below 800px. Add notifications and a full-width first image.

Open the HTML files through a local server. Screenshots below are browser captures. API and chat screenshots labelled fixture use simulated data.

## [gallery.html](gallery.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Landscape gallery</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <header><h1>Landscape Gallery</h1><a href="index.html">Dashboard</a></header>
  <main class="gallery">
      <figure class="banner-tile"><img src="images/scene-1.svg" alt="Illustrated landscape 1"><figcaption>Landscape 1</figcaption></figure>
      <figure class="tall"><img src="images/scene-2.svg" alt="Illustrated landscape 2"><figcaption>Landscape 2</figcaption></figure>
      <figure class="large"><img src="images/scene-3.svg" alt="Illustrated landscape 3"><figcaption>Landscape 3</figcaption></figure>
      <figure class=""><img src="images/scene-4.svg" alt="Illustrated landscape 4"><figcaption>Landscape 4</figcaption></figure>
      <figure class="wide"><img src="images/scene-5.svg" alt="Illustrated landscape 5"><figcaption>Landscape 5</figcaption></figure>
      <figure class=""><img src="images/scene-6.svg" alt="Illustrated landscape 6"><figcaption>Landscape 6</figcaption></figure>
      <figure class="tall"><img src="images/scene-7.svg" alt="Illustrated landscape 7"><figcaption>Landscape 7</figcaption></figure>
      <figure class=""><img src="images/scene-8.svg" alt="Illustrated landscape 8"><figcaption>Landscape 8</figcaption></figure>
      <figure class=""><img src="images/scene-9.svg" alt="Illustrated landscape 9"><figcaption>Landscape 9</figcaption></figure>
      <figure class=""><img src="images/scene-10.svg" alt="Illustrated landscape 10"><figcaption>Landscape 10</figcaption></figure>
      <figure class=""><img src="images/scene-11.svg" alt="Illustrated landscape 11"><figcaption>Landscape 11</figcaption></figure>
      <figure class=""><img src="images/scene-12.svg" alt="Illustrated landscape 12"><figcaption>Landscape 12</figcaption></figure>
  </main>

</body>
</html>
```

**Output**

Twelve illustrated landscapes with overlaid captions and varied tile sizes.

## [index.html](index.html)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Grid dashboard</title>
  <link rel="stylesheet" href="style.css">

</head>
<body>
  <div class="dashboard">
    <header><strong>Study Dashboard</strong> · <a href="gallery.html">Gallery</a></header>
    <aside><nav aria-label="Dashboard"><a href="#activity">Activity</a><br><a href="gallery.html">Gallery</a></nav></aside>
    <section class="users"><h2>Users</h2><p>1,248</p></section>
    <section class="sales"><h2>Sales</h2><p>₹48,200</p></section>
    <section class="orders"><h2>Orders</h2><p>326</p></section>
    <section class="chart"><h2>Weekly activity</h2><div class="bar" style="--size:80%">Mon</div>
      <div class="bar" style="--size:60%">Tue</div><div class="bar" style="--size:95%">Wed</div></section>
    <section class="activity" id="activity"><h2>Recent activity</h2>
      <table><thead><tr><th>Item</th><th>Status</th></tr></thead><tbody>
      <tr><td>Course A</td><td>Added</td></tr><tr><td>Course B</td><td>Updated</td></tr>
      <tr><td>Course C</td><td>Added</td></tr><tr><td>Course D</td><td>Reviewed</td></tr>
      <tr><td>Course E</td><td>Added</td></tr></tbody></table></section>
    <section class="notice"><h2>Notifications</h2><p>Weekly report is ready.</p></section>
    <footer>Study Dashboard</footer>
  </div>

</body>
</html>
```

**Output**

Dashboard showing Users 1,248, Sales ₹48,200, Orders 326, activity and notifications.

## [style.css](style.css)

```css
* { box-sizing: border-box; }
body { margin: 0; color: #203044; background: #f4f6fa; font: 16px/1.6 system-ui, sans-serif; }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid #007d83; outline-offset: 3px; }
[hidden], .hidden { display: none !important; }

header, footer { background: #203044; color: white; padding: .6rem 1rem; }
header a, aside a { color: inherit; }
.gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  grid-auto-rows: 180px; grid-auto-flow: dense; gap: 12px; padding: 12px; }
.gallery figure { margin: 0; position: relative; overflow: hidden; border-radius: 10px; }
.gallery img { width: 100%; height: 100%; object-fit: cover; }
.gallery figcaption { position: absolute; bottom: 0; width: 100%; background: #142535b8; color: white; padding: .4rem; }
.wide, .large { grid-column: span 2; }
.banner-tile { grid-column: 1 / -1; }
.tall, .large { grid-row: span 2; }
.dashboard { min-height: 100vh; display: grid; gap: 16px;
  grid-template-columns: 220px repeat(3, minmax(0, 1fr)); grid-template-rows: 60px auto 1fr auto 40px;
  grid-template-areas: "top top top top" "side users sales orders" "side chart chart activity" "side notice notice activity" "foot foot foot foot"; }
.dashboard > * { padding: 1rem; }
.dashboard header { grid-area: top; }
.dashboard aside { grid-area: side; background: #d7e7ee; }
.dashboard section { background: white; border-radius: 10px; border: 1px solid #c0d0d9; min-width: 0; }
.users { grid-area: users; } .sales { grid-area: sales; } .orders { grid-area: orders; }
.chart { grid-area: chart; } .activity { grid-area: activity; overflow: auto; }
.notice { grid-area: notice; } .dashboard footer { grid-area: foot; padding: .3rem 1rem; }
.bar { width: var(--size); background: #9be1d5; margin: .5rem 0; padding: .3rem; }
table { border-collapse: collapse; width: 100%; } th, td { text-align: left; border-bottom: 1px solid #c0d0d9; padding: .35rem; }
@media (max-width: 799px) {
  .dashboard { grid-template-columns: 1fr; grid-template-rows: auto;
    grid-template-areas: "top" "users" "sales" "orders" "chart" "activity" "notice" "side" "foot"; }
}
@media (max-width: 480px) { .wide, .large { grid-column: span 1; } }
```

**Output**

The dashboard changes from named desktop regions to a single column below 800px. The gallery fills available tracks.


### Screenshots

![dashboard-desktop.png](dashboard-desktop.png)

![dashboard-phone.png](dashboard-phone.png)

![gallery-desktop.png](gallery-desktop.png)

![gallery-phone.png](gallery-phone.png)
