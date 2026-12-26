# Viva questions and answers

## q01-basic-html

**What is HTML?**

HTML structures the content of a web page using elements.

**What does the h1 element do?**

It marks the main heading of the page.

**What is the purpose of the title element?**

It supplies the document title shown in the browser tab.

## q02-portfolio

**Why use semantic HTML in a portfolio?**

Elements such as header, nav, main and section describe the role of each part and help assistive technology.

**How do the navigation links jump to sections?**

A link such as href="#education" points to an element with id="education".

**What is the purpose of an unordered list?**

The ul element groups related items, such as the skills, without a required order.

## q03-registration

**What does the form element do?**

It groups controls that can collect and submit user input.

**What does required do?**

It prevents normal form submission when a required control has no valid value.

**Why do radio buttons share the same name?**

A shared name groups the choices so the user can select only one.

## q04-box-model

**What is the difference between margin and padding?**

Margin is outside the border. Padding is inside the border, around the content.

**What does background-size: cover do?**

Cover scales a background image to fill its area while preserving its aspect ratio. Some edges may be cropped.

**Why is border-box easier to work with than content-box?**

With border-box, the declared width includes padding and border, so component sizes are easier to predict.

## q05-flexbox

**What is the difference between justify-content and align-items?**

justify-content distributes space on the main axis. align-items aligns items on the cross axis.

**What do the three values in flex: 1 1 260px mean?**

In flex: 1 1 260px, the values are flex-grow, flex-shrink and flex-basis. The card can grow and shrink from a 260px starting size.

**When would you choose Flexbox instead of Grid?**

Choose Flexbox for a row or column whose items should share space along one main axis.

## q06-grid

**When would you use Grid rather than Flexbox?**

Grid is useful when rows and columns need coordinated placement, such as a dashboard with a sidebar and chart.

**What does 1fr mean, and how is it different from 100%?**

1fr receives one share of remaining space in the grid's flexible tracks. 100% is based on the container size and can overflow when other tracks and gaps are present.

**What is the difference between auto-fit and a fixed number of columns?**

Auto-fit creates as many tracks as fit and collapses empty tracks. A fixed repeat count always defines that number of tracks.

## q07-animation

**What is the difference between a transition and an animation?**

A transition interpolates a property when its value changes. A keyframe animation specifies a sequence of values and can run on its own.

**Why do developers write mobile-first CSS?**

Mobile-first styles establish a usable small layout, then add enhancements as space increases.

**Why should a site respect prefers-reduced-motion?**

Reduced motion respects people who experience discomfort from movement and makes the site easier to use.

## q08-todo

**What is event delegation and why do you need it here?**

Event delegation attaches one listener to a parent and identifies the child involved. It works for tasks added after the listener is registered.

**Why is the task data kept in an array instead of reading it back from the page?**

The array is the source of truth. Rendering from it keeps filters, counts and task state consistent.

**Why is putting user text into innerHTML dangerous?**

innerHTML interprets text as markup. An attacker could inject executable markup. Creating elements and assigning textContent displays the task as plain text.

## q09-quiz

**What can go wrong if two timers are running at once?**

Two timers can decrement the same countdown or advance the quiz twice. Clear the old interval and pending transition before starting a new question.

**How does your program know which screen to show?**

A screen variable tracks the current state. showScreen hides the other sections and reveals the selected one.

**Why do we use one click listener on the options container instead of one on each button?**

Delegation handles options created for each question with one listener, avoiding repeated listener registration.

## q10-api

**What does await do, and why must the function be marked async?**

await pauses the current async function until a Promise settles. async makes the function return a Promise and allows await inside it.

**Why do you need to check response.ok?**

fetch can resolve with an HTTP error response. Checking response.ok detects failures such as 404 before treating the body as successful data.

**What is the Network tab showing you?**

The Network tab shows requests, status, transferred size and timing. Its timing details help identify where a request spent time.

## q11-storage

**Why do you need JSON.stringify before saving an array?**

localStorage stores strings. JSON.stringify converts an array into text that can be saved and later parsed.

**Why is try/catch around JSON.parse important?**

Saved text may be missing or malformed. JSON.parse can throw, so catch the error and fall back to a safe empty value.

**Why is localStorage not suitable for a login token?**

Any script running on the origin can read localStorage. A cross-site scripting flaw could expose a login token.

## q12-capstone

**What is a serverless function, and why use one instead of calling the AI service directly from the browser?**

A serverless function runs server-side in response to a request. It can keep the provider key away from browser code and validate requests.

**What is an environment variable and why do we use one for secrets?**

An environment variable is a value supplied to a process by its environment. The host can supply a secret without putting it in the repository.

**What is a system prompt?**

A system prompt gives the model high-level instructions about its role and expected behavior.
