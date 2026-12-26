# Practical 7 notes

## Viva
1. **What is the difference between a transition and an animation?** A transition interpolates a property when its value changes. A keyframe animation specifies a sequence of values and can run on its own.
2. **Why do developers write mobile-first CSS?** Mobile-first styles establish a usable small layout, then add enhancements as space increases.
3. **Why should a site respect prefers-reduced-motion?** Reduced motion respects people who experience discomfort from movement and makes the site easier to use.

## Motion and breakpoints
Transform and opacity can often be composited without recalculating page layout. Browser rendering still depends on the element and effects used.

- 360px: links wrap below the logo and sign-up button.
- 768px: the navigation returns to one row and the hero heading grows.
- 1280px: the feature area is capped at 1100px and centred.

The scroll reveal uses IntersectionObserver when supported and skips motion for reduced-motion users. The spinner is reusable in Question 10.
