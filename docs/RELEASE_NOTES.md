Jellyfin Discovery 0.7.9 and the independently installable Jellyfin Request Hub:

Discovery (0.7.9):
- Overflow Arrow Left of Divider: positioned the header overflow toggle (`⌃` / `⌄`) immediately to the **left** of the vertical bar divider (`[data-sleekfin-header-separator]`), keeping hidden categories grouped cleanly with the navigation tabs while Search & Profile stay to the right of the divider.
- Removed Back Button from Nav Bar: suppressed `jellyfin:back` inside the floating header proxy (`[data-sleekfin-header-proxy]`) and overflow drawer so a redundant Back button never appears in the nav bar on Movies, Shows, or other top-level pages on mobile or desktop.

Request Hub (0.7.9):
- Release parity bump with Jellyfin Discovery 0.7.9.
