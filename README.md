# summarize-url

A CLI tool to fetch a URL, extract its content, and summarize it in 5 lines using the Google Gemini API.

## Installation

```bash
npm install
npm run build
npm link # To make the CLI command available globally
```

## Usage

```bash
summarize-url <URL>
```

You need to set the `GEMINI_API_KEY` environment variable.