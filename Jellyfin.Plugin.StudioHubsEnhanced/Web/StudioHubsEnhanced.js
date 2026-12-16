/**
 * StudioHubs Enhanced Client Script
 */

(function () {
  "use strict";

  const BOOT_KEY = "__studioHubsEnhancedInitialized";
  if (window[BOOT_KEY]) return;
  window[BOOT_KEY] = true;

  const SECTION_ID = "studio-hubs";
  const MODAL_ID = "studio-hubs-modal";

  let cachedConfig = null;
  let isRendering = false;
  let watchdogTimer = null;
  let renderContainerRetryCount = 0;
  const MAX_CONTAINER_RETRIES = 10;
  let prewarmedVideos = new Set();
  let hoverObserver = null;
  let renderTimer = null;
  let mutationTimer = null;

  // Multi-language dictionary for titles
  const TITLE_LOCALIZATIONS = {
    en: "Studio Collections",
    de: "Studio-Sammlungen",
    es: "Colecciones de estudios",
    fr: "Collections de studios",
    it: "Collezioni degli studi",
    nl: "Studiocollecties",
    pt: "Coleções de estúdios",
    pl: "Kolekcje wytwórni",
    da: "Studiesamlinger",
    sv: "Studiosamlingar",
    no: "Studiesamlinger",
    nb: "Studiesamlinger",
    nn: "Studiesamlingar",
    fi: "Studiokokoelmat",
    cs: "Sbírky studií",
    sk: "Zbierky štúdií",
    hu: "Stúdiógyűjtemények",
    tr: "Stüdyo Koleksiyonları",
    ro: "Colecții de studiouri"
  };

  // Keywords for language fallback detection
  const DICTIONARY_CONTINUE_WATCHING = [
    "continue watching", "weiterschauen", "continuar viendo", "reprendre", "reprendre la lecture",
    "riprendi la visione", "kontynuuj oglądanie", "fortsätt titta", "verder kijken",
    "proseguir", "fortsæt med at se", "fortsett å se", "jatka katselua", "pokračovat ve sledování",
    "izlemeye devam et"
  ];

  const DICTIONARY_NEXT_UP = [
    "next up", "als nächstes", "proximo", "prochain", "da guardare", "następne",
    "nästa", "volgende", "næste", "neste", "seuraavaksi", "další", "sonraki"
  ];

  const DICTIONARY_LATEST = [
    "kürzlich hinzugefügt", "kürzlich hinzugefügte", "kürzlich", "hinzugefügt", "zuletzt hinzugefügt", "neueste",
    "recently added", "latest in", "latest", "newly added",
    "reciente en", "reciente", "recientes", "últimos", "últimas", "añadido recientemente", "añadidos recientemente",
    "ajouts récents", "récemment ajoutés", "récemment ajoutée", "récemment", "nouveautés",
    "recenti", "aggiunti di recente", "ultimi",
    "onlangs toegevoegd", "recent toegevoegd", "nieuwste",
    "adicionados recentemente", "recentes", "novidades",
    "ostatnio dodane", "nyligen tillagt", "senest tilføjet", "sist lagt til", "viimeksi lisätyt",
    "nedávno přidané", "son eklenenler", "legutóbb hozzáadva"
  ];

  const DICTIONARY_MY_MEDIA = [
    "my media", "meine medien", "mis medios", "mes médias", "i miei media", "moje media",
    "mina medier", "mijn media", "meus arquivos", "mine medier", "omat mediat", "má média", "medyalarım"
  ];

  // Global drag-to-scroll tracking so mouse drag never triggers card click
  let scrollerDragStartX = 0;
  let scrollerDragStartY = 0;
  let scrollerIsDragging = false;
  let suppressScrollerClicksUntil = 0;


  // MARK: API & Config

  const DEFAULT_STUDIOS = [
    { id: "netflix", name: "Netflix", aliases: ["netflix"], logoUrl: "Resources/studios/netflix.webp", videoUrl: "Resources/videos/netflix.mp4", isEnabled: true, isDefault: true, order: 1 },
    { id: "disney", name: "Disney+", aliases: ["disney plus", "disney+ originals", "disney plus originals"], logoUrl: "Resources/studios/disney.webp", videoUrl: "Resources/videos/disney.mp4", isEnabled: true, isDefault: true, order: 2 },
    { id: "apple-tv-plus", name: "Apple TV+", aliases: ["apple tv", "apple tv plus", "apple original", "apple originals", "apple tv+ originals", "apple studios"], logoUrl: "Resources/studios/apple-tv-plus.png", videoUrl: "Resources/videos/apple-tv-plus.mp4", isEnabled: true, isDefault: true, order: 3 },
    { id: "dc", name: "DC", aliases: ["dc entertainment", "dc studios", "dc comics"], logoUrl: "Resources/studios/dc.webp", videoUrl: "Resources/videos/dc.mp4", isEnabled: true, isDefault: true, order: 4 },
    { id: "marvel-studios", name: "Marvel Studios", aliases: ["marvel", "marvel entertainment", "marvel studios llc"], logoUrl: "Resources/studios/marvel-studios.webp", videoUrl: "Resources/videos/marvel-studios.mp4", isEnabled: true, isDefault: true, order: 5 },
    { id: "pixar", name: "Pixar", aliases: ["pixar animation studios", "disney pixar"], logoUrl: "Resources/studios/pixar.webp", videoUrl: "Resources/videos/pixar.mp4", isEnabled: true, isDefault: true, order: 6 },
    { id: "walt-disney-pictures", name: "Walt Disney Pictures", aliases: ["walt disney animation studios", "walt disney studios motion pictures", "walt disney"], logoUrl: "Resources/studios/walt-disney-pictures.webp", videoUrl: "Resources/videos/walt-disney-pictures.mp4", isEnabled: true, isDefault: true, order: 7 },
    { id: "warner-bros-pictures", name: "Warner Bros. Pictures", aliases: ["warner bros", "warner bros.", "warner brothers", "warner animation group"], logoUrl: "Resources/studios/warner-bros-pictures.webp", videoUrl: "Resources/videos/warner-bros-pictures.mp4", isEnabled: true, isDefault: true, order: 8 },
    { id: "lucasfilm-ltd", name: "Lucasfilm Ltd.", aliases: ["lucasfilm", "lucasfilm ltd"], logoUrl: "Resources/studios/lucasfilm-ltd.webp", videoUrl: "Resources/videos/lucasfilm-ltd.mp4", isEnabled: true, isDefault: true, order: 9 },
    { id: "columbia-pictures", name: "Columbia Pictures", aliases: ["columbia", "columbia pictures industries"], logoUrl: "Resources/studios/columbia-pictures.webp", videoUrl: "Resources/videos/columbia-pictures.mp4", isEnabled: true, isDefault: true, order: 10 },
    { id: "paramount-pictures", name: "Paramount Pictures", aliases: ["paramount", "paramount pictures corporation"], logoUrl: "Resources/studios/paramount-pictures.webp", videoUrl: "Resources/videos/paramount-pictures.mp4", isEnabled: true, isDefault: true, order: 11 },
    { id: "metro-goldwyn-mayer", name: "MGM Studios", aliases: ["mgm", "metro goldwyn mayer", "metro-goldwyn-mayer", "metro-goldwyn-mayer studios", "amazon mgm studios"], logoUrl: "Resources/studios/metro-goldwyn-mayer.png", videoUrl: "Resources/videos/metro-goldwyn-mayer.mp4", isEnabled: true, isDefault: true, order: 12 },
    { id: "sony-pictures", name: "Sony Pictures", aliases: ["sony", "sony pictures entertainment", "sony pictures classics", "sony pictures animation", "sony pictures television"], logoUrl: "Resources/studios/sony.png", videoUrl: "Resources/videos/sony.mp4", isEnabled: true, isDefault: true, order: 13 },
    { id: "dreamworks-animation", name: "DreamWorks Animation", aliases: ["dreamworks", "dreamworks pictures"], logoUrl: "Resources/studios/dreamworks-animation.webp", videoUrl: "Resources/videos/dreamworks-animation.mp4", isEnabled: true, isDefault: true, order: 14 },
    { id: "lionsgate", name: "Lionsgate", aliases: ["lions gate", "lions gate entertainment", "lions gate entertainment corp", "lions gate films"], logoUrl: "Resources/studios/lionsgate.webp", videoUrl: "Resources/videos/lionsgate.mp4", isEnabled: true, isDefault: true, order: 15 },
    { id: "prime", name: "Amazon Prime", aliases: ["amazon studios", "prime video", "amazon prime video"], logoUrl: "Resources/studios/prime.png", videoUrl: "Resources/videos/prime.mp4", isEnabled: true, isDefault: true, order: 16 },
    { id: "universal", name: "Universal", aliases: ["universal pictures", "universal studios"], logoUrl: "Resources/studios/universal.webp", videoUrl: "Resources/videos/universal.mp4", isEnabled: true, isDefault: true, order: 17 },
    { id: "fox", name: "Fox", aliases: ["20th century fox", "20th century studios", "twentieth century fox", "twentieth century studios", "fox searchlight pictures", "searchlight pictures"], logoUrl: "Resources/studios/fox.png", videoUrl: "Resources/videos/fox.mp4", isEnabled: true, isDefault: true, order: 18 }
  ];

  /**
   * Normalizes raw plugin configuration from either camelCase or PascalCase API responses.
   * @param {Object} raw - Raw configuration object from the server or fallback defaults.
   * @returns {Object|null} Normalized configuration object.
   */
  function normalizeConfig(raw) {
    if (!raw) return null;
    let rawStudios = raw.studios || raw.Studios;
    if (!Array.isArray(rawStudios) || rawStudios.length === 0) {
      rawStudios = DEFAULT_STUDIOS;
    }

    // Deduplicate studios by ID
    const seenStudioIds = new Set();
    const uniqueRawStudios = [];
    for (const s of rawStudios) {
      const sid = String(s.id || s.Id || "").toLowerCase().trim();
      if (!sid || !seenStudioIds.has(sid)) {
        if (sid) seenStudioIds.add(sid);
        uniqueRawStudios.push(s);
      }
    }

    const studios = uniqueRawStudios.map((s, idx) => ({
      id: s.id || s.Id || "",
      name: s.name || s.Name || "",
      aliases: s.aliases || s.Aliases || [],
      logoUrl: s.logoUrl || s.LogoUrl || "",
      videoUrl: s.videoUrl || s.VideoUrl || "",
      isEnabled: s.isEnabled !== false && s.IsEnabled !== false,
      isDefault: s.isDefault === true || s.IsDefault === true,
      order: typeof s.order === "number" ? s.order : (typeof s.Order === "number" ? s.Order : (idx + 1))
    }));

    return {
      isEnabled: raw.isEnabled !== false && raw.IsEnabled !== false,
      cardDesign: ((raw.cardDesign || raw.CardDesign) === "glassmorphism") ? "disney-plus" : (raw.cardDesign || raw.CardDesign || "disney-plus"),
      cardSize: raw.cardSize || raw.CardSize || "standard",
      mobileCardSize: raw.mobileCardSize || raw.MobileCardSize || "compact",
      sectionTitle: raw.sectionTitle || raw.SectionTitle || "",
      hideSectionTitle: raw.hideSectionTitle === true || raw.HideSectionTitle === true,
      placement: raw.placement || raw.Placement || "BelowContinueWatching",
      customPlacementSelector: raw.customPlacementSelector || raw.CustomPlacementSelector || "",
      hoverVideo: raw.hoverVideo !== false && raw.HoverVideo !== false,
      muteHoverVideo: raw.muteHoverVideo !== false && raw.MuteHoverVideo !== false,
      clickAction: raw.clickAction || raw.ClickAction || "modal",
      initialHoverPreloadCount: raw.initialHoverPreloadCount || raw.InitialHoverPreloadCount || 5,
      randomOrder: raw.randomOrder === true || raw.RandomOrder === true,
      studios: studios
    };
  }

  /**
   * Fetches the latest plugin configuration from the backend API, falling back to ApiClient or defaults.
   * @returns {Promise<Object>} The normalized configuration.
   */
  async function fetchConfig() {
    try {
      const ts = Date.now();
      const headers = { Accept: "application/json" };
      if (window.ApiClient?.accessToken?.()) {
        headers["Authorization"] = `MediaBrowser Token="${window.ApiClient.accessToken()}"`;
      }
      const res = await fetch(`/StudioHubsEnhanced/Config?ts=${ts}`, {
        cache: "no-store",
        headers: headers
      });
      if (res.ok) {
        const data = await res.json();
        cachedConfig = normalizeConfig(data);
        return cachedConfig;
      }
    } catch (e) {
      console.warn("🎥Studio Hubs Enhanced: Failed to fetch /StudioHubsEnhanced/Config, trying fallback:", e);
    }

    if (window.ApiClient?.getPluginConfiguration) {
      try {
        const pluginConfig = await window.ApiClient.getPluginConfiguration("0a9e88af-7bbf-4bcb-bcd1-b943d5c6564c");
        if (pluginConfig) {
          cachedConfig = normalizeConfig(pluginConfig);
          return cachedConfig;
        }
      } catch { }
    }

    if (!cachedConfig) {
      cachedConfig = normalizeConfig({
        isEnabled: true,
        cardDesign: "disney-plus",
        cardSize: "standard",
        mobileCardSize: "compact",
        placement: "BelowContinueWatching",
        hideSectionTitle: false,
        studios: DEFAULT_STUDIOS
      });
    }
    return cachedConfig;
  }

  /**
   * Resolves a relative asset or resource path into a full StudioHubsEnhanced endpoint URL.
   * @param {string} url - Raw URL or relative resource path.
   * @returns {string|null} Resolved URL or null if empty.
   */
  function resolveUrl(url) {
    if (!url) return null;
    const trimmed = String(url).trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
      return trimmed;
    }
    const clean = trimmed.replace(/^\/+/, "");
    if (!clean.startsWith("Resources/") && !clean.startsWith("Assets/") && !clean.startsWith("videos/") && !clean.startsWith("studios/")) {
      return `/StudioHubsEnhanced/Resources/${clean}`;
    }
    return `/StudioHubsEnhanced/${clean}`;
  }

  // MARK: View & Home Detection

  function isHomePage() {
    const hash = window.location.hash || "";
    if (!hash || hash === "#" || hash === "#/" || hash.startsWith("#/home") || hash.startsWith("#/index")) {
      return true;
    }
    const page = document.querySelector("#indexPage:not(.hide), #homePage:not(.hide)");
    return !!page;
  }

  function getHomeContainer() {
    const page = document.querySelector("#indexPage:not(.hide), #homePage:not(.hide)");
    if (!page) return null;
    return page.querySelector(".homeSectionsContainer") || page.querySelector(".sections") || page.querySelector(".itemsContainer") || page;
  }

  function getElementTitleText(el) {
    if (!el) return "";
    const titleEl = el.querySelector(".sectionTitle") || el.querySelector("h1, h2, h3, h4") || el.querySelector("[data-role='title']");
    return String(titleEl?.textContent || "").toLowerCase().trim();
  }

  function getAllElementTitleTexts(el) {
    if (!el) return "";
    const titles = Array.from(el.querySelectorAll(".sectionTitle, h1, h2, h3, h4, [data-role='title'], .sectionTitleTextButton"));
    return titles.map((t) => t.textContent.toLowerCase().trim()).join(" ");
  }

  function matchesKeywords(text, keywords) {
    if (!text || !Array.isArray(keywords)) return false;
    return keywords.some((kw) => kw && text.includes(kw.toLowerCase()));
  }

  function findContinueWatchingSection(children) {
    // Structural match (data-monitor="videoplayback,markplayed")
    const structural = children.find((c) => c.querySelector('.itemsContainer[data-monitor*="videoplayback"]') || c.querySelector('a[href*="resume"]'));
    if (structural) return structural;

    // Globalize live translation
    const translated = window.globalize?.translate?.("HeaderContinueWatching")?.toLowerCase();
    if (translated) {
      const match = children.find((c) => getElementTitleText(c).includes(translated));
      if (match) return match;
    }

    // Dictionary fallback
    return children.find((c) => matchesKeywords(getElementTitleText(c), DICTIONARY_CONTINUE_WATCHING)) || null;
  }

  function findNextUpSection(children) {
    // Structural match (a[href*="nextup"])
    const structural = children.find((c) => c.querySelector('a[href*="nextup"]'));
    if (structural) return structural;

    // Globalize live translation
    const translated = window.globalize?.translate?.("NextUp")?.toLowerCase();
    if (translated) {
      const match = children.find((c) => getElementTitleText(c).includes(translated));
      if (match) return match;
    }

    // Dictionary fallback
    return children.find((c) => matchesKeywords(getElementTitleText(c), DICTIONARY_NEXT_UP)) || null;
  }

  function findLatestSections(children) {
    return children.filter((c) => {
      // Exclude continue watching and next up
      if (c.querySelector('.itemsContainer[data-monitor*="videoplayback"]') || c.querySelector('a[href*="nextup"]')) {
        return false;
      }
      // Exclude library folder tiles (My Media)
      if (c.querySelector('.card[data-type="CollectionFolder"], .card[data-type="UserView"]')) {
        return false;
      }

      // Structural match on latest route links (supports both legacy section=latest and modern tab=1/tab=3 links)
      if (c.querySelector('a[href*="section=latest"], a[href*="latest"], a[href*="topParentId"][href*="tab="], a.sectionTitleTextButton[href*="tab="]')) {
        return true;
      }

      // Live translation check if globalize is present
      const translated = window.globalize?.translate?.("HeaderLatest")?.toLowerCase() ||
        window.globalize?.translate?.("LatestFromLibrary", "")?.toLowerCase();
      if (translated && getAllElementTitleTexts(c).includes(translated)) {
        return true;
      }

      // Keyword check across all title headings in this container
      const allTitles = getAllElementTitleTexts(c);
      if (matchesKeywords(allTitles, DICTIONARY_LATEST)) {
        return true;
      }

      return false;
    });
  }

  function findLatestSection(children) {
    const all = findLatestSections(children);
    if (all.length === 0) return null;
    // Prefer visible (unhidden) sections if available
    const visible = all.filter((c) => !c.classList.contains("hide") && (!c.querySelector(".verticalSection") || c.querySelector(".verticalSection:not(.hide)")));
    if (visible.length > 0) {
      return visible[visible.length - 1];
    }
    return all[all.length - 1];
  }

  function findMyMediaSection(children) {
    // Structural match (library buttons or cards)
    const structural = children.find((c) => c.querySelector('.card[data-type="CollectionFolder"], .card[data-type="UserView"]') || c.classList.contains("section0"));
    if (structural) return structural;

    // Globalize live translation
    const translated = window.globalize?.translate?.("HeaderMyMedia")?.toLowerCase();
    if (translated) {
      const match = children.find((c) => getElementTitleText(c).includes(translated));
      if (match) return match;
    }

    // Dictionary fallback
    return children.find((c) => matchesKeywords(getElementTitleText(c), DICTIONARY_MY_MEDIA)) || null;
  }

  /**
   * Synchronizes the "library" card size preset dimensions with Jellyfin's native home cards.
   * @param {HTMLElement} [section] - The StudioHubs section element.
   */
  function syncNativeCardDimensions(section) {
    if (!section) section = document.getElementById(SECTION_ID);
    if (!section) return;

    try {
      const container = getHomeContainer();
      if (!container) return;
      const children = Array.from(container.children).filter((el) => el !== section && el.nodeType === 1);
      const refSection = findContinueWatchingSection(children) || findMyMediaSection(children);
      if (!refSection) return;

      const refCard = refSection.querySelector(".cardScalable") ||
        refSection.querySelector(".cardBox") ||
        refSection.querySelector(".card");
      if (refCard) {
        const rect = refCard.getBoundingClientRect();
        if (rect.width >= 120 && rect.height >= 60) {
          section.style.setProperty("--studio-hub-native-width", `${Math.round(rect.width)}px`);
          section.style.setProperty("--studio-hub-native-height", `${Math.round(rect.height)}px`);
        }
      }
    } catch { }
  }

  // MARK: DOM Insertion Safeguards

  /**
   * Inserts a DOM node safely, catching any synchronous custom-element upgrade errors from sibling nodes.
   * @param {Node} parent - Target parent container.
   * @param {Node} node - Node to insert.
   * @param {Node|null} referenceNode - Sibling node before which to insert, or null to append.
   * @returns {boolean} True if insertion succeeded.
   */
  function safeInsert(parent, node, referenceNode) {
    try {
      parent.insertBefore(node, referenceNode);
      return true;
    } catch (err) {
      console.error("🎥Studio Hubs Enhanced: safeInsert failed:", err);
      return false;
    }
  }

  // MARK: Section Placement (Loop-Safe & Idempotent)

  /**
   * Places the StudioHubs section at the configured position inside the Jellyfin home container.
   * @param {HTMLElement} container - The home sections container.
   * @param {HTMLElement} section - The StudioHubs section element.
   * @param {Object} config - Normalized plugin configuration.
   */
  function placeSectionInContainer(container, section, config) {
    if (!container || !section) return;

    const placement = config.placement || "BelowContinueWatching";
    const children = Array.from(container.children).filter((el) => el !== section && el.nodeType === 1);

    if (placement === "Top") {
      if (container.firstElementChild === section) return;
      safeInsert(container, section, container.firstElementChild);
      return;
    }

    if (placement === "Bottom") {
      if (container.lastElementChild === section) return;
      safeInsert(container, section, null);
      return;
    }

    if (placement === "Custom" && config.customPlacementSelector) {
      try {
        const target = container.querySelector(config.customPlacementSelector);
        if (target && target.parentElement === container) {
          if (target.nextElementSibling === section) return;
          safeInsert(container, section, target.nextElementSibling);
          return;
        }
      } catch (e) {
        console.warn("🎥Studio Hubs Enhanced: Invalid customPlacementSelector:", e);
      }
    }

    let targetSection = null;
    let placeAfter = true;

    switch (placement) {
      case "AboveContinueWatching":
        targetSection = findContinueWatchingSection(children);
        placeAfter = false;
        break;
      case "BelowContinueWatching":
        targetSection = findContinueWatchingSection(children);
        placeAfter = true;
        break;
      case "AboveNextUp":
        targetSection = findNextUpSection(children);
        placeAfter = false;
        break;
      case "BelowNextUp":
        targetSection = findNextUpSection(children);
        placeAfter = true;
        break;
      case "BelowMyMedia":
        targetSection = findMyMediaSection(children);
        placeAfter = true;
        break;
      case "BelowRecentlyAdded":
        targetSection = findLatestSection(children);
        placeAfter = true;
        break;
      default:
        targetSection = findContinueWatchingSection(children);
        placeAfter = true;
        break;
    }

    let nodeToPlace = targetSection;
    while (nodeToPlace && nodeToPlace.parentElement && nodeToPlace.parentElement !== container) {
      nodeToPlace = nodeToPlace.parentElement;
    }

    if (nodeToPlace && nodeToPlace.parentElement === container) {
      if (placeAfter) {
        if (nodeToPlace.nextElementSibling === section) return;
        safeInsert(container, section, nodeToPlace.nextElementSibling);
      } else {
        if (nodeToPlace.previousElementSibling === section) return;
        safeInsert(container, section, nodeToPlace);
      }
      return;
    }

    // Smart fallbacks if the chosen section does not exist on this user's home screen
    if (placement === "BelowRecentlyAdded") {
      const fallbackNextUp = findNextUpSection(children);
      if (fallbackNextUp) {
        if (fallbackNextUp.nextElementSibling === section) return;
        safeInsert(container, section, fallbackNextUp.nextElementSibling);
        return;
      }
    }

    const fallbackContinue = findContinueWatchingSection(children);
    if (fallbackContinue) {
      if (fallbackContinue.nextElementSibling === section) return;
      safeInsert(container, section, fallbackContinue.nextElementSibling);
      return;
    }

    const fallbackMyMedia = findMyMediaSection(children);
    if (fallbackMyMedia) {
      if (fallbackMyMedia.nextElementSibling === section) return;
      safeInsert(container, section, fallbackMyMedia.nextElementSibling);
      return;
    }

    if (placement === "BelowRecentlyAdded" || placement === "Bottom") {
      if (container.lastElementChild === section) return;
      safeInsert(container, section, null);
      return;
    }

    // Default to top if nothing else found
    if (container.firstElementChild === section) return;
    safeInsert(container, section, container.firstElementChild);
  }

  // MARK: Section Header & Language

  /**
   * Resolves the active Jellyfin user display language using localStorage user/device preferences,
   * the document lang attribute, legacy globalize, and browser navigator fallback.
   * @returns {string} Two-letter lowercase language code (e.g. "de", "en").
   */
  function getUserLanguage() {
    let locale = null;

    // 1. Check Jellyfin per-user / per-device language in localStorage
    try {
      const userId = window.ApiClient?.getCurrentUserId?.();
      if (userId) {
        const userLang = localStorage.getItem(`${userId}-language`);
        if (userLang && userLang !== "auto") {
          locale = userLang;
        }
      }
      if (!locale) {
        const deviceId = window.ApiClient?.deviceId?.();
        if (deviceId) {
          const deviceLang = localStorage.getItem(`${deviceId}-language`);
          if (deviceLang && deviceLang !== "auto") {
            locale = deviceLang;
          }
        }
      }
      if (!locale) {
        const genericLang = localStorage.getItem("language");
        if (genericLang && genericLang !== "auto") {
          locale = genericLang;
        }
      }
    } catch { }

    // 2. Check <html lang="...">
    if (!locale) {
      const langAttr = document.documentElement?.getAttribute("lang");
      if (langAttr) {
        locale = langAttr;
      }
    }

    // 3. Legacy globalize & browser navigator fallback
    if (!locale) {
      try {
        locale = window.globalize?.culture?.() || navigator.language || navigator.userLanguage || "en";
      } catch {
        locale = "en";
      }
    }

    return String(locale).trim().toLowerCase().split(/[-_]/)[0] || "en";
  }

  /**
   * Returns the section heading text, using either the custom title or an auto-localized default.
   * @param {Object} config - Normalized plugin configuration.
   * @returns {string} The resolved heading text.
   */
  function getSectionTitle(config) {
    if (config.sectionTitle && String(config.sectionTitle).trim()) {
      return String(config.sectionTitle).trim();
    }

    const lang = getUserLanguage();
    return TITLE_LOCALIZATIONS[lang] || TITLE_LOCALIZATIONS.en;
  }

  // MARK: Cards & Video Prewarming

  function getHoverObserver() {
    if (hoverObserver || typeof IntersectionObserver !== "function") return hoverObserver;
    hoverObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const video = entry.target.querySelector(".studio-hub-video");
        const maxPreload = (cachedConfig && typeof cachedConfig.initialHoverPreloadCount === "number")
          ? cachedConfig.initialHoverPreloadCount
          : 3;
        if (video && !prewarmedVideos.has(video) && prewarmedVideos.size < maxPreload) {
          prewarmedVideos.add(video);
          try {
            video.preload = "metadata";
          } catch { }
        }
        hoverObserver.unobserve(entry.target);
      }
    }, { rootMargin: "100px", threshold: 0.1 });
    return hoverObserver;
  }

  // MARK: Studio URL Resolution

  const studioUrlCache = new Map();
  const studioIdsCache = new Map();

  /**
   * Resolves all matching Jellyfin Studio IDs for a studio entry and its configured aliases.
   * @param {Object} studio - Studio configuration object.
   * @returns {Promise<string[]>} Array of matched Jellyfin studio IDs.
   */
  async function resolveStudioSectionIds(studio) {
    const cacheKey = studio.id || studio.name;
    if (studioIdsCache.has(cacheKey)) {
      return studioIdsCache.get(cacheKey);
    }

    const searchTerms = [studio.name, ...(studio.aliases || [])].filter(Boolean);
    const userId = window.ApiClient?.getCurrentUserId?.() || "";
    const matchedIds = new Set();

    if (window.ApiClient) {
      // Check Jellyfin's /Studios endpoint for matching studios
      for (const term of searchTerms) {
        try {
          const qs = new URLSearchParams({
            SearchTerm: term,
            Recursive: "true",
            Limit: "25"
          });
          if (userId) qs.set("userId", userId);
          const res = await window.ApiClient.getJSON(window.ApiClient.getUrl(`Studios?${qs.toString()}`));
          if (res && Array.isArray(res.Items)) {
            for (const item of res.Items) {
              const nameLower = (item.Name || "").toLowerCase().trim();
              const isMatch = searchTerms.some((st) => {
                const stLower = st.toLowerCase().trim();
                return nameLower === stLower || nameLower.includes(stLower) || stLower.includes(nameLower);
              });
              if (isMatch && item.Id) {
                matchedIds.add(item.Id);
              }
            }
          }
        } catch (e) { }
      }

      // if nothing matched directly via /Studios, search items that have Studios populated
      if (matchedIds.size === 0) {
        for (const term of searchTerms) {
          try {
            const qs = new URLSearchParams({
              StartIndex: "0",
              Limit: "10",
              Recursive: "true",
              IncludeItemTypes: "Movie,Series",
              Fields: "Studios",
              SearchTerm: term
            });
            const res = await window.ApiClient.getJSON(window.ApiClient.getUrl(`Users/${userId}/Items?${qs.toString()}`));
            if (res && Array.isArray(res.Items)) {
              for (const item of res.Items) {
                if (Array.isArray(item.Studios)) {
                  for (const s of item.Studios) {
                    const sLower = (s.Name || "").toLowerCase().trim();
                    if (searchTerms.some((st) => sLower.includes(st.toLowerCase().trim()) || st.toLowerCase().trim().includes(sLower))) {
                      if (s.Id) matchedIds.add(s.Id);
                    }
                  }
                }
              }
            }
          } catch (e) { }
        }
      }
    }

    const result = Array.from(matchedIds);
    studioIdsCache.set(cacheKey, result);
    return result;
  }

  /**
   * Resolves the target Jellyfin navigation hash URL for a studio card ("list" or "library" mode).
   * @param {Object} studio - Studio configuration object.
   * @param {Object} config - Normalized plugin configuration.
   * @returns {Promise<string>} Target hash URL.
   */
  async function resolveStudioUrl(studio, config) {
    const mode = config?.clickAction || "modal";
    const cacheKey = `${studio.id || studio.name}_${mode}`;
    if (studioUrlCache.has(cacheKey)) {
      return studioUrlCache.get(cacheKey);
    }

    const serverId = window.ApiClient?.serverId?.() || "";
    const resolvedIds = await resolveStudioSectionIds(studio);
    const matchedId = resolvedIds.length > 0 ? resolvedIds[0] : null;

    const appendParams = (qs) => {
      qs.set("includeItemTypes", "Movie,Series");
      qs.set("recursive", "true");
      if (serverId) qs.set("serverId", serverId);
      return qs;
    };

    let url = "";
    if (matchedId) {
      if (mode === "list") {
        const listQs = appendParams(new URLSearchParams());
        listQs.set("studioId", matchedId);
        listQs.set("studioIds", resolvedIds.join(","));
        listQs.set("name", studio.name);
        url = `#/list?${listQs.toString()}`;
      } else {
        // Native Jellyfin Studio details page (with Movies and Series tabs)
        url = `#/details?id=${matchedId}${serverId ? `&serverId=${serverId}` : ""}`;
      }
    } else {
      url = `#/search?query=${encodeURIComponent(studio.name)}`;
    }

    studioUrlCache.set(cacheKey, url);
    return url;
  }

  /**
   * Builds an interactive studio hub card element with optional hover video preview and click/drag handling.
   * @param {Object} studio - Studio configuration object.
   * @param {Object} config - Normalized plugin configuration.
   * @returns {HTMLAnchorElement} The constructed card element.
   */
  function createCard(studio, config) {
    const card = document.createElement("a");
    card.className = `studio-hub-card size-${config.cardSize || "standard"} mobile-size-${config.mobileCardSize || "compact"}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", studio.name);
    card.dataset.studioId = studio.id || "";
    card.dataset.studioName = studio.name || "";
    card.dataset.studioAliases = (studio.aliases || []).join("|");

    // Asynchronously resolve and set href for tab / open-in-new-tab support
    card.setAttribute("href", "#");
    resolveStudioUrl(studio, config).then((url) => {
      if (url) {
        card.setAttribute("href", url);
      }
    });

    // Video Element
    const videoUrl = resolveUrl(studio.videoUrl);
    if (config.hoverVideo !== false && videoUrl) {
      card.classList.add("has-video");
      const video = document.createElement("video");
      video.className = "studio-hub-video";
      video.src = videoUrl;
      video.loop = true;
      video.playsInline = true;
      video.muted = config.muteHoverVideo !== false;
      video.preload = "none";

      card.appendChild(video);

      const observer = getHoverObserver();
      if (observer) observer.observe(card);

      card.addEventListener("mouseenter", () => {
        try {
          if (video.readyState === 0) {
            video.load();
          }
          video.currentTime = 0;
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => { });
          }
        } catch { }
        video.classList.add("is-active");
      });

      card.addEventListener("mouseleave", () => {
        try {
          video.pause();
        } catch { }
        video.classList.remove("is-active");
      });
    }

    // Overlay Gradient
    const overlay = document.createElement("div");
    overlay.className = "studio-hub-overlay";
    card.appendChild(overlay);

    // Logo
    const logoWrap = document.createElement("div");
    logoWrap.className = "studio-hub-logo-wrap";

    const logoUrl = resolveUrl(studio.logoUrl);
    if (logoUrl) {
      const img = document.createElement("img");
      img.className = "studio-hub-logo";
      img.src = logoUrl;
      img.alt = studio.name;
      img.loading = "lazy";

      const checkSquareLogo = () => {
        if (img.naturalWidth && img.naturalHeight) {
          const ratio = img.naturalWidth / img.naturalHeight;
          if (ratio <= 1.45) {
            img.classList.add("is-square-logo");
          }
        }
      };

      if (img.complete && img.naturalWidth) {
        checkSquareLogo();
      } else {
        img.addEventListener("load", checkSquareLogo, { once: true });
      }
      img.onerror = () => {
        img.style.display = "none";
        if (!logoWrap.querySelector(".studio-hub-title-fallback")) {
          const fallback = document.createElement("div");
          fallback.className = "studio-hub-title-fallback";
          fallback.textContent = studio.name;
          logoWrap.appendChild(fallback);
        }
      };
      logoWrap.appendChild(img);
    } else {
      const fallback = document.createElement("div");
      fallback.className = "studio-hub-title-fallback";
      fallback.textContent = studio.name;
      logoWrap.appendChild(fallback);
    }

    card.appendChild(logoWrap);

    // Drag vs Click detection for mouse and touch dragging
    let cardDownX = 0;
    let cardDownY = 0;
    let cardWasDragged = false;

    const onCardPointerDown = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      cardDownX = pt ? pt.clientX : 0;
      cardDownY = pt ? pt.clientY : 0;
      cardWasDragged = false;
    };

    const onCardPointerMove = (e) => {
      if (!cardWasDragged) {
        const pt = e.touches ? e.touches[0] : e;
        if (pt && Math.hypot(pt.clientX - cardDownX, pt.clientY - cardDownY) > 6) {
          cardWasDragged = true;
        }
      }
    };

    const onCardPointerUp = (e) => {
      const pt = e.changedTouches ? e.changedTouches[0] : e;
      if (pt && Math.hypot(pt.clientX - cardDownX, pt.clientY - cardDownY) > 6) {
        cardWasDragged = true;
      }
    };

    card.setAttribute("draggable", "false");
    card.addEventListener("mousedown", onCardPointerDown, { passive: true });
    card.addEventListener("mousemove", onCardPointerMove, { passive: true });
    card.addEventListener("mouseup", onCardPointerUp, { passive: true });
    card.addEventListener("touchstart", onCardPointerDown, { passive: true });
    card.addEventListener("touchmove", onCardPointerMove, { passive: true });
    card.addEventListener("touchend", onCardPointerUp, { passive: true });

    // Click & Keyboard Handler based on ClickAction setting
    const triggerAction = async (e) => {
      const now = Date.now();
      const scrollerEl = card.closest('[is="emby-scroller"], .studio-hubs-native-scroller');
      const isSlyDragging = scrollerEl?.scroller?.dragging?.locked || (scrollerEl?.scroller?.dragging && scrollerEl.scroller.dragging.path > 6);

      // If user was dragging/scrolling, suppress click action completely (like native Jellyfin posters)
      if (cardWasDragged || now < suppressScrollerClicksUntil || isSlyDragging) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        }
        cardWasDragged = false;
        return;
      }

      const mode = config.clickAction || "modal";
      if (mode === "modal") {
        if (e) e.preventDefault();
        openStudioModal(studio);
      } else {
        // Normal left click without modifiers navigates within Jellyfin
        if (!e || (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey)) {
          if (e) e.preventDefault();
          const targetUrl = await resolveStudioUrl(studio, config);
          if (targetUrl) {
            const cleanTarget = targetUrl.replace(/^#\/?/, "");
            if (window.Emby?.Page?.show) {
              window.Emby.Page.show(cleanTarget);
            } else {
              window.location.hash = targetUrl;
            }
          }
        }
        // If ctrl/cmd/middle-click was pressed, default browser behavior opens in new tab!
      }
    };

    card.addEventListener("click", (e) => {
      const now = Date.now();
      const scrollerEl = card.closest('[is="emby-scroller"], .studio-hubs-native-scroller');
      const isSlyDragging = scrollerEl?.scroller?.dragging?.locked || (scrollerEl?.scroller?.dragging && scrollerEl.scroller.dragging.path > 6);

      if (cardWasDragged || now < suppressScrollerClicksUntil || isSlyDragging) {
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        cardWasDragged = false;
        return;
      }
      triggerAction(e);
    }, { capture: true });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerAction(e);
      }
    });

    return card;
  }

  // MARK: Studio Modal Catalog Dialog

  function ensureModal() {
    let modal = document.getElementById(MODAL_ID);
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.innerHTML = `
      <div class="studio-hubs-modal__backdrop"></div>
      <div class="studio-hubs-modal__dialog" role="dialog" aria-modal="true">
        <div class="studio-hubs-modal__header">
          <h2 class="studio-hubs-modal__title"></h2>
          <button type="button" class="studio-hubs-modal__close" aria-label="Close">
            <span class="material-icons close"></span>
          </button>
        </div>
        <div class="studio-hubs-modal__body">
          <div class="studio-hubs-modal__section" id="studio-movies-section">
            <h3 class="studio-hubs-modal__section-title">Movies</h3>
            <div class="studio-hubs-modal__grid" id="studio-movies-grid"></div>
          </div>
          <div class="studio-hubs-modal__section" id="studio-series-section">
            <h3 class="studio-hubs-modal__section-title">Series</h3>
            <div class="studio-hubs-modal__grid" id="studio-series-grid"></div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeBtn = modal.querySelector(".studio-hubs-modal__close");
    const backdrop = modal.querySelector(".studio-hubs-modal__backdrop");

    const closeModal = () => {
      modal.classList.remove("is-open");
    };

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    return modal;
  }

  /**
   * Opens the in-app studio catalog modal and loads matching movies and TV shows via StudioIds.
   * @param {Object} studio - Studio configuration object.
   */
  async function openStudioModal(studio) {
    const modal = ensureModal();
    const titleEl = modal.querySelector(".studio-hubs-modal__title");
    const moviesGrid = modal.querySelector("#studio-movies-grid");
    const seriesGrid = modal.querySelector("#studio-series-grid");

    titleEl.textContent = studio.name;
    moviesGrid.innerHTML = '<div class="studio-hubs-modal__empty">Loading movies...</div>';
    seriesGrid.innerHTML = '<div class="studio-hubs-modal__empty">Loading TV shows...</div>';

    modal.classList.add("is-open");

    const userId = window.ApiClient?.getCurrentUserId?.() || "";
    if (!userId) {
      moviesGrid.innerHTML = '<div class="studio-hubs-modal__empty">User not logged in.</div>';
      seriesGrid.innerHTML = "";
      return;
    }

    const searchTerms = [studio.name, ...(studio.aliases || [])].filter(Boolean);
    const resolvedStudioIds = await resolveStudioSectionIds(studio);

    // Fetch items matching studio name or aliases
    async function fetchItems(includeItemTypes) {
      const itemsMap = new Map();

      // Primary: Query Jellyfin by resolved StudioIds
      if (resolvedStudioIds.length > 0) {
        try {
          const qs = new URLSearchParams({
            StartIndex: "0",
            Limit: "120",
            Recursive: "true",
            IncludeItemTypes: includeItemTypes,
            SortBy: "DateCreated,SortName",
            SortOrder: "Descending",
            Fields: "ImageTags,PrimaryImageAspectRatio,ProductionYear,Studios",
            StudioIds: resolvedStudioIds.join(",")
          });
          const res = await window.ApiClient.getJSON(window.ApiClient.getUrl(`Users/${userId}/Items?${qs.toString()}`));
          if (res && Array.isArray(res.Items)) {
            for (const item of res.Items) {
              if (item && item.Id && !itemsMap.has(item.Id)) {
                itemsMap.set(item.Id, item);
              }
            }
          }
        } catch (e) {
          console.warn("🎥Studio Hubs Enhanced: Error fetching items by StudioIds:", e);
        }
      }

      // Secondary fallback: Query by Studios parameter (studio name and aliases)
      if (itemsMap.size === 0) {
        for (const term of searchTerms) {
          try {
            const qs = new URLSearchParams({
              StartIndex: "0",
              Limit: "120",
              Recursive: "true",
              IncludeItemTypes: includeItemTypes,
              SortBy: "DateCreated,SortName",
              SortOrder: "Descending",
              Fields: "ImageTags,PrimaryImageAspectRatio,ProductionYear,Studios",
              Studios: term
            });
            const res = await window.ApiClient.getJSON(window.ApiClient.getUrl(`Users/${userId}/Items?${qs.toString()}`));
            if (res && Array.isArray(res.Items)) {
              for (const item of res.Items) {
                if (item && item.Id && !itemsMap.has(item.Id)) {
                  itemsMap.set(item.Id, item);
                }
              }
            }
          } catch (e) {
            console.warn("🎥Studio Hubs Enhanced: Error fetching items for studio term:", term, e);
          }
        }
      }

      return Array.from(itemsMap.values());
    }

    const [movies, series] = await Promise.all([
      fetchItems("Movie"),
      fetchItems("Series")
    ]);

    function renderGrid(grid, items, emptyText) {
      grid.innerHTML = "";
      if (!items || items.length === 0) {
        grid.innerHTML = `<div class="studio-hubs-modal__empty">${emptyText}</div>`;
        return;
      }

      const serverId = window.ApiClient?.serverId?.() || "";

      for (const item of items) {
        const itemCard = document.createElement("a");
        itemCard.className = "studio-hubs-modal__item";
        itemCard.href = `#/details?id=${item.Id}${serverId ? `&serverId=${serverId}` : ""}`;
        itemCard.addEventListener("click", () => {
          modal.classList.remove("is-open");
        });

        const imageWrap = document.createElement("div");
        imageWrap.className = "studio-hubs-modal__item-image-wrap";

        if (item.ImageTags && item.ImageTags.Primary) {
          const img = document.createElement("img");
          img.className = "studio-hubs-modal__item-image";
          img.src = window.ApiClient.getScaledImageUrl(item.Id, {
            type: "Primary",
            tag: item.ImageTags.Primary,
            maxWidth: 300,
            quality: 90
          });
          img.alt = item.Name || "";
          img.loading = "lazy";
          imageWrap.appendChild(img);
        } else {
          const fallback = document.createElement("div");
          fallback.className = "studio-hubs-modal__item-fallback";
          fallback.textContent = item.Name || "Untitled";
          imageWrap.appendChild(fallback);
        }

        const info = document.createElement("div");
        info.className = "studio-hubs-modal__item-info";

        const itemTitle = document.createElement("div");
        itemTitle.className = "studio-hubs-modal__item-title";
        itemTitle.textContent = item.Name || "Untitled";
        info.appendChild(itemTitle);

        if (item.ProductionYear) {
          const year = document.createElement("div");
          year.className = "studio-hubs-modal__item-year";
          year.textContent = String(item.ProductionYear);
          info.appendChild(year);
        }

        itemCard.appendChild(imageWrap);
        itemCard.appendChild(info);
        grid.appendChild(itemCard);
      }
    }

    renderGrid(moviesGrid, movies, "No movies found for this studio.");
    renderGrid(seriesGrid, series, "No TV shows found for this studio.");
  }

  // MARK: Render Orchestrator

  // Main render orchestrator: builds or updates the StudioHubs section on the Jellyfin home screen
  async function renderStudioHubsEnhanced() {
    if (isRendering) return;
    if (!isHomePage()) return;

    const container = getHomeContainer();
    if (!container) {
      if (renderContainerRetryCount < MAX_CONTAINER_RETRIES) {
        renderContainerRetryCount++;
        setTimeout(() => {
          scheduleRender(300);
        }, 500);
      }
      return;
    }
    renderContainerRetryCount = 0;

    isRendering = true;
    if (watchdogTimer) clearTimeout(watchdogTimer);
    watchdogTimer = setTimeout(() => {
      console.warn("🎥Studio Hubs Enhanced: render watchdog: forcing isRendering=false after stuck render");
      isRendering = false;
    }, 15000);

    try {
      const config = await fetchConfig();
      if (!config || config.isEnabled === false) {
        const existing = document.getElementById(SECTION_ID);
        if (existing) existing.remove();
        return;
      }

      let section = document.getElementById(SECTION_ID);
      const scrollerEl = section ? section.querySelector('[is="emby-scroller"], .studio-hubs-native-scroller') : null;
      const isScrollerAlive = scrollerEl && scrollerEl.scroller && typeof scrollerEl.scroller.reload === "function";
      const hasCards = section && !!section.querySelector(".studio-hub-card");
      const resolvedTitle = getSectionTitle(config);
      const currentConfigHash = `${config.cardDesign || "disney-plus"}_${config.cardSize || "standard"}_${config.mobileCardSize || "compact"}_${config.clickAction || "modal"}_${config.randomOrder}_${config.hideSectionTitle}_${resolvedTitle}_${(config.studios || []).length}`;

      const needsRebuild = !section ||
        !isScrollerAlive ||
        !hasCards ||
        section.dataset.renderedConfig !== currentConfigHash;

      if (!section) {
        section = document.createElement("div");
        section.id = SECTION_ID;
      }

      if (needsRebuild) {
        section.dataset.renderedConfig = currentConfigHash;
        section.className = `homeSection theme-${config.cardDesign || "disney-plus"}`;

        section.classList.toggle("no-section-title", !!config.hideSectionTitle);
        const titleHtml = config.hideSectionTitle
          ? ""
          : `
          <div class="sectionTitleContainer sectionTitleContainer-cards">
            <h2 class="sectionTitle sectionTitle-cards padded-left">${getSectionTitle(config)}</h2>
          </div>`;
        section.innerHTML = `
          ${titleHtml}
          <div is="emby-scroller" class="studio-hubs-native-scroller padded-top-focusscale padded-bottom-focusscale" data-centerfocus="true">
            <div is="emby-itemscontainer" class="itemsContainer scrollSlider focuscontainer-x animatedScrollX studio-hubs-row" role="list"></div>
          </div>
        `;

        const row = section.querySelector(".studio-hubs-row");

        // Filter, deduplicate and sort studios
        let rawList = Array.isArray(config.studios) ? config.studios.filter((s) => s.isEnabled !== false) : [];
        if (rawList.length === 0 && (!config.studios || config.studios.length === 0)) {
          rawList = DEFAULT_STUDIOS.slice();
        }

        const seenRenderIds = new Set();
        let studios = [];
        for (const s of rawList) {
          const sid = String(s.id || "").toLowerCase().trim();
          if (!sid || !seenRenderIds.has(sid)) {
            if (sid) seenRenderIds.add(sid);
            studios.push(s);
          }
        }

        if (config.randomOrder) {
          studios = studios.slice().sort(() => Math.random() - 0.5);
        } else {
          studios.sort((a, b) => (a.order || 0) - (b.order || 0));
        }

        if (studios.length === 0) {
          row.innerHTML = '<div class="studio-hubs-empty">No active studios configured.</div>';
        } else {
          for (const studio of studios) {
            row.appendChild(createCard(studio, config));
          }
        }
      }

      placeSectionInContainer(container, section, config);
      if (config.cardSize === "library" || config.cardSize === "native" || config.mobileCardSize === "library" || config.mobileCardSize === "native") {
        syncNativeCardDimensions(section);
      }

      // Ensure emby-scroller web component initializes properly if polyfill hasn't fired attachedCallback
      const currentScrollerEl = section.querySelector('[is="emby-scroller"], .studio-hubs-native-scroller');
      if (currentScrollerEl && !currentScrollerEl.scroller && typeof currentScrollerEl.attachedCallback === "function") {
        try {
          currentScrollerEl.attachedCallback();
        } catch (e) {
          console.warn("🎥Studio Hubs Enhanced: attachedCallback failed:", e);
        }
      }

      const reloadScroller = () => {
        if (config.cardSize === "library" || config.cardSize === "native" || config.mobileCardSize === "library" || config.mobileCardSize === "native") {
          syncNativeCardDimensions(section);
        }
        const scroller = section.querySelector('[is="emby-scroller"], .studio-hubs-native-scroller');
        if (scroller && scroller.scroller && typeof scroller.scroller.reload === "function") {
          scroller.scroller.reload();
        }
        const scrollButtons = section.querySelector('[is="emby-scrollbuttons"], .emby-scrollbuttons');
        if (scrollButtons && typeof scrollButtons.scrollHandler === "function") {
          scrollButtons.scrollHandler();
        }
        const row = section.querySelector(".studio-hubs-row");
        if (row) {
          row.dispatchEvent(new CustomEvent("itemsloaded", { bubbles: true }));
        }
      };

      // Delegate scroll button clicks to ensure button state refresh
      if (!section.dataset.scrollDelegated) {
        section.dataset.scrollDelegated = "true";
        section.addEventListener("click", (e) => {
          const btn = e.target.closest?.(".emby-scrollbuttons-button");
          if (btn) {
            setTimeout(reloadScroller, 320);
          }
        });
      }

      // Ensure drag-to-scroll never accidentally clicks studio cards on mouse release
      if (currentScrollerEl && !currentScrollerEl.dataset.dragTracked) {
        currentScrollerEl.dataset.dragTracked = "true";

        const onScrollerDragStart = (e) => {
          const pt = e.touches ? e.touches[0] : e;
          scrollerDragStartX = pt ? pt.clientX : 0;
          scrollerDragStartY = pt ? pt.clientY : 0;
          scrollerIsDragging = false;
        };

        const onScrollerDragMove = (e) => {
          const pt = e.touches ? e.touches[0] : e;
          if (pt && Math.hypot(pt.clientX - scrollerDragStartX, pt.clientY - scrollerDragStartY) > 6) {
            scrollerIsDragging = true;
          }
        };

        const onScrollerDragEnd = () => {
          if (scrollerIsDragging) {
            suppressScrollerClicksUntil = Date.now() + 250;
          }
          scrollerIsDragging = false;
        };

        currentScrollerEl.addEventListener("mousedown", onScrollerDragStart, { passive: true });
        window.addEventListener("mousemove", onScrollerDragMove, { passive: true });
        window.addEventListener("mouseup", onScrollerDragEnd, { passive: true });

        currentScrollerEl.addEventListener("touchstart", onScrollerDragStart, { passive: true });
        window.addEventListener("touchmove", onScrollerDragMove, { passive: true });
        window.addEventListener("touchend", onScrollerDragEnd, { passive: true });

        currentScrollerEl.addEventListener("click", (e) => {
          if (Date.now() < suppressScrollerClicksUntil) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          }
        }, { capture: true });
      }

      reloadScroller();
      requestAnimationFrame(reloadScroller);
      setTimeout(reloadScroller, 100);
      setTimeout(reloadScroller, 350);
    } catch (err) {
      console.error("🎥Studio Hubs Enhanced: Render failed:", err);
    } finally {
      if (watchdogTimer) {
        clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      isRendering = false;
    }
  }

  // MARK: Lifecycle Hooks & Debounced Observers

  function scheduleRender(delay = 80) {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(() => {
      renderTimer = null;
      renderStudioHubsEnhanced();
    }, delay);
  }

  function onNavigate() {
    if (isHomePage()) {
      scheduleRender(50);
    }
  }

  window.addEventListener("hashchange", onNavigate, { passive: true });
  window.addEventListener("popstate", onNavigate, { passive: true });
  window.addEventListener("pageshow", onNavigate, { passive: true });
  document.addEventListener("viewbeforeshow", (e) => {
    const view = e.detail?.view || e.target;
    const id = view?.id || "";
    if (id === "indexPage" || id === "homePage" || view?.classList?.contains("homePage") || isHomePage()) {
      scheduleRender(30);
    }
  }, { passive: true });
  document.addEventListener("viewshow", (e) => {
    const view = e.detail?.view || e.target;
    const id = view?.id || "";
    if (id === "indexPage" || id === "homePage" || view?.classList?.contains("homePage") || isHomePage()) {
      scheduleRender(50);
    }
  }, { passive: true });

  const observer = new MutationObserver((mutations) => {
    if (!isHomePage()) return;

    let isRelevant = false;
    for (const m of mutations) {
      // Completely ignore our own modifications to avoid infinite observer loops!
      if (m.target && (m.target.id === SECTION_ID || m.target.closest?.(`#${SECTION_ID}`))) {
        continue;
      }
      if (m.addedNodes && m.addedNodes.length > 0) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1 && node.id !== SECTION_ID && !node.closest?.(`#${SECTION_ID}`)) {
            if (node.classList && (
              node.classList.contains("homeSectionsContainer") ||
              node.classList.contains("sections") ||
              node.classList.contains("verticalSection") ||
              node.classList.contains("itemsContainer")
            )) {
              isRelevant = true;
              break;
            }
          }
        }
      }
      if (isRelevant) break;
    }

    if (!isRelevant) return;

    if (mutationTimer) clearTimeout(mutationTimer);
    mutationTimer = setTimeout(() => {
      mutationTimer = null;
      const section = document.getElementById(SECTION_ID);
      const container = getHomeContainer();
      if (!section) {
        renderStudioHubsEnhanced();
      } else if (container && cachedConfig) {
        if (cachedConfig.cardSize === "library" || cachedConfig.cardSize === "native" || cachedConfig.mobileCardSize === "library" || cachedConfig.mobileCardSize === "native") {
          syncNativeCardDimensions(section);
        }
        placeSectionInContainer(container, section, cachedConfig);
        const scrollerEl = section.querySelector('[is="emby-scroller"], .studio-hubs-native-scroller');
        if (scrollerEl && scrollerEl.scroller && typeof scrollerEl.scroller.reload === "function") {
          scrollerEl.scroller.reload();
        }
      }
    }, 250);
  });

  window.addEventListener("resize", () => {
    if (cachedConfig && (cachedConfig.cardSize === "library" || cachedConfig.cardSize === "native" || cachedConfig.mobileCardSize === "library" || cachedConfig.mobileCardSize === "native")) {
      syncNativeCardDimensions();
    }
  }, { passive: true });

  /**
   * Starts the MutationObserver once document.body or document.documentElement is available.
   * @returns {boolean} True if observation started immediately.
   */
  function startObserver() {
    const target = document.body || document.documentElement;
    if (target) {
      try {
        observer.observe(target, { childList: true, subtree: true });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  if (!startObserver()) {
    document.addEventListener("DOMContentLoaded", () => startObserver(), { once: true });
  }

  // Initial boot
  scheduleRender(150);
})();
