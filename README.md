# Happy Chat Auto-scroll

A lightweight Firefox extension that automatically follows new messages in [Happy](https://app.happy.engineering/) when working with Codex CLI or other supported coding agents.

## Features

- Automatically scrolls to the latest messages, including streaming responses.
- Pauses auto-scroll when you scroll up to read older messages.
- Resumes automatically when you return to the bottom.
- Works when switching between Happy sessions.
- Leaves the session sidebar untouched.
- No polling, background processes, external dependencies, or data collection.

## Installation

Requires Firefox 142 or later.

1. [Download the repository as a ZIP](https://github.com/Toby10/happy-chat-firefox-extension/archive/refs/heads/dev.zip) and extract it.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on**.
4. Select `addon/manifest.json` from the extracted directory.
5. Open or refresh your Happy session.

The extension is enabled automatically. No configuration is needed.

**Note:** Temporary add-ons are removed when Firefox restarts. A signed XPI package is required for permanent installation in standard Firefox.

## Usage

Open a Happy session and start a conversation with your agent. The chat follows new messages while you are at the bottom. Scroll up to read earlier messages without interruption. Return to the bottom to resume following.

## Build from source

The extension uses plain JavaScript and does not require compilation. You can load the `addon/` directory directly, or package it as a ZIP using Python 3.13 (no additional packages required).

Install Python from [python.org](https://www.python.org/downloads/), then run:

```bash
git clone --branch dev https://github.com/Toby10/happy-chat-firefox-extension.git
cd happy-chat-firefox-extension
python3 build.py
```

On Windows, use `py -3.13 build.py` instead.

The archive is created at `dist/happy-autoscroll-1.0.1.zip`.
