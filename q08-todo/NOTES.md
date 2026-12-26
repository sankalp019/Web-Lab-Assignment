# Practical 8 notes

## Viva
1. **What is event delegation and why do you need it here?** Event delegation attaches one listener to a parent and identifies the child involved. It works for tasks added after the listener is registered.
2. **Why is the task data kept in an array instead of reading it back from the page?** The array is the source of truth. Rendering from it keeps filters, counts and task state consistent.
3. **Why is putting user text into innerHTML dangerous?** innerHTML interprets text as markup. An attacker could inject executable markup. Creating elements and assigning textContent displays the task as plain text.

## Security check
Enter the workbook's HTML-like task as plain text. The task is assigned through textContent, so no element or event handler is created. The browser test checks this behavior.

## Own design
Tasks support editing by double-click or the Edit button, due dates with overdue highlighting, and priority colours. Sticky notes use pointer events for mouse or touch dragging. The Move handle also supports arrow keys.
