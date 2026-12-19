# Cloudflare Turnstile setup

Create a Turnstile widget in your Cloudflare dashboard and allow your site's hostname. Choose Managed mode for an interactive checkbox when Cloudflare requires one.

For local testing, set these environment variables in PowerShell, using your own keys:

```powershell
$env:TURNSTILE_SITE_KEY = "your-public-site-key"
$env:TURNSTILE_SECRET_KEY = "your-private-secret-key"
$env:TURNSTILE_HOSTNAME = "localhost"
node server.cjs
```

Open http://127.0.0.1:3000 and use the hostname configured for your widget. Set TURNSTILE_HOSTNAME to the hostname you actually open, such as 127.0.0.1, or open http://localhost:3000 and set it to localhost. Never commit the secret.

The server verifies tokens with Cloudflare Siteverify. The contact form then opens the visitor's email app. Direct email delivery requires a separate mail service and server-side message endpoint.

Static hosting without the server keeps the email link available and displays the unconfigured verification notice. For production, deploy equivalent server routes and configure HTTPS and your production hostname.
