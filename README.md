# Jellyfin Studio Hubs Enhanced Plugin

**Studio Hubs Enhanced** is a plugin for Jellyfin that brings studio collection hubs to your Home screen on Jellyfin Web. Hovering over a tile plays an intro trailer inside the card, while clicking opens either an instant in-app catalog modal or Jellyfin's studio library view. Configurable from the Jellyfin plugin admin dashboard.

This plugin is a fork and enhancement of the original [StudioHubs by MFerretti27](https://github.com/MFerretti27/StudioHubs), rebuilt with a full Admin Dashboard configuration UI, custom studio uploads, themes, and multi-language support.

![https://raw.githubusercontent.com/CodeDevMLH/jellyfin-plugin-StudioHubs/main/logo.png](https://raw.githubusercontent.com/CodeDevMLH/jellyfin-plugin-studio-hubs-enhanced/main/logo.png)<img width="1916" height="994" alt="hoover" src="https://github.com/user-attachments/assets/1c7b5e7b-9aad-4a02-bf0e-94be35a2ad6a" />


<p align="center">
  <a href="https://jellyfin.org"><img src="https://img.shields.io/badge/Jellyfin-10.11.x%20%7C%2012.x-00a4dc?logo=jellyfin&logoColor=white" alt="Jellyfin" /></a>
  <a href="https://dotnet.microsoft.com"><img src="https://img.shields.io/badge/.NET-9.0-512bd4?logo=dotnet&logoColor=white" alt=".NET 9.0" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" /></a>
  <a href="https://github.com/CodeDevMLH"><img src="https://img.shields.io/badge/Author-CodeDevMLH-purple.svg" alt="Author" /></a>
</p>

---

## Table of Contents
- [Jellyfin Studio Hubs Enhanced Plugin](#jellyfin-studio-hubs-enhanced-plugin)
  - [Table of Contents](#table-of-contents)
  - [Overview](#overview)
  - [Features](#features)
    - [Features \& Enhancements](#features--enhancements)
    - [Core Features](#core-features)
  - [Installation](#installation)
  - [Client Compatibility](#client-compatibility)
  - [Configuration](#configuration)
    - [General \& Placement](#general--placement)
    - [Card Designs \& Themes](#card-designs--themes)
    - [Studio Management](#studio-management)
  - [Build The Plugin By Yourself](#build-the-plugin-by-yourself)
  - [Troubleshooting](#troubleshooting)
    - [Hubs Not Showing](#hubs-not-showing)
    - [Docker Permission Issues](#docker-permission-issues)
    - [Movies or Shows Missing from a Studio](#movies-or-shows-missing-from-a-studio)
  - [Uninstall](#uninstall)
  - [Credits](#credits)
  - [Contributing](#contributing)

---

## Overview
![demo](https://github.com/user-attachments/assets/fb68a9b5-ddde-40d7-be8a-a1e3ffe80e76)


Expand to get more impressions:

<details>
<summary>Desktop Layout</summary>

<img width="1915" height="990" alt="large_desktop" src="https://github.com/user-attachments/assets/0a06821d-4290-4c27-a855-3d1acb0c051b" />
Studio Hubs row on the Jellyfin Home screen

<br><br><br>

<img width="1917" height="998" alt="modal" src="https://github.com/user-attachments/assets/23b3ef7c-2cbf-443c-9202-5f5e0d1af4d7" />
In-App Studio Catalog Popup Modal showing Movies and TV Shows
<br><br><br>
</details>

<details>
<summary>Mobile Layout</summary>

| **Mobile View** | **Mobile View** |
|:---:|:---:|
| ![Mobile View Small Size](https://github.com/user-attachments/assets/0b25d543-ad88-4e1a-99e3-f6d4479a9b9e) | ![Mobile View Large Size](https://github.com/user-attachments/assets/6595f6e9-6f23-4dbc-a900-abd8fbe57b0a) |
| ![Mobile Modal](https://github.com/user-attachments/assets/716db9a0-4be2-4b18-a8be-167f6641a521) | ![]() |

</details>

<details>
<summary>Themes</summary>

**Themes Preview**
![Themes Preview](https://github.com/user-attachments/assets/c2da013e-1ced-439d-9af5-f3d2647c0acb)

</details>

## Features

### Features & Enhancements
*   **Web UI Configuration**: Manage the setting directly in the Jellyfin Admin Dashboard.
*   **Custom Studio Management & Uploads**:
    *   Add custom studios, edit or delete existing ones and reorder via drag-and-drop.
    *   Drag-and-drop upload for custom logos (`.png`, `.webp`, `.svg`, `.jpg`, `.jpeg`) and intro trailers (`.mp4`, `.webm`, `.m4v`, `.mov`).
*   **6 Tile Themes & 4 Card Sizes**:
    *   Themes: *Cinematic Classic*, *Cinematic Borderless*, *Compact Pill*, *Cyberpunk Neon*, *Jellyfin Dark*, and *Jellyfin Light*.
    *   Sizes: *Compact*, *Standard*, *Large*, and *Library / Continue Watching Native*.
*   **Hover Video Controls**: Toggle hover video playback on/off, mute trailer audio, and configure preload limits.
*   **3 Click Actions**: Choose between an **In-App Popup Modal**, **Jellyfin Studio Details Page**, or **Jellyfin List View**.
*   **Placement & Section Title Controls**: Place the row anywhere on the Home screen, and customize or hide the section heading.
*   **Square Logo Scaling**: Automatically detects square or compact logos and scales them to match widescreen logos.

### Core Features
*   **18 Built-in Studio Hubs**: Preloaded with logos and intro trailers for major studios and streaming platforms.
*   **Hover Video Previews**: Trailer playback inside each card on hover.
*   **Native Scroller Integration**: Uses Jellyfin's built-in horizontal scroller and navigation arrows.
*   **Randomize Order**: Optionally shuffle studio cards on every Home screen visit.

## Installation

This plugin is based on Jellyfin Version `10.11.x` / `12.x`.

1.  Open your **Jellyfin Dashboard**.
2.  Navigate to **Plugins** > **Repositories**.
3.  Click the **+** button to add a new repository.
4.  Enter a name for the repo and paste the following URL:
    ```text
    https://raw.githubusercontent.com/CodeDevMLH/jellyfin-plugin-manifest/refs/heads/main/manifest.json
    ```
5.  Click **Save**.
6.  Go to the **Catalog** tab.
7.  Find **Studio Hubs Enhanced** (Under **General**) and install it.
8.  **Restart your Jellyfin server.**
9.  **Refresh your browser** (`Ctrl+F5`) to load the new interface elements.

## Client Compatibility

Because this plugin relies on injecting JavaScript and CSS into the web interface, it works on clients that use the web wrapper.

| Client Platform | Status | Notes |
| :--- | :---: | :--- |
| **Web Browsers** (Firefox, Chrome, Edge, Safari) | ✅ | Direct JS/CSS injection |
| **Jellyfin Media Player** (Windows/Linux/macOS) | ✅ | Uses Jellyfin Web |
| **Android App** | ✅ | Uses a web wrapper |
| **iOS App** | ✅ | Uses a web wrapper |
| **Android TV / Fire TV** | ❌ | **Not supported.** Uses a native Java/Kotlin UI. |
| **Tizen OS** | ❌ | **Not supported.** Uses a native UI. |
| **Roku** | ❌ | **Not supported.** Uses a native UI. |
| **Swiftfin** (iOS/tvOS) | ❌ | **Not supported.** Uses a native Swift UI. |
| **Kodi** (via Jellyfin Addon) | ❌ | **Not supported.** Uses Kodi's native skinning engine. |

## Configuration

Configure the plugin via **Dashboard** > **Plugins** > **Studio Hubs Enhanced**.

> [!NOTE]
> You must refresh your browser window (`F5` or `Ctrl+R`) after saving changes for them to take effect.

### General & Placement
*   **Enable Studio Hubs Enhanced**: Master switch to toggle the plugin on/off.
*   **Home Screen Placement**: Choose where to insert the studio row.
*   **Section Heading & Language**: Hide the section heading completely, set a custom title, or leave empty for auto localization.
*   **Hover Video & Preload**: Toggle hover trailer playback, mute trailer audio, set the preload count (`0–24`), and optionally randomize studio order.
*   **Click Action**: Choose between *In-App Popup Modal*, *Jellyfin Studio Details Page*, or *Jellyfin List View*.

### Card Designs & Themes
*   Select from **6 tile themes** (*Cinematic Classic*, *Cinematic Borderless*, *Compact Pill*, *Cyberpunk Neon*, *Jellyfin Dark*, *Jellyfin Light*) and **4 card sizes** (*Compact*, *Standard*, *Large*, *Library Native*) and **3 card sizes** for mobile.

### Studio Management
*   Enable/disable individual studios, drag and drop to reorder, delete entries, or **add custom studios**.
*   Use **Reset Defaults** to restore the 18 built-in default studios at any time.

## Build The Plugin By Yourself

If you want to build the plugin yourself:

1.  Clone the repository.
2.  Ensure you have the .NET 9.0 SDK installed.
3.  Run the build command:
    ```powershell
    dotnet build Jellyfin.Plugin.StudioHubsEnhanced/Jellyfin.Plugin.StudioHubsEnhanced.csproj --configuration Release --output bin/Publish
    ```
4.  The compiled DLL and resources will be in `bin/Publish`.

## Troubleshooting

### Hubs Not Showing
1. **Verify plugin installation**:
   - Check that the plugin appears in the Jellyfin admin panel.
   - Ensure that the plugin is enabled and active.
2. **Clear browser cache**:
   - Force refresh browser (`Ctrl+F5`).
   - Clear Jellyfin web client cache if older cached scripts remain.
3. **Check console logs**:
   - Open the browser Developer Console (`F12`) and look for messages prefixed with `🎥Studio Hubs Enhanced:`.

### Docker Permission Issues
If you encounter `Unauthorized access when attempting to inject script into index.html` in the Jellyfin log or similar permission errors in Docker:

**Option 1: Use File Transformation Plugin (Recommended)**

Studio Hubs Enhanced automatically detects and uses the [File Transformation](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation) plugin if it's installed. This eliminates permission issues by transforming content at runtime without modifying files on disk.

**Installation Steps:**
1. Install the File Transformation plugin from the Jellyfin plugin catalog.
2. Restart Jellyfin.
3. Studio Hubs Enhanced will automatically detect and use it (no configuration needed).
4. Check logs to confirm: Look for `File transformations registered successfully.`

**Benefits:**
- No file permission issues in Docker environments
- Works with read-only web directories
- Survives Jellyfin updates without re-injection
- No manual file modifications required

**Option 2: Fix File Permissions**
```bash
# Find the actual index.html location
docker exec -it jellyfin find / -name index.html

# Fix ownership (replace 'jellyfin' with your container name and adjust user:group if needed)
docker exec -it --user root jellyfin chown jellyfin:jellyfin /jellyfin/jellyfin-web/index.html

# Restart container
docker restart jellyfin
```

**Option 3: Manual Volume Mapping**
```bash
# Extract index.html from container
docker cp jellyfin:/jellyfin/jellyfin-web/index.html /path/to/jellyfin/config/index.html

# Add to docker-compose.yml volumes section:
volumes:
  - /path/to/jellyfin/config/index.html:/jellyfin/jellyfin-web/index.html
```

### Movies or Shows Missing from a Studio
Studio Hubs groups your library using the **Studios** metadata field on each item:
1. Open the movie or series in Jellyfin and click **Edit Metadata**.
2. Scroll to the **Studios** field and verify that the studio name matches the configured studio name (or one of its configured **Aliases** in Studio Management).
3. Save the metadata change and refresh.

## Uninstall
To cleanly uninstall the plugin and ensure all injected scripts (Direct Injection or File Transformation) are removed from the Jellyfin web interface:

1.  Go to the **Plugin Settings** of Studio Hubs Enhanced.
2.  Uncheck **Enable Studio Hubs Enhanced**.
3.  Click **Save**. This triggers the cleanup of the `index.html` file or unregisters the file transformation.
4.  Restart Jellyfin to ensure all changes take effect.
5.  Go to **Dashboard** > **Plugins**.
6.  Select **Uninstall** from the menu of the Studio Hubs Enhanced plugin.
7.  Restart Jellyfin again.

## Credits

This project is based on [StudioHubs by MFerretti27](https://github.com/MFerretti27/StudioHubs). Thanks for the work and default media assets!

Also, special thanks to IAmParadox27 for the [File Transformation plugin](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation) which this plugin can optionally use for improved Docker compatibility.

## Contributing

Feel free to contribute to this project by creating pull requests or reporting issues.

> [!NOTE]
> **Guidelines for Pull Requests:** Please do **not** change version numbers in `manifest.json` or `.csproj` files in your Pull Requests. New releases and version updates are created exclusively by the repository maintainers.
