# Practical 10 notes

## Viva
1. **What does await do, and why must the function be marked async?** await pauses the current async function until a Promise settles. async makes the function return a Promise and allows await inside it.
2. **Why do you need to check response.ok?** fetch can resolve with an HTTP error response. Checking response.ok detects failures such as 404 before treating the body as successful data.
3. **What is the Network tab showing you?** The Network tab shows requests, status, transferred size and timing. Its timing details help identify where a request spent time.

## Data used
PokéAPI supplies id, name, types, stats and sprites. The weather search uses geocoding name, country, latitude and longitude, then current temperature, wind, weather code and five daily minima and maxima.

## Timing experiment
Use Compare request timing to measure 12 detail requests sequentially and in parallel. Results depend on network conditions and caching. The page shows the measured values for that run. No fixed timings are assumed.

## Own design
The weather form accepts a second city for side-by-side comparison. Try an empty city, an unknown city and DevTools Offline to check the error states.
