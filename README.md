# Tandem — Contact Form

A polished, responsive contact page built with vanilla HTML, CSS and JavaScript. It includes custom client-side validation, styled valid/invalid feedback, a message character counter, accessible error handling, and loading → success → reset states.

No runtime dependencies or build step are required.

## Run locally

Requires Node.js 18 or newer.

```bash
npm start
```

Then open [http://localhost:4173](http://localhost:4173). To use another port, set the `PORT` environment variable (for example, `$env:PORT=8080; npm start` in PowerShell or `PORT=8080 npm start` in bash).

There is nothing to install. You can also serve the folder with any static file server. Prefer HTTP over opening `index.html` directly — browsers block local web fonts loaded from `file://` URLs.

## What’s included

- **Fields:** name, email address and message, each with a real `<label>`, helpful placeholder, autocomplete hints and `aria-describedby` wiring.
- **Custom validation on submit:** every field is checked in JavaScript; invalid submissions are blocked, inline errors appear, and focus moves to the first invalid field.
- **Thoughtful feedback timing:** untouched empty fields stay neutral. Non-empty fields are checked on blur, and once a field has been checked it re-validates live as you fix it.
- **Styled states:** neutral, focus, valid (mint border + check + “Looks good.”) and invalid (coral border + alert icon + specific message).
- **Message counter:** live `used / 1,000` count, amber near the limit (900+) and coral at the limit.
- **Submission flow:** loading spinner and “Sending…” label, duplicate-submit guard, then a focused success panel that echoes the visitor’s first name and email. “Send another message” resets everything and returns focus to the name field.
- **Accessibility:** skip link, visible keyboard focus, `aria-invalid` / `aria-live` feedback, `role="alert"` for submission failures, reduced-motion support, and 48px+ touch targets.
- **Responsive design:** editorial split layout on desktop, stacked layout on tablet/mobile, down to 320px wide.
- **Progressive enhancement:** JavaScript enables `novalidate`; without JavaScript, native HTML validation still applies.

## Validation rules

| Field   | Rules                                                                                                                                                                                                                       | Error messages                                                                                                                                                |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name    | Required after trimming; whitespace collapsed; 2–80 characters; must contain at least one Unicode letter                                                                                                                    | “Please enter your name.” · “Enter at least 2 characters.” · “Name must be 80 characters or fewer.” · “Please enter a valid name.”                            |
| Email   | Required after trimming; exactly one `@`; valid local part (no leading/trailing/double dots, max 64 chars); valid dot-separated domain labels (no leading/trailing hyphens); alphabetic TLD of 2+ characters; max 254 chars | “Email address is required.” · “That email doesn’t look right.”                                                                                               |
| Message | Required after trimming; 10–1,000 characters                                                                                                                                                                                | “Please tell us a little about your project.” · “A little more detail, please (at least 10 characters).” · “Please keep your message under 1,000 characters.” |

Valid fields show “Looks good.” with a check icon. All messages are rendered with `textContent` — user input is never inserted as HTML.

## Connecting a real backend

Out of the box the form runs in **demo mode**: a valid submission waits about 900 ms and then shows the success panel. No email is sent and nothing leaves the browser.

To connect it, set the `data-endpoint` attribute on the form in `index.html`:

```html
<form id="contact-form" data-endpoint="/api/contact"></form>
```

The script will then `POST` the trimmed payload as JSON:

```json
{
  "name": "Maya Chen",
  "email": "maya@arlostudio.co",
  "message": "We are launching a new brand this spring..."
}
```

- Any `2xx` response shows the success panel.
- A non-`2xx` response or network failure keeps the form and values intact, re-enables the button, and shows an accessible form-level alert so the visitor can retry.
- If the endpoint is on another origin, enable CORS for your site. Always validate and sanitize on the server as well.

## Project structure

```
.
├── index.html                  # Page markup, form, inline SVG artwork
├── styles.css                  # Design tokens, layout, states, responsive rules
├── script.js                   # Validation, feedback, counter, submit handling
├── server.js                   # Zero-dependency local preview server
├── package.json
└── assets
    ├── favicon.svg
    └── fonts
        ├── dm-sans-latin.woff2
        ├── instrument-serif-latin.woff2
        ├── instrument-serif-italic-latin.woff2
        ├── OFL-DM-Sans.txt
        └── OFL-Instrument-Serif.txt
```

Fonts are self-hosted so the page works offline once loaded. DM Sans and Instrument Serif are licensed under the SIL Open Font License (see the license files in `assets/fonts`).

## Browser testing

The form was tested end-to-end with Playwright against:

- **Chrome** 159.0.8154.59
- **Microsoft Edge** 159.0.4402.55
- **Firefox** 162.0.1
- **WebKit** (Playwright build 27.2, Safari engine)

Scenarios covered in every engine:

- empty submit, invalid/valid edge cases for names, emails and messages, and counter thresholds
- untouched blur behavior, live re-validation after errors, first-invalid focus
- loading state, duplicate-click guard, success panel, focus management, Enter-key submit and full reset
- XSS-safe rendering of user-supplied text
- responsive layout at 320, 390, 541, 768, 1000, 1001, 1024, 1280, 1366 and 1920px wide, with no horizontal overflow at any width

The optional `data-endpoint` POST flow and failure/retry alert were additionally verified in Chrome by mocking the endpoint response.
