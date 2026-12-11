# Nemotron Chat

A minimal Chrome extension popup for chatting with NVIDIA's OpenAI-compatible API using `nvidia/nemotron-3.5-super-vl-120b-a12b`.

## Load the extension

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Select **Load unpacked** and choose the folder containing `manifest.json`.
4. Open the extension popup, enter a valid NVIDIA API key, and select **Save**.

On managed Chromebooks, an administrator may disable Developer mode or block unpacked extensions. Packing the extension does not bypass those policies; an administrator may need to allow or deploy it.

## API key safety

The key is stored in this extension's `chrome.storage.local` for the current browser profile. It is not included in the repository, but anyone with access to the profile or extension can potentially retrieve it. Revoke any key that has been shared or pasted into source code, and use a replacement key.

## Scope

This is a chat-only popup. It sends text conversation history to NVIDIA and streams the visible assistant response. It does not read or control web pages. Conversation history remains in popup memory and is cleared when the popup closes.
