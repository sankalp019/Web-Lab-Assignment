# Web Dev Lab

Twelve practicals covering HTML, CSS and JavaScript. Questions 1–3 contain the original HTML assignments. Questions 4–12 follow the lab workbook. The original three HTML files are also kept at the repository root.

## Practicals

| No. | Topic | Study material |
| --- | --- | --- |
| 1 | [Basic HTML page](q01-basic-html/) | [Question](q01-basic-html/QUESTION.md) · [Code and output](q01-basic-html/OUTPUT.md) · [Viva](q01-basic-html/NOTES.md) |
| 2 | [Student portfolio](q02-portfolio/) | [Question](q02-portfolio/QUESTION.md) · [Code and output](q02-portfolio/OUTPUT.md) · [Viva](q02-portfolio/NOTES.md) |
| 3 | [Student registration](q03-registration/) | [Question](q03-registration/QUESTION.md) · [Code and output](q03-registration/OUTPUT.md) · [Viva](q03-registration/NOTES.md) |
| 4 | [Box model and typography](q04-box-model/) | [Question](q04-box-model/QUESTION.md) · [Code and output](q04-box-model/OUTPUT.md) · [Viva](q04-box-model/NOTES.md) |
| 5 | [Flexbox](q05-flexbox/) | [Question](q05-flexbox/QUESTION.md) · [Code and output](q05-flexbox/OUTPUT.md) · [Viva](q05-flexbox/NOTES.md) |
| 6 | [CSS Grid](q06-grid/) | [Question](q06-grid/QUESTION.md) · [Code and output](q06-grid/OUTPUT.md) · [Viva](q06-grid/NOTES.md) |
| 7 | [Transitions and animations](q07-animation/) | [Question](q07-animation/QUESTION.md) · [Code and output](q07-animation/OUTPUT.md) · [Viva](q07-animation/NOTES.md) |
| 8 | [To-do list and sticky notes](q08-todo/) | [Question](q08-todo/QUESTION.md) · [Code and output](q08-todo/OUTPUT.md) · [Viva](q08-todo/NOTES.md) |
| 9 | [Timed quiz](q09-quiz/) | [Question](q09-quiz/QUESTION.md) · [Code and output](q09-quiz/OUTPUT.md) · [Viva](q09-quiz/NOTES.md) |
| 10 | [Public APIs](q10-api/) | [Question](q10-api/QUESTION.md) · [Code and output](q10-api/OUTPUT.md) · [Viva](q10-api/NOTES.md) |
| 11 | [Browser storage](q11-storage/) | [Question](q11-storage/QUESTION.md) · [Code and output](q11-storage/OUTPUT.md) · [Viva](q11-storage/NOTES.md) |
| 12 | [Capstone and chat](q12-capstone/) | [Question](q12-capstone/QUESTION.md) · [Code and output](q12-capstone/OUTPUT.md) · [Viva](q12-capstone/NOTES.md) |

[All 36 viva questions and answers](VIVA-QUESTIONS.md)

## Run locally

Install Python 3 and use a modern browser. From the repository root run

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Open `http://127.0.0.1:8000/q04-box-model/` in your browser. Replace the folder name to open another practical. Questions 2 and 3 use `portfolio.html` and `webassignment.html` respectively. Press Ctrl+C to stop the server.

Each folder contains the source files, a question, code with output screenshots, and three viva answers. Question 10 needs an internet connection. Question 12 needs a configured serverless host for live chat. See [capstone setup](q12-capstone/README.md).

## Check the capstone

With Node.js 20 or newer, run

~~~sh
node --test q12-capstone/test-chat.mjs
~~~

The API and chat screenshots use simulated responses. Live chat requires host configuration and may incur provider costs.
