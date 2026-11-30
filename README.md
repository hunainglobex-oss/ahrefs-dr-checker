# Ahrefs DR4 Checker

A simple Domain Rating checker using Ahrefs' free DR4 endpoint.

## Deploy on Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/hunainglobex-oss/ahrefs-dr-checker)

The Render Blueprint creates one free Node.js web service from `render.yaml`. Once deployed, open the Render service URL to use the checker. GitHub Pages cannot run the backend API proxy.

## How it works

- The browser sends the domain and API key to this app's `/api/dr4` endpoint.
- The Node.js server requests DR4 from Ahrefs and returns the result.
- API keys are not written to the repository or stored by this app.
