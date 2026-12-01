---
name: Customer Discovery Studio
description: A light, hairline gate board where customer evidence ranks hypotheses live.
colors:
  primary: "#1d3a8f"
  primary-hover: "#172f75"
  primary-ink: "#ffffff"
  primary-soft: "#eef1fb"
  primary-line: "#c7d0ef"
  signal: "#ffd84d"
  signal-soft: "#fff5cc"
  signal-ink: "#6b5200"
  lead: "#1c7c54"
  lead-soft: "#e5f3ec"
  emerge: "#2f6690"
  emerge-soft: "#e6eff6"
  mixed: "#a3620a"
  mixed-soft: "#fbf0df"
  against: "#b4332b"
  against-soft: "#fbe9e7"
  thin: "#59677a"
  thin-soft: "#edf0f4"
  none: "#7c828c"
  none-soft: "#f0f0ed"
  seg-small: "#0e7c86"
  seg-larger: "#5b4bc4"
  ground: "#f5f4f0"
  panel: "#ffffff"
  panel-2: "#fafaf7"
  track: "#ecebe6"
  tag-fill: "#efeee9"
  ink: "#14171c"
  ink-2: "#4a505a"
  ink-3: "#646a74"
  rule: "#e4e2db"
  rule-strong: "#cfccc3"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    fontSize: "27px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 100"
  headline:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "23px"
    fontWeight: 650
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 100"
  title:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "16px"
    fontWeight: 650
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 100"
  board-row:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "16.5px"
    fontWeight: 650
    fontVariation: "'wdth' 85"
  figure:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "30px"
    fontWeight: 650
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 85"
  rank:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "24px"
    fontWeight: 650
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 80"
  stub-value:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "19px"
    fontWeight: 650
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "'wdth' 100"
  body-sm:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "12px"
    fontWeight: 650
    letterSpacing: "0.07em"
    fontVariation: "'wdth' 80"
  board-header:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "12.5px"
    fontWeight: 650
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 75"
  chip:
    fontFamily: "Archivo, ui-sans-serif, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  tag: "4px"
  sm: "6px"
  control: "8px"
  segmented: "9px"
  panel: "10px"
  pill: "999px"
spacing:
  hairline: "1px"
  xs: "4px"
  sm: "8px"
  cell: "12px"
  md: "16px"
  panel-y: "18px"
  gap: "20px"
  panel-x: "22px"
  lg: "24px"
  shell: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.primary-ink}"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.panel-2}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "9px 16px"
  button-ghost-hover:
    backgroundColor: "{colors.track}"
  segmented:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.segmented}"
    padding: "3px"
  segmented-active:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    padding: "7px 14px"
  tab-filter:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  tab-filter-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
  pill-leading:
    backgroundColor: "{colors.lead-soft}"
    textColor: "{colors.lead}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  pill-emerging:
    backgroundColor: "{colors.emerge-soft}"
    textColor: "{colors.emerge}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  pill-mixed:
    backgroundColor: "{colors.mixed-soft}"
    textColor: "{colors.mixed}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  pill-against:
    backgroundColor: "{colors.against-soft}"
    textColor: "{colors.against}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  pill-thin:
    backgroundColor: "{colors.thin-soft}"
    textColor: "{colors.thin}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  pill-none:
    backgroundColor: "{colors.none-soft}"
    textColor: "{colors.none}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  chip-changed:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    typography: "{typography.chip}"
    rounded: "{rounded.tag}"
    padding: "3px 8px"
  id-tag:
    backgroundColor: "{colors.tag-fill}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "18px 22px 22px"
  board-row-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    height: "78px"
---

# Design System: Customer Discovery Studio

## Overview

**Creative North Star: "The Evidence Gate Board"**

The product reads like a departures board for ideas. Hypotheses sit in ranked rows, and when the segment changes they slide to new positions. A row whose status changed holds a yellow "Was …" chip until the visitor deals with it. The rest of the world is quiet so that this movement stands out: a warm paper ground, white panels outlined in 1px hairlines, near-black ink, and one variable family (Archivo). Its wide and normal widths carry prose, and its condensed widths carry anything you would read off a board: ranks, IDs, figures, column headers, and status labels.

Density is that of enterprise analysis software: tables, balance bars, and three-column evidence splits, with every number in tabular figures. Colour does semantic work only. Six evidence-tier colours tell the visitor how strong a case is, two segment colours tell which population a series belongs to, deep ink-blue marks what the visitor has chosen and what to do next, and a single signal yellow means "this changed". The boarding-pass stub in the brief rail ends the flow. It is a three-cell ticket of segment, hypothesis, and interviews, and it ends in a perforated edge.

The world rejects the category default of a sidebar of same-size insight cards covered in tag chips. Ranking is the main structure, and a card is never the unit of meaning.

**Key Characteristics:**
- Warm paper ground, white hairline panels, no ambient card shadows.
- One family, Archivo variable (wdth 75–125). Prose sits at wdth 100, and board, ID, figure, and label text is condensed to wdth 75–85.
- Tabular figures everywhere a number appears.
- Colours carry meaning: evidence tiers, segment series, ink-blue selection, and yellow for "changed" only.
- The signature is the Hypothesis Board: FLIP rerank on segment change plus a held change chip.
- Gate-board vernacular appears as condensed uppercase column headers and a perforated boarding-pass stub.

## Colors

The palette is a quiet paper-and-ink neutral system that carries meaning through a small set of state colours. Nothing in it is decorative.

### Primary
- **Ledger Ink-Blue** (primary): the only colour for "you chose this" and "do this next". It fills primary buttons, the selected board row's soft fill and 3px inset left bar, checked radios and checkboxes, focus outlines, caret colour, and accent colour. Its hover state is the deeper **Night Ink-Blue** (primary-hover). **Ink-Blue Wash** (primary-soft) fills selected rows and text selection, and **Ink-Blue Line** (primary-line) is the matching soft stroke.

### Secondary
- **Departure Yellow** (signal): the "changed" chip on the Hypothesis Board and nothing else. It shows with **Umber Signal Ink** (signal-ink) text, and its entrance pulse is a 6px ring at 55% of the same yellow. **Pale Signal** (signal-soft) is reserved for the same meaning.

### Tertiary
Each evidence tier is a pair of a strong colour for text, dots, and bars and a soft fill for the pill ground.
- **Ledger Green** (lead / lead-soft): leading explanation. It is also used for completed steps, supporting evidence, filled coverage meters, and copy success.
- **Harbour Blue** (emerge / emerge-soft): emerging evidence, follow-up tags, and "fills a gap" candidates.
- **Ochre** (mixed / mixed-soft): conflicted or mixed evidence, counter-evidence candidates, and brief warnings.
- **Brick Red** (against / against-soft): evidence points the other way, missing-perspective icons, and copy errors.
- **Slate** (thin / thin-soft): thin evidence.
- **Pewter** (none / none-soft): no evidence yet.
- **Small-Team Teal** (seg-small) and **Larger-Team Violet** (seg-larger): segment series in the funnel chart, loss meters, legends, and segment tags. They never mark status.

### Neutral
- **Warm Paper** (ground): the page ground behind every panel, and the colour that the boarding-pass perforation notches cut through to.
- **Panel White** (panel): panel, row, and control surfaces.
- **Bone** (panel-2): panel footers, sub-heads, board header row, and secondary hover.
- **Track Stone** (track): unfilled meter and bar tracks, the segmented-control well, and ghost-button hover.
- **Tag Stone** (tag-fill): the ground for hypothesis IDs and theme tags.
- **Near-Black Ink** (ink), **Graphite** (ink-2), **Pewter Text** (ink-3): primary text, secondary text, and metadata. Ink also fills the current step marker and the active filter tab.
- **Hairline** (rule) and **Strong Hairline** (rule-strong): 1px panel borders, row dividers, and control strokes.

### Named Rules
**The One Yellow Rule.** Signal yellow means "this status changed since the last segment" and appears nowhere else: not on hover, not as emphasis, and not as a highlight.

**The Ink-Blue Is You Rule.** Ink-blue marks the visitor's selections, primary actions, and focus. Wayfinding uses near-black ink instead: the current step and the active filter tab are ink, not blue.

**The Meaning-Only Colour Rule.** Tier colours encode evidence strength and segment colours encode population. Neither is used decoratively, and the two families never swap roles.

## Typography

**Display Font:** Archivo variable, wdth 75–125, weights 400–700 (with ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial)
**Body Font:** Archivo, the same family at wdth 100
**Label/Mono Font:** Archivo condensed (wdth 75–85); there is no mono face

**Character:** One grotesque family stretched across its width axis. Normal widths read as calm corporate prose, and condensed widths read as a departures board. Headings use weight 650 with slight negative tracking.

### Hierarchy
- **Display** (650, 27px, 1.2, wdth 100): the page heading for each step, balanced wrap, max about 820px. 23px on phones.
- **Headline** (650, 23px): the discovery brief's document title.
- **Title** (650, 16px): panel and board titles. The decision title in the brief rail is 20px.
- **Board Row** (650, 16.5px, wdth 85): hypothesis names on the board. Their statements below are 13px ink-3, clamped to two lines.
- **Figure** (650, 30px, wdth 85, tabular): headline numbers such as loss values. Related figures are the **Rank** (24px, wdth 80, 20px on phones) and the **Stub Value** (19px, wdth 75).
- **Body** (400, 15px, 1.5): default text and quotes. Brief prose is 14.5px at 1.55 with a maximum width of 72ch.
- **Body Small** (400, 13px): panel subtitles, metadata, and hints.
- **Label** (650, 11–12px, 0.06–0.08em, uppercase, wdth 80): table headers, brief section labels, rail headings, and stub field names.
- **Board Header** (650, 12.5px, 0.08em, uppercase, wdth 75): the Hypothesis Board column header row.
- **Chip** (600, 12px): pills, change chips, segment tags, and theme tags. Board status pills switch to uppercase, wdth 80, and 0.05em tracking.

### Named Rules
**The One Family, Many Widths Rule.** Archivo is the only family. Hierarchy comes from width and weight, not from a second face: wdth 100 for prose, and wdth 75–85 for ranks, IDs, figures, column headers, and board statuses.

**The Tabular Figures Rule.** Every number (ranks, counts, percentages, chart labels, and table cells) uses tabular figures so that columns align and values do not shift during a rerank.

## Layout

The content column is centred at a maximum of 1320px, with 32px gutters that drop to 16px at 900px and below. A sticky white top bar holds the brand, the case question, the Simulated data badge, and an underlined step strip. A translucent paper action bar is sticky at the bottom (92% ground with an 8px backdrop blur), and the primary action sits at its right.

Each step opens with a page heading, followed by hairline panels stacked 20px apart. Two-column splits are 1.7fr/1fr for evidence and 1fr/340px for brief and rail. The board is a six-column grid (rank 48px, hypothesis flexible, status 224px, balance 196px, fit 108px, change 104px), and its rows are at least 78px tall. Panel interiors use 22px horizontal and 18px vertical padding, and table cells use 12px. The rhythm is 4, 8, 12, 16, 20, 22, 24, 32.

Responsive behaviour: at 1100px the board drops the change column into a five-column grid, and the brief rail stacks. At 900px every split becomes one column, step subtitles and the case line hide, and the board becomes a two-column card row with rank on the left and name, status, balance, and change stacked. Fit and the header row hide, the segmented control becomes a three-up grid, and long labels swap to short ones ("Create brief").

## Elevation & Depth

Depth comes from hairlines and tone, not shadows. Panels are flat white on warm paper with 1px rules, and sub-areas step down to Bone. The few shadows in the build are functional state marks, not ambient lift.

### Shadow Vocabulary
- **Segmented thumb** (`box-shadow: 0 1px 2px rgba(20,23,28,.12), 0 0 0 1px rgba(20,23,28,.04)`): only on the pressed segment of a segmented control.
- **Selection bar** (`box-shadow: inset 3px 0 0 #1d3a8f`): the left edge of the selected board row.
- **Change pulse** (`box-shadow: 0 0 0 6px rgba(255,216,77,.55)` to 0): the change chip's 0.9s entrance only.

### Named Rules
**The Hairline Rule.** Panels, rows, table cells, and stub cells are separated by 1px rules (rule or rule-strong). Panels never get ambient or stacked drop shadows.

## Shapes

Corners are gently rounded and tighten as elements get smaller: panels 10px, segmented well 9px with 7px thumbs, buttons 8px, notes and bars 6px, tags, IDs, and change chips 4px. Tier pills and filter tabs are fully round (999px), and pills carry a 6px status dot. Segment tags use an 8px square swatch with a 2px radius, which keeps population visually distinct from round status dots. Balance bars are 10px tall segmented strips with 2px gaps.

The boarding-pass stub is the recurring silhouette. It is a three-cell definition strip divided by hairlines, followed by a 1.5px dashed perforation with half-circle notches cut in the ground colour at each edge.

## Components

### Buttons
Calm and solid, with one obvious next step.
- **Shape:** gently rounded (8px).
- **Primary:** ink-blue fill, white text, 600 weight at 14px, padding 9px 16px, with a trailing 16px stroke icon. It deepens to Night Ink-Blue on hover.
- **Hover / Focus:** 0.15s background and border shift, a 1px press on active, and a 2px ink-blue focus outline offset by 2px. Disabled buttons drop to 45% opacity.
- **Secondary / Ghost:** secondary is a white button with a rule-strong stroke that turns Bone on hover. Ghost is transparent graphite text that turns Track Stone on hover. The small size is 6px 12px at 13px.

### Chips
- **Tier pill:** soft tier fill, strong tier text, and a 6px dot in the text colour. The label is sentence case, except on the board where it is uppercase at wdth 80.
- **Change chip:** Departure Yellow with umber text, 4px radius, an up or down arrow, and the label "Was Leading". It scales in from 0.85 with a fading yellow ring, and reduced-motion users see it without animation.
- **ID tag:** Tag Stone ground, 700 weight at 12px, wdth 75, tabular.
- **Filter tab:** a white round pill with a hairline. When active it fills with ink and shows tabular counts.

### Cards / Containers
- **Corner Style:** 10px.
- **Background:** Panel White on Warm Paper. Footers and sub-heads use Bone.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px Hairline.
- **Internal Padding:** a 18px 22px 14px head with a hairline under it, a 18px 22px 22px body, and 16px on phones.

### Inputs / Fields
- **Style:** custom 16px radios (round, 1.5px rule-strong ring) and 18px checkboxes (5px radius) over native inputs.
- **Focus:** a 2px ink-blue outline offset by 2px. Checked radios get an ink-blue ring and an 8px dot, and checked checkboxes fill with ink-blue and show a white check. Disabled checkboxes show at 40% opacity.

### Navigation
- **Style:** a step strip of numbered 22px circles with labels and 12.5px subtitles. The current step has an ink circle and a 2px ink underline, completed steps have a Ledger Green circle with a check, and future steps are disabled at 50%. A breadcrumb "path line" at the right echoes choices in bold ink. On phones the subtitles and path line hide, and the strip scrolls horizontally.

### Hypothesis Board
This is the signature component. A segmented control (Small, Larger, Both) sits beside the board title, and the columns follow: rank, hypothesis with radio and ID, status pill, evidence balance (for, mixed, and against bars with a tabular legend), ticket fit (figure plus a 4px graphite bar), and change. The rows are radio buttons, and the selected row takes the Ink-Blue Wash and a 3px inset bar. When the segment changes, the rows FLIP to their new rank over 0.5s on `cubic-bezier(.16,1,.3,1)`. Any row whose tier changed holds a change chip until the visitor selects that row or switches segment again. Reduced motion turns off both movements.

### Boarding-Pass Stub
The stub sits in the brief rail under the next research decision. It has three cells (Segment, Hypothesis, Interviews), with condensed uppercase field labels and 19px wdth 75 values. A name line follows, then the dashed perforation with notches, and the copy action sits below the tear.

## Do's and Don'ts

### Do:
- **Do** set every number in tabular figures, and set board figures, ranks, and IDs at wdth 75–85.
- **Do** separate surfaces with 1px hairlines (#e4e2db) on white panels over Warm Paper (#f5f4f0).
- **Do** pair every tier colour with its soft fill and a dot, and keep the tier name in text so that colour is never the only signal.
- **Do** use ink-blue (#1d3a8f) for selection, focus, and the single primary action per view.
- **Do** keep an animated element still under prefers-reduced-motion.
- **Do** keep condensed uppercase labels for data headers (board columns, table heads, stub fields, and brief section labels), where they name the column beneath them.

### Don't:
- **Don't** use signal yellow (#ffd84d) for anything except the "changed" chip.
- **Don't** introduce a second typeface; reach for Archivo's width axis instead.
- **Don't** put ambient or stacked drop shadows on panels or cards.
- **Don't** use tier colours or segment colours as decoration, or swap the two families.
- **Don't** lay hypotheses or insights out as a grid of same-size cards with tag chips; rank them in rows.
- **Don't** put uppercase labels above headings as decorative kickers; uppercase is reserved for data headers.
