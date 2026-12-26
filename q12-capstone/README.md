# Study Desk

The public site has not been deployed yet.

Study Desk stores tasks in the browser and offers a study helper widget. The UI calls the same-origin /api/chat function. The function can call the Claude Messages API using a server-side key.

## Local preview

Serve this directory with Python and open index.html. The task app works locally. The chat endpoint requires a Vercel Functions runtime or a test mock. Run the isolated endpoint checks with

~~~sh
node --test test-chat.mjs
~~~

## Deploy

1. Create a Vercel project connected to the GitHub repository. Set the root directory to q12-capstone and use the static site defaults.
2. Configure host-level rate limiting and a provider spending cap before enabling the endpoint. These protections may require a paid plan. Obtain approval before enabling billable services.
3. Set ANTHROPIC_API_KEY and ANTHROPIC_MODEL in the host environment. Choose the model supplied by your instructor. Set ENABLE_AI_CHAT to true only when the limits and credentials are ready.
4. Deploy and test the function with a short message. Never commit a key or put one in browser code.
5. Add the deployed URL and actual deployment timing here. Check desktop and phone layouts and record a live chat demonstration.

## Safety

The endpoint rejects non-POST requests, limits the request body and message length, caps output tokens and returns generic provider errors. Its in-memory rate limiter is best effort per instance and cannot replace shared host-level limits. Browser message limits can be bypassed. Chat history is stored locally and can be cleared with the widget. Avoid sending sensitive data.

## Screenshots

The desktop and phone chat screenshots in OUTPUT.md use a simulated reply. The endpoint tests use a simulated provider and do not incur API charges.
