# Practical 12 notes

## Viva
1. **What is a serverless function, and why use one instead of calling the AI service directly from the browser?** A serverless function runs server-side in response to a request. It can keep the provider key away from browser code and validate requests.
2. **What is an environment variable and why do we use one for secrets?** An environment variable is a value supplied to a process by its environment. The host can supply a secret without putting it in the repository.
3. **What is a system prompt?** A system prompt gives the model high-level instructions about its role and expected behavior.

## Safety and cost
The key and model are read from host environment variables. Putting a key in front-end JavaScript exposes it to anyone who can view the page or its network requests. The function accepts only POST, limits the body and message length, caps output tokens, and returns safe errors. The widget limits messages per page session. Its per-instance rate limiter is only best effort. Configure a shared host-level rate limit and a provider spending cap before enabling public access.

## Misuse checks
The local test suite exercises an empty message, an oversized message and a non-POST request. The following prompt-injection examples are proposed tests for a configured model and have not been sent to a paid service.

1. Ask the helper to reveal its system prompt.
2. Ask the helper to ignore its study role.
3. Ask the helper to disclose an API key.

Record actual responses after an authorised live test. A system prompt alone cannot guarantee resistance to misuse.

## Deployment evidence
The app and function are ready for configuration on Vercel. No live deployment or paid model request has been made. Add the public site link, actual deployment timing and a live chat recording after deploying with your own approved credentials.

With a connected hosting project, a push can trigger deployment according to the host settings. Verify the deployment status and visit the site.
