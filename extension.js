let onNavigate = null;
const appliedDNPs = new Set();

function parseList(raw) {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function getFiltersFromSettings(extensionAPI) {
  const includes = parseList(extensionAPI.settings.get("includes"));
  const removes = parseList(extensionAPI.settings.get("removes"));
  return { includes, removes };
}

function mergeFilters(existing, configured) {
  const existingIncludes = existing?.includes || [];
  const existingRemoves = existing?.removes || [];
  const includes = [...new Set([...existingIncludes, ...configured.includes])];
  const removes = [...new Set([...existingRemoves, ...configured.removes])];
  return { includes, removes };
}

function applyFiltersToPage(extensionAPI, pageTitle) {
  const configured = getFiltersFromSettings(extensionAPI);
  if (configured.includes.length === 0 && configured.removes.length === 0) return;

  const existing = window.roamAlphaAPI.ui.filters.getPageLinkedRefsFilters({
    page: { title: pageTitle },
  });
  const merged = mergeFilters(existing, configured);

  console.log(`dnp-default-filters: Applying filters to "${pageTitle}"`, merged);
  window.roamAlphaAPI.ui.filters.setPageLinkedRefsFilters({
    page: { title: pageTitle },
    filters: merged,
  });
}

function tryApplyForDNP(extensionAPI, uid) {
  if (appliedDNPs.has(uid)) return;

  const title =
    window.roamAlphaAPI.data.pull("[:node/title]", [":block/uid", uid])?.[":node/title"] || "";
  if (!window.roamAlphaAPI.util.pageTitleToDate(title)) return;

  applyFiltersToPage(extensionAPI, title);
  appliedDNPs.add(uid);
}

function onload({ extensionAPI }) {
  extensionAPI.settings.panel.create({
    tabTitle: "DNP Default Filters",
    settings: [
      {
        id: "includes",
        name: "Includes filter",
        description:
          "Comma-separated page names to include (only show references to these pages). Example: Queries, Projects",
        action: { type: "input", placeholder: "page1, page2" },
      },
      {
        id: "removes",
        name: "Removes filter",
        description:
          "Comma-separated page names to remove/exclude (hide references to these pages). Example: TODO, Evergreens",
        action: { type: "input", placeholder: "page1, page2" },
      },
      {
        id: "auto-apply",
        name: "Auto-apply on navigation",
        description:
          "Automatically apply filters when navigating to a daily note page",
        action: { type: "switch" },
      },
    ],
  });

  // Default auto-apply to on if not yet set
  if (extensionAPI.settings.get("auto-apply") === null) {
    extensionAPI.settings.set("auto-apply", true);
  }

  extensionAPI.ui.commandPalette.addCommand({
    label: "DNP Filters: Apply to current page",
    callback: async () => {
      const uid =
        await window.roamAlphaAPI.ui.mainWindow.getOpenPageOrBlockUid();
      if (!uid) {
        console.warn("dnp-default-filters: No page is currently open.");
        return;
      }
      const pageInfo = window.roamAlphaAPI.data.pull(
        "[:node/title :block/uid]",
        [":block/uid", uid]
      );
      const title = pageInfo?.[":node/title"];
      if (!title) {
        console.warn(
          "dnp-default-filters: Could not resolve page title for uid:",
          uid
        );
        return;
      }
      if (!window.roamAlphaAPI.util.pageTitleToDate(title)) {
        console.warn(
          `dnp-default-filters: "${title}" is not a daily note page.`
        );
        return;
      }
      applyFiltersToPage(extensionAPI, title);
    },
  });

  // Auto-apply for today's DNP on load
  if (extensionAPI.settings.get("auto-apply")) {
    const todayUid = window.roamAlphaAPI.util.dateToPageUid(new Date());
    tryApplyForDNP(extensionAPI, todayUid);
  }

  // Auto-apply when navigating to any DNP
  onNavigate = () => {
    if (!extensionAPI.settings.get("auto-apply")) return;
    const match = window.location.hash.match(/\/page\/(.+)$/);
    if (!match) return;
    const uid = match[1];
    tryApplyForDNP(extensionAPI, uid);
  };
  window.addEventListener("hashchange", onNavigate);

  console.log("dnp-default-filters: Loaded");
}

function onunload() {
  if (onNavigate) {
    window.removeEventListener("hashchange", onNavigate);
    onNavigate = null;
  }
  appliedDNPs.clear();
  console.log("dnp-default-filters: Unloaded");
}

export default {
  onload,
  onunload,
};
