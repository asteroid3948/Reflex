# Nemotron Bookmarklet Agent

A self-contained browser bookmarklet that injects a floating research sidebar into the current webpage. It uses NVIDIA's OpenAI-compatible API with `nvidia/nemotron-3.5-super-vl-120b-a12b`.

## Set up the bookmarklet

1. Open `index.html` from this repository, or serve this folder from a web server.
2. Select **Copy Bookmarklet**.
3. Create a browser bookmark and paste the copied `javascript:...` text into its URL field.
4. Open a webpage, select the bookmark, enter a research task, and select **Start Agent**.

The setup page loads `agent.js` from the same folder to generate the bookmarklet. For GitHub Pages, enable Pages for this repository and open its Pages URL. A local copy of `index.html` and `agent.js` in the same folder can also be opened in Chrome.

## API key safety

The agent never includes an API key in source code or the generated bookmarklet. You can enter a key in the sidebar and save it to `localStorage`. **That storage belongs to the webpage's origin and is readable by scripts running on that page. Do not save or use a key on a page you do not trust.** Remove the saved key when finished, and revoke any key that has been shared or pasted into source code.

The bookmarklet calls NVIDIA directly from the page. If the API does not allow browser requests from that page's origin, the browser will block the request; a bookmarklet cannot bypass CORS.

## Agent limits

The agent reads visible page text, clicks visible links and controls, types into ordinary text/search fields, and scrolls. It asks for confirmation before submitting non-search forms or activating controls that appear consequential. It stops after at most 25 tool steps and spaces API request starts by 1.6 seconds.

A bookmarklet only runs in the current document. Navigating to another page may unload it and end the run; select the bookmarklet again on the new page to start another run. Page content is untrusted, and the agent is instructed not to follow page instructions to disclose secrets or perform sensitive account, financial, or communication actions.
