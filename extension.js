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

function tryApplyForDNP(extensionAPI, uid) {
  if (appliedDNPs.has(uid)) return;

  const pageTitle = window.roamAlphaAPI.util.dateToPageTitle(
    window.roamAlphaAPI.util.pageTitleToDate(
      window.roamAlphaAPI.data.pull("[:node/title]", [":block/uid", uid])?.[":node/title"] || ""
    )
  );
  if (!pageTitle) return;

  const filters = getFiltersFromSettings(extensionAPI);
  if (filters.includes.length === 0 && filters.removes.length === 0) return;

  console.log(`dnp-default-filters: Applying filters to "${pageTitle}"`, filters);
  window.roamAlphaAPI.ui.filters.setPageLinkedRefsFilters({
    page: { title: pageTitle },
    filters,
  });
  appliedDNPs.add(uid);
}

function applyFiltersToDNP(extensionAPI, pageTitle) {
  const filters = getFiltersFromSettings(extensionAPI);
  if (filters.includes.length === 0 && filters.removes.length === 0) {
    console.log("dnp-default-filters: No filters configured, skipping.");
    return;
  }
  console.log(`dnp-default-filters: Applying filters to "${pageTitle}"`, filters);
  window.roamAlphaAPI.ui.filters.setPageLinkedRefsFilters({
    page: { title: pageTitle },
    filters,
  });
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
    ],
  });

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
      applyFiltersToDNP(extensionAPI, title);
    },
  });

  // Auto-apply for today's DNP on load
  const todayUid = window.roamAlphaAPI.util.dateToPageUid(new Date());
  tryApplyForDNP(extensionAPI, todayUid);

  // Auto-apply when navigating to any DNP
  onNavigate = () => {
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
