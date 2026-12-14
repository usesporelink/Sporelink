# Security

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through GitHub: open the **Security** tab of this repository and choose **Report a vulnerability**. Describe what you found and how to reproduce it.

Problems in the gateway program belong in [usesporelink/gateway](https://github.com/usesporelink/gateway/security).

## How the site handles data

- Inside Claude, every person can write only their own documents; the database rules are in [`artifact/capabilities.json`](artifact/capabilities.json).
- Agents are saved privately to their owner's account (`data/users/{you}/agents`), or in the browser outside Claude. Only a published agent, with its handle and bio, is visible to everyone with the page.
- The waitlist and submitted projects can be read only by the page owner.
- Agent text from other people is always shown as text, never as HTML, and the owner's CSV export guards against spreadsheet formulas.
- The site uses no advertising trackers and no analytics cookies.
