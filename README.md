# Pond Pop!

Keep a silver pinball bouncing through a frog’s pond party. Hit all three lilies for a confetti bonus before the last ball drains.

[Open Pond Pop!](https://winterlabs.srv1165436.hstgr.cloud/pond-pop/) · [Watch the 26-second film](https://winterlabs.srv1165436.hstgr.cloud/pond-pop/watch.html) · [Read the project notes](projects/pond-pop/README.md)

[![Pond Pop! film poster](projects/pond-pop/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/pond-pop/watch.html)

Built for [ToadJam 2026](https://itch.io/jam/toadjam-2026). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/pond-pop/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/pond-pop/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py pond-pop
```

To test the hosted app and film playback, run `python test/flows.py pond-pop --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/pond-pop/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/0524324a61fe18e61d0d99b3b5f17f11203f0e9c/projects/pond-pop/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/0524324a61fe18e61d0d99b3b5f17f11203f0e9c/motion/pond-pop) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/pond-pop.mp4). The film’s SHA-256 digest is `e9a432743c258bd620dd83a0fd767546076fe9a8b3bf1202638545fafbb52b85`.
