# Practical 6 notes

## Viva
1. **When would you use Grid rather than Flexbox?** Grid is useful when rows and columns need coordinated placement, such as a dashboard with a sidebar and chart.
2. **What does 1fr mean, and how is it different from 100%?** 1fr receives one share of remaining space in the grid's flexible tracks. 100% is based on the container size and can overflow when other tracks and gaps are present.
3. **What is the difference between auto-fit and a fixed number of columns?** Auto-fit creates as many tracks as fit and collapses empty tracks. A fixed repeat count always defines that number of tracks.

## Gallery
Wider windows can fit more 220px tracks. Dense placement can backfill earlier gaps with later items. It can change visual order relative to DOM order, so the gallery contains non-interactive figures.

## Own design
The dashboard includes a notifications region. The first gallery image spans the full grid width.
