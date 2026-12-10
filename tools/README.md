# Local development tool

`dev-proxy.js` is a local development proxy for forwarding requests to one explicitly configured API. It is intended only for local development on your own computer.

Run it from the repository root:

```bash
node dev-proxy.js --target https://api.example.com
```

The target API is fixed when the process starts. The server listens only on `127.0.0.1` and rejects requests with a non-local host or a non-local browser origin.

This tool is **not used by the Webby website or the online browser**. It is a standalone local Node.js development utility, and it **cannot run on GitHub Pages** because GitHub Pages serves static files and does not run Node.js servers.
