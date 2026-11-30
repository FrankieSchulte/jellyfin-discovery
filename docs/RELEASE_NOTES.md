Jellyfin Discovery 0.7.8 and the independently installable Jellyfin Request Hub:

Discovery (0.7.8):
- Fixed Bottom Nav Bar Dropdown Placement: whenever the floating nav bar is docked at the bottom of the screen (mobile / `<= 899px`), the **Profile picture** (`#app-user-menu`), **Header Overflow** (`.fx-header-overflow-menu`), **SyncPlay**, and **Cast** dropdowns now open **above** the nav bar instead of off the bottom of the viewport.
- Removed Stray Settings-Only Overflow Dropdown: stopped forcing the `⌄` overflow chevron visible on `<= 899px` when all nav tabs fit, and removed the duplicate `Settings` item from the header overflow menu/drawer so **Settings** lives cleanly under the Profile picture dropdown.
- Fixed Mobile Search Bar Re-Focus: disabled `pointer-events` on SleekFin's empty `80px`-tall top `[data-sleekfin-header-toolbar]` strip on mobile/bottom-nav layouts so it no longer swallows taps on `#searchPage`'s search input after clicking off, and made tapping anywhere inside `.searchFieldsInner` re-focus `#searchTextInput`.

Request Hub (0.7.8):
- Fixed Discover Posters & Category Icons (Desktop & Mobile): scoped glass pill button rules to `.rh-root button:not(.rh-card):not(.rh-media-card):not(.rh-row-arrow)` and enforced vertical flex layout (`flex-direction: column`) on `.rh-card` and block layout on `.rh-media-card` so Discover posters no longer collapse horizontally next to long titles and Movie Genres / TV Genres / Studios / Networks cards render cleanly on both web and mobile.
