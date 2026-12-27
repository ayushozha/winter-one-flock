# One Flock

Compare simultaneous bird counts from three viewpoints and see how one flock can appear on three lists.

[Open One Flock](https://winterlabs.srv1165436.hstgr.cloud/one-flock/) · [Watch the 47-second film](https://winterlabs.srv1165436.hstgr.cloud/one-flock/watch.html) · [Read the project notes](projects/one-flock/README.md)

[![One Flock film poster](projects/one-flock/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/one-flock/watch.html)

Built for [Build Break](https://luma.com/convex-h7da). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/one-flock/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/one-flock/). The server binds to loopback. The film streams from Winter Labs.

See [the service](services/one-flock/) for the additional backend setup.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py one-flock
```

To test the hosted app and film playback, run `python test/flows.py one-flock --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/one-flock/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/0c0a901ff7c4099c3f24c862f555e65cbc5b018c/projects/one-flock/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/0c0a901ff7c4099c3f24c862f555e65cbc5b018c/motion/one-flock) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/one-flock.mp4) or read the [captions](projects/one-flock/captions.vtt). The film’s SHA-256 digest is `d80bfbf6140e8fe711d05715ecb14a5f22d614578a83dff32f1983dd6702eb01`.

[Build Break log](hackathon.md) · [Run the shared count service](services/one-flock/)
