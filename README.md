# Portfolio

This project serves the existing portfolio from `public/` and uses a small Express API to validate and save contact-form messages locally as JSON.

## Requirements

- Node.js (version 18 or newer)
- npm

## Run locally

Open the project folder in VS Code, then run these commands in the integrated terminal:

```powershell
npm install
npm start
```

If PowerShell blocks `npm.ps1`, run the equivalent Windows commands `npm.cmd install` and `npm.cmd start`, or switch the VS Code terminal profile to Command Prompt.

Open [http://localhost:3000](http://localhost:3000). The server creates `data/messages.json` with an empty JSON array if the file does not exist. Keep the terminal running while using the site. Press `Ctrl+C` to stop the server.

## API

### `GET /api/health`

Confirms that the API is running.

Example response:

```json
{
  "success": true,
  "message": "Portfolio backend is running."
}
```

### `POST /api/messages`

Accepts a JSON object containing `name`, `email`, and `message`.

```json
{
  "name": "Pavan",
  "email": "Pavan@example.com",
  "message": "I'd like to discuss a project."
}
```

The server trims and validates each field independently of the browser. A missing name, invalid email address, or missing message returns HTTP 400. A saved message returns HTTP 201. Storage failures return HTTP 500. Every saved record includes an ISO timestamp.

Messages are stored as an array in `data/messages.json`. Each accepted message is appended while preserving earlier records. The file and `node_modules/` are excluded from Git; message data stays local and is recreated as an empty array when missing. This is local development storage, not a production database or secure inbox.

## Test the API

With the server running, check health in PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

Submit a valid message:

```powershell
$body = @{
  name = "Pavan"
  email = "Pavan@example.com"
  message = "I'd like to discuss a project."
} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/messages -ContentType "application/json" -Body $body
```

Inspect saved messages:

```powershell
Get-Content .\data\messages.json
```

To check validation failures, repeat the POST request with a blank `name`, an invalid `email`, or a blank `message`. The API responds with HTTP 400 and a JSON explanation.

## GitHub Pages and hosted backends

GitHub Pages serves the static frontend from `public/` using the workflow in `.github/workflows/deploy-pages.yml`; it cannot run this Express server. The contact form works against the local server when you open the site at `http://localhost:3000`.

If you later deploy the backend separately, set the `content` value on `<meta name="api-base-url">` in `public/index.html` to the backend origin (for example, `https://your-backend.example`). The backend must also be configured to allow requests from the deployed Pages origin (CORS). No hosted backend URL is configured in this project.
