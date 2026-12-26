# Practical 9 notes

## Viva
1. **What can go wrong if two timers are running at once?** Two timers can decrement the same countdown or advance the quiz twice. Clear the old interval and pending transition before starting a new question.
2. **How does your program know which screen to show?** A screen variable tracks the current state. showScreen hides the other sections and reveals the selected one.
3. **Why do we use one click listener on the options container instead of one on each button?** Delegation handles options created for each question with one listener, avoiding repeated listener registration.

## Own design
Easy, Medium and Hard use 20, 15 and 8 seconds. From the third consecutive correct answer onward, points are doubled. A short optional browser-generated tone distinguishes correct and incorrect answers.

## Timing
Each question has one interval based on a deadline. Answering locks the question and clears the interval. The next question appears after one second.
