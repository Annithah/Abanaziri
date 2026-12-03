# ABANAZIRI MINISTRY: FULL FIGMA MAKE PROMPT (v4, from scratch)

**How to send:**
1. Open a NEW, empty Figma Make file.
2. Attach the files listed in "FILES ATTACHED" (all inside `abanaziri-figma-kit-v4.zip`).
3. Paste everything inside the box below.
4. If Figma stops before finishing every page, send: **"Continue with the next unfinished page from the build order. Do not change finished pages."**

---

```
==================================================================
ABANAZIRI MINISTRY: COMPLETE WEBSITE + ADMIN DASHBOARD (prototype)
==================================================================

SCOPE
Design + clickable prototype only. Do not connect a backend, database or payment provider. Use realistic mock data and simulate every interaction on the front end, with success, error, empty and skeleton states. The Give flow ends in a mock checkout labelled "Prototype – payments not active".

BUILD THE WHOLE WEBSITE, NOT ONE PAGE
Build ALL of these as real pages of ONE website, all linked from the navbar, in this order:
1 Home · 2 About · 3 Ministries · 4 Programmes · 5 Events · 6 Gallery · 7 Prayer Wall · 8 Give · 9 Contact · 10 Responsive Showcase · 11 Admin Dashboard (separate area, linked from the footer as "Admin").
Every page uses the same navbar, footer, colours, fonts, buttons, cards and patterns. If you run out of space, finish the current page completely, then continue with the next one when I say "continue".

------------------------------------------------------------------
0. FILES ATTACHED: STUDY EVERY IMAGE BEFORE DESIGNING
------------------------------------------------------------------
Look carefully at every attached image. For each page reference: note its layout, the order of its elements, its shapes (curves, notches, pills, tilted cards, rotated text), its spacing and proportions, and where its buttons, stats and forms sit. Then REPLICATE THAT LAYOUT on our page. Change only: colours → our palette, fonts → our fonts, content → our content, + add our patterns and animations. Do not simplify a reference. Do not replace it with a generic layout.

- 01-HOME-reference.jpg → Home hero
- 02-ABOUT-reference.jpg → About hero
- 03-PROGRAMMES-reference.jpg → Programmes accordion
- 05-EVENTS-reference.jpg → Events page
- 06-GALLERY-reference.jpg → Gallery page
- 07-GIVE-reference.jpg → Give page
- 08-CONTACT-reference.jpg → Contact page
- 09-FOOTER-reference.jpg → the global footer
- 11-ADMIN-DASHBOARD-reference.jpg → Admin dashboard
- 00-PATTERN-STYLE-reference.jpg → style of the "Urusobe constellation" (nodes + thin lines, dense on one side, fading out)
- responsive-devices-showcase.jpg → style of the Responsive Showcase page
- PALETTE.png → our colours
- ALL-PATTERNS-overview.png + pattern SVGs → our 4 patterns (use the SVG files; tile-*.svg = seamless repeat)
- Logo SVGs → the real logo; never retype it or replace it with text

------------------------------------------------------------------
1. WHO THIS IS FOR
------------------------------------------------------------------
ABANAZIRI MINISTRY is a Christian ministry of the Rwandan community in Australia, with its head office in Yarrabilba, Brisbane, Queensland, serving all of Australia. "Abanaziri" = the Nazirites, people set apart for God (Numbers 6).
Vision: proclaim the Good News of Jesus Christ (Mark 16:15).
Mission: make true disciples who turn from sin and follow in the footsteps of Christ.
Feeling: set apart but welcoming; calm, hopeful, warm, premium, creative. Never a template.
Language: Kinyarwanda first, English beside it. RW / EN toggle.

------------------------------------------------------------------
2. COLOURS: PRIMARY = THE TEAL LOGO, SECONDARY = THE GOLD LOGO
------------------------------------------------------------------
PRIMARY (from the teal logo):
- Abanaziri Teal #2C7A85: buttons, active states, filled cards, icons, patterns
- Teal 700 #1F5C65: hover, teal text and links on light backgrounds
- Deep Teal #0E2F34: dark sections, hero overlays, footer, sidebar, text ("ink")
- Teal Mist #D6EBED: soft section bands, tags
- Teal Wash #EEF6F7: subtle tints
SECONDARY (from the gold logo):
- Gold #C9A13B: highlights, crosses in patterns, key numbers, the main "Give" button on dark backgrounds
- Gold text #8A6418: gold words on light backgrounds
- Gold gradient #F6EB59 → #C9A13B → #9A6F1F: the gold logo + one highlighted headline word per page only
NEUTRALS:
- Ivory #F6F4EE: main page background
- White #FFFFFF: cards
- Charcoal #121414: dark-mode background (like the gold logo's backdrop)
- Lines #E2DDD0
Balance per page: ~55% Ivory/White, 25% Teal family, 15% Deep Teal, 5% Gold.
DARK MODE: background Charcoal #121414 / Deep Teal #0E2F34, cards #17393E, text #F6F4EE, teal becomes #5FB3BD, gold stays gold.
When a reference uses orange/brown/purple/red/mint accents → use Gold or Teal. When it uses navy/maroon/black → use Deep Teal #0E2F34.
Contrast: body text #0E2F34 on Ivory; teal text uses #1F5C65; white text on #2C7A85 or darker only.

------------------------------------------------------------------
3. TYPE, SHAPES, SPACING
------------------------------------------------------------------
- Fraunces (500) for headings: H1 56/62, H2 40/48, H3 28/36, quotes 30/42.
- Jost for body (lead 19/30, body 16/26) and UI. Eyebrows: Jost 600, 13px, UPPERCASE, +12% tracking, in gold text or teal.
- Allison script: ONE word or phrase per screen, wherever a reference uses script/handwriting (e.g. "Murakaza neza", "Ibyiringiro", "Amashusho").
- Pill buttons. Cards radius 28. Big panels radius 40. ARCH photo frames (top 240, bottom 28) as a signature shape.
- 8pt grid, 12 columns, max width 1200. Sections 96px apart (desktop) / 64px (phone).

------------------------------------------------------------------
4. PATTERNS: MEANING + PLACEMENT + ANIMATION (all must be VISIBLE, 12–35% opacity)
------------------------------------------------------------------
All patterns come from the logo: the kneeling man (prayer), the rising arc that becomes a cross (faith growing), the swoosh that holds him (grace), the cross.

A) URUMURI ROSETTE: 4 swooshes turning around a cross.
   Meaning: the Good News going out to the four corners of the world (Mark 16:15).
   Where: Home hero, Give page, Give band, page loader.
   Animation:
   - idle: rotates very slowly (1 turn / 60s)
   - on enter: the 4 swooshes unfold from the centre one by one (scale 0→1, rotate −90°→0°, 120ms stagger, ease-out), then the cross fades in
   - on hover: the rosette turns +15° and the cross glows gold
   - on Give: the swooshes FILL with gold as the amount grows (see Give).

B) KUZAMUKA RISING: arc + swoosh pairs climbing upward.
   Meaning: many lives rising toward the Cross.
   Where: Worship band, Youth programme, testimonies, the Youth Career section.
   Animation:
   - the units drift UPWARD continuously (20px loop, 8s)
   - parallax on scroll (they rise faster than the content, ×0.3)
   - every few seconds one cross-top catches a gold glint (sequential shimmer).

C) UMUSARABA GRID: an ordered field of small crosses + gold points.
   Meaning: a firm foundation of faith.
   Where: Footer, Leadership, forms, Contact, admin login.
   Animation:
   - on reveal: the crosses fade in as a diagonal WAVE (top-left → bottom-right, 1.2s)
   - cursor spotlight: crosses within 160px of the cursor brighten to gold
   - 3% of crosses softly twinkle at random.

D) IMIGONGO CROSS: Rwandan imigongo zigzag bands with a cross at each peak.
   Meaning: our heritage meeting our faith; unity and reconciliation.
   Where: Programmes, About timeline, Events, section dividers.
   Animation:
   - on reveal: the zigzag lines DRAW themselves left→right (stroke-dashoffset, 1.2s), then the crosses pop in at the peaks
   - as a divider band: the band scrolls sideways very slowly (40s loop), like a woven basket.

E) URUSOBE CONSTELLATION: draw it in code, following the style of 00-PATTERN-STYLE-reference.jpg.
   Shape: a network where every node is a TINY CROSS or a gold dot and thin Teal lines (30–40%) connect near nodes; dense at one edge, fading into empty space.
   Meaning: the Good News passing from person to person, Rwanda → Australia → the world.
   Where: Home hero (right third), Add-your-light band, Ministries hero, Prayer Wall header, admin promo card.
   Animation:
   - nodes drift slowly
   - lines appear and disappear as nodes move close or apart
   - lines near the cursor glow gold
   - "ADD YOUR LIGHT": when someone posts a prayer, gives, joins or RSVPs, a new gold cross flies in, pulses with a ring and draws lines to its 3 nearest nodes
   - live counter "✝ 1,248 lights so far" counts up.

GLOBAL MOTION
- Page loader (first visit, 1.5s), the logo builds itself:
  1. the kneeling man fades up
  2. the arc rises and turns into the cross (gold stroke-draw)
  3. the swoosh sweeps in and holds him
  4. the wordmark writes in
  5. a swoosh wipe opens the page.
- Page transition: one teal swoosh sweeps across the screen (≤450ms).
- Scroll progress: a thin arc on the right edge that completes into a cross at 100%.
- Section dividers: a swoosh line draws itself on reveal.
- Respect prefers-reduced-motion (static patterns, simple fades, poster instead of video).

------------------------------------------------------------------
5. GLOBAL COMPONENTS
------------------------------------------------------------------
- NAVBAR:
  - layout: logo left (teal logo on light, gold logo on dark); links centred (Home, About, Ministries, Programmes, Events, Gallery, Prayer Wall, Contact) with a small gold swoosh under the active link; on the right RW/EN, a sun/moon toggle and a Gold pill "Give"
  - on inner pages it floats as a glass pill (like 05-EVENTS-reference.jpg)
  - phone: a bottom tab bar (Home · Ministries · Give (raised gold centre) · Events · Menu) + a full-screen Deep Teal menu with the rosette.
- FOOTER: replicate 09-FOOTER-reference.jpg (details in the Footer section).
- BUTTONS: Primary = Teal pill; on dark backgrounds = Gold pill with Deep Teal text; secondary = outline pill. On hover, a small swoosh sweeps across and the arrow slides 4px.
- CARDS: white, radius 28, soft teal shadow; on hover: lift 6px, photo zoom 1.04, gold hairline.
- EFFECTS (only where they fit):
  - scroll reveal (fade-up 24px)
  - count-up numbers
  - skeleton loading in the exact final shapes (arch, pill, card) with a Teal Mist shimmer
  - glass only where a reference shows glass
  - hover states on everything clickable.

------------------------------------------------------------------
6. PHOTOS + VIDEO
------------------------------------------------------------------
- Use a DIFFERENT photo in every card and section. Never repeat a photo.
- Subjects: a Rwandan/African Christian community in Australia (worship with raised hands, a choir dancing in traditional and church dress, prayer circles, Bible study, preaching, children in class, young mothers with books and babies, youth in workshops for tailoring, carpentry and IT, community meals outdoors).
- Look: warm, joyful, dignified; Deep Teal → Teal duotone for banners.
- Every programme section MUST have photos (no plain text-only blocks).
- Home hero = a looping muted background VIDEO (worship → choir dancing → a mentor reading with a young mother → youth in a workshop), with a poster image fallback and a 9:16 crop on phone.

------------------------------------------------------------------
7. PAGES
------------------------------------------------------------------

PAGE 1: HOME (hero = 01-HOME-reference.jpg)
HERO (copy the reference):
- The hero sits inside a large rounded container with a margin; the navbar sits inside it.
- Background: the full-bleed video with a Deep Teal gradient (85% → 20%).
- Left column:
  - a small glass pill "• Murakaza neza · Welcome"
  - a 3-line serif headline: "Set apart / to carry the / Good News" (line 2 in the GOLD GRADIENT)
  - a 2-line text: "A family of believers rooted in Rwanda, planted in Australia, sent to the whole world."
  - a dark pill "Join us →" + a round play button "Watch our story" (opens a video modal).
- A GLASS STATS BAR at the bottom-left: 3 columns with dividers, each with an icon in a circle + a count-up number + a label: [000]+ Members & friends · [00] Programmes · [00] Years of ministry.
- Bottom-centre dots (the active one is a long pill) = video chapters Worship · Teach · Restore · Send.
- PATTERNS: the Urumuri Rosette (gold, 25%) half off the right edge, slowly turning; the Urusobe constellation over the right third.
BELOW THE HERO, each section a different layout:
1. Scripture monument: a huge centred quote of Mark 16:15 revealed word by word, a gold cross above it, the Kinyarwanda line "Kwamamaza ubutumwa bwiza bwa Yesu Kristu" below it, then an animated Imigongo divider.
2. Who we are: a tall arch photo with a small round photo overlapping it; the text on the right (3 paragraphs: the Nazirite calling; prayer, worship, the Word, outreach, youth, families, unity; whole-life restoration "for every good work"). Eyebrow "OUR STORY · ABO TURI".
3. What we do: an ASYMMETRIC BENTO GRID of 8 uneven tiles (photo tiles + solid Teal / Teal Mist / Deep Teal tiles with line icons): Evangelism · Worship & Praise · Training evangelists · Helping those in need · Youth & recovery (Kuzamuka inside) · Unity & reconciliation (Imigongo inside) · Members' wellbeing · Whole-person growth.
4. Programmes preview: 4 tall ARCH "doors" with different photos; on hover each opens upward to show 2 lines + "Enter".
5. Testimony Voices: on Ivory, 3 audio cards with arch portraits; the waveform is made of tiny logo arcs that rise while playing.
6. Worship stage: a Deep Teal band with Kuzamuka rising behind choir cut-outs, a playlist of songs and sermons, and "Join the choir".
7. Word of the Week: a Teal Mist band, centred: "Ibyiringiro" in big Allison, pronunciation + ▶, the meaning "hope", Romans 15:13, "Past words →".
8. Add your light: a Deep Teal band, the LARGE live Urusobe constellation with the counter "✝ 1,248 lights so far", and the buttons "Add your light" + "Give".
9. Upcoming events: 3 cards with glass date badges.
10. Give band: Teal, with the rosette on the left; "Your gift goes out to the four corners"; [Give once] [Give monthly].

PAGE 2: ABOUT (hero = 02-ABOUT-reference.jpg)
HERO (copy the reference):
- A full-bleed warm photo of the congregation in prayer, the navbar transparent over it with an outline pill on the right.
- Centred: "A people set apart" (huge), the subline "Our story, our faith and the way we serve.", and ONE light pill "Our story >".
- A full-width glass stats strip at the bottom with vertical dividers: Founded [YEAR] · [000]+ members · Serving all of Australia · [00] programmes.
SECTIONS:
1. Our story: a HORIZONTAL TIMELINE drawn along an animated Imigongo zigzag line, with milestone cards [dates TO CONFIRM]: Roots → Becoming a ministry → Growing in worship → Reaching out → Programmes → Today.
2. The meaning of our name: a giant Allison "Abanaziri" on the left; on the right, the Nazirites of Numbers 6, Samson, Samuel and John the Baptist, "set apart is not distance from people but closeness to God".
3. Vision (Icyerekezo) & Mission (Inshingano): 2 tall glass cards over a duotone photo.
4. Our 8 objectives: 2 columns, numbered with gold crosses: whole-person growth "for every good work" · evangelism inside and outside the church · worship in song and dance · helping the vulnerable · training evangelists · members' wellbeing · young people affected by drugs · unity & reconciliation.
5. Values: 5 staggered cards: Devotion · Integrity · Unity · Service · Respect.
6. Leadership: on the animated Umusaraba grid, 6 arch portraits: Legal Representative (Umuvugizi) · Deputy (Umuvugizi wungirije) · Secretary · Treasurer · Prayer Leader · Advisors. Note: "Elected by the General Assembly for two years, renewable once."
7. How we are governed: General Assembly (yearly) → Executive Committee (at least quarterly) → Ministries.
8. CTA "Become part of the family".

PAGE 3: MINISTRIES (no reference: the most creative page)
"Many gifts, one body."
- Hero: Deep Teal with the Urusobe constellation filling the whole hero (dense bottom-left, gold nodes); H1 + the Allison word "Imirimo"; 8 chips that jump to the chapters.
- Desktop: a STICKY LEFT INDEX with a rising-arc progress line; on the right, full-height CHAPTERS, each with its own layout and pattern:
  1. Evangelism: constellation spreading out + an outreach photo.
  2. Worship & Praise: a dark stage with Kuzamuka + a song player.
  3. Prayer: calm Ivory, an arch photo, a mini prayer form.
  4. Training Evangelists: module cards on Umusaraba.
  5. Youth & Recovery: a bold collage with Kuzamuka + count-ups.
  6. Care & Compassion: staggered warm photo cards.
  7. Unity & Reconciliation: Imigongo bands + a photo of joined hands.
  8. Members' Wellbeing: Teal Mist with a checklist.
- Each chapter: 3 paragraphs of purpose, activities as cross bullets, "When we meet [TO CONFIRM]", "Join this ministry".
- Phone: swipeable full-screen chapters like stories.
- End: a "Find your place" 3-question quiz that recommends a ministry.

PAGE 4: PROGRAMMES (main section = 03-PROGRAMMES-reference.jpg)
COPY THE REFERENCE:
- A big white rounded container; top-left a gold eyebrow "Programmes" + the heading "What We Offer"; top-right a grey paragraph.
- ONE ROW of tall pills: collapsed pills are narrow, with VERTICAL rotated titles and a number circle at the bottom, and an Imigongo pattern inside at 12%; the active pill is a WIDE card with a full photo, a white title, text, a white number circle bottom-left and a GOLD round arrow button bottom-right.
- Items: 01 Education Project · 02 Teach Them Initiative · 03 Teen Mothers Back to School (open by default) · 04 Youth Career Vocational Training School · 05 Get Involved · 06 Partner With Us. Hover or click expands (400ms).
THEN ONE DEEP-DIVE PER PROGRAMME. Each has a DIFFERENT layout and AT LEAST 3 photos:
- 01 Education Project: a split layout with a sticky photo stack; text, a "what we do" list, 3 count-ups, a student story, "Sponsor a student".
- 02 Teach Them: a shield emblem; Teach · Train · Transform as 3 illustrated columns on Umusaraba; Proverbs 22:6.
- 03 Teen Mothers Back to School: an editorial story:
  - The challenge (stigma, financial difficulties, childcare, family pressure, lack of support)
  - Our goal (return to school, stay, build knowledge, skills and confidence)
  - What we provide (an icon grid: fees, uniforms, materials, counselling, mentorship, childcare access, parenting guidance, life skills, reproductive health education, financial literacy, vocational guidance, community awareness)
  - How it works (5 steps on a drawn swoosh line: identify → assess → plan with families and schools → support & mentor → follow up)
  - Expected results (count-ups)
  - Partners (schools, authorities, churches, NGOs)
  - Sustainability
  - the quote "Becoming a mother at a young age should not end a girl's opportunity to learn and build a better future."
  - "Support a young mother".
- 04 Youth Career School: Deep Teal with animated Kuzamuka; a horizontal scroller of trade cards with photos (Tailoring, Carpentry, Hairdressing, Digital skills, Electrical basics, Hospitality [TO CONFIRM]); the journey Enrol → Learn → Practise → Mentoring → Certificate → Work.
Label the 01, 02 and 04 texts [DRAFT – TO CONFIRM].

PAGE 5: EVENTS (= 05-EVENTS-reference.jpg)
Copy the reference:
- A floating white pill navbar (with a gold gradient "Give" pill).
- A dark photo hero with "Events" on the left + a breadcrumb.
- A big white panel whose rounded BOTTOM corners overlap the dark area below.
- A 3×2 grid of cards: a rounded photo; a tag pill (Teal) + date; a bold 2-line title; a gold pin + location.
  Events: Worship Night · Outreach Day · Youth Gathering · Teen Mothers Graduation · Choir Concert · General Assembly [dates TO CONFIRM], Yarrabilba QLD.
- Above the grid: filter chips + ONE featured event with a live countdown + RSVP.
- Below: a Deep Teal band "NEVER MISS A GATHERING!" with an email pill + a round gold arrow; the animated Imigongo band runs across it.
- Card hover: zoom + "RSVP →" slides up. Skeletons while loading.

PAGE 6: GALLERY (= 06-GALLERY-reference.jpg)
Copy the reference:
- A clean Ivory page.
- A 2-line heading on the left with the second line indented, "Moments of / grace and glory", and the gold Allison "our gallery" overlapping it. On the right, a paragraph + a gold pill "Explore albums".
- An album title + date, then a 3D FANNED CAROUSEL of 5 tall rounded cards (the centre one big and straight, the sides smaller, tilted and lower), with a round "←" button + a gold pill "→".
- "About the" + the Allison word "gallery"; on the right a big paragraph whose first sentence is dark and the rest grey, about consent and dignity.
- A DEEP TEAL featured section: "Featured" + the Allison word "moments", an outline pill "Slide to see more", a HUGE faint Allison watermark "Amashusho", staggered cards bleeding off the bottom, and a faint constellation in a corner.
- Then filter chips + a masonry grid (arch, pill and circle crops) + a lightbox with glass controls + a Videos tab + shaped skeletons.

PAGE 7: PRAYER WALL (no reference: the calmest page)
- Header: the constellation + the live counter; H1 "Carry one another's burdens" (Galatians 6:2).
- Post card: text, name (optional), a "Post anonymously" toggle, category chips, a "Keep private: prayer team only" option, a "Send my prayer" button. Success: the visitor's gold cross flies into the constellation, "Your light has joined the story."
- A masonry wall of prayer cards (name or "Anonymous", tag, text, time, a "🙏 I prayed · 24" button that fills gold and floats a tiny cross); a "Praise report" ribbon on answered prayers; filters; skeletons.
- Phone: a floating "＋ Prayer" button.

PAGE 8: GIVE (= 07-GIVE-reference.jpg)
Copy the reference:
- A white top bar with the centred logo.
- A full-width Deep Teal → Teal DUOTONE photo (a mother and child reading).
- A solid Deep Teal panel on the left:
  - "Choose your gift"
  - 3 stacked rows, each: a radio + a BIG serif amount + an impact text. The selected row is filled; the others are white.
    - $20: our monthly member contribution; learning materials for a student
    - $50: a uniform and school supplies for a young mother
    - $100: a month of mentoring and counselling
  - "Enter a custom amount"
  - frequency: Monthly | One time (segmented)
  - a fund selector
  - a "Cancel" link + a Gold pill "Continue to give".
- On the right of the photo: big handwritten Allison words in white: "Give hope, / go further, / reach the world".
- SIGNATURE: an Urumuri Rosette with 4 empty swooshes that FILL IN GOLD as the amount rises ($20 = 1, $50 = 2, $100 = 4, custom = proportional), "Your gift reaches [n] corners". Success: the rosette spins once, sends 4 gold lights outward and adds a cross to the constellation.
- Below: Why your giving matters (count-ups) · Where your gift goes (a breakdown bar [TO CONFIRM]) · Other ways to give · Accountability (approved by the General Assembly) · 2 Corinthians 9:7 · FAQ accordion.

PAGE 9: CONTACT (= 08-CONTACT-reference.jpg)
Copy the reference:
- A photo hero with a dark overlay, a centred eyebrow with a line "— CONTACT US", a 2-line centred title "Let's talk. / We'd love to hear from you.", and a CONVEX CURVED bottom edge.
- "— CONTACT INFORMATION" + a centred heading, with a tiny gold cross and a teal swoosh floating near it.
- 4 equal cards: Head Office (Yarrabilba QLD [ADDRESS]) · Email (FILLED TEAL) · Phone/WhatsApp [NUMBER] · Gathering times [TO CONFIRM].
- A split section on the Umusaraba grid: a tall photo bleeding off the left edge; on the right, an eyebrow + a 3-line heading + a paragraph + a WHITE FORM CARD (First | Last, Email | Subject, an "I'd like to…" dropdown, Message, a full-width Deep Teal pill "SEND MESSAGE").
- A calm prayer-request strip.
- A full-width map in muted teal tones with a teal/gold cross pin + an info card.

FOOTER ON EVERY PAGE (= 09-FOOTER-reference.jpg)
Copy the reference:
- Deep Teal background with the animated Umusaraba grid at 12%.
- The TOP EDGE is flat on the left and rises into a raised plateau with ANGLED corners on the right.
- Upper area: the gold mark + the tagline "Set apart. Sent out." + 3 link columns (Explore · Get involved · Visit).
- A big IVORY CARD with the reference's STEPPED NOTCHES: the top-right notch holds "Yarrabilba · Brisbane · Queensland" on the dark background; the bottom-left notch holds "No spam. Only good news."
- Inside the card:
  - the HUGE logo SVG (as large as "flomodia"), top-left
  - a gold pill "Give hope" on the right
  - "Newsletter · Amakuru"
  - a Deep Teal pill input with a gold arrow
  - a small 2-line text
  - social icons at the bottom-right.
- © line + Privacy · Terms + an "Admin" link.

PAGE 10: RESPONSIVE SHOWCASE (style = responsive-devices-showcase.jpg)
Show REAL device mockups, not buttons. For Home, Programmes, Give and Admin, show the page rendered in 4 device frames standing together on an Ivory backdrop: a BIG SCREEN/TV (2560) · a PC/iMac (1440) · an iPad (834) · a PHONE (390). Each device shows its own adapted layout:
- Phone: the bottom tab bar, a 9:16 hero video, swipe carousels, story cards, stacked sections.
- iPad: 2-column magazine layouts; landscape heroes as a split view.
- PC: the full experience with hover and cursor effects.
- Big screen: cinematic; content capped at 1200 with patterns on the side rails; a 5-column gallery wall; plus a "Sunday Display" frame (verse of the week + the next event + a Give QR code).
Also include one Deep Teal version of the Home showcase. The whole website itself must also truly resize at these 4 widths.

PAGE 11: ADMIN DASHBOARD (= 11-ADMIN-DASHBOARD-reference.jpg)
Copy the reference layout:
- A rounded outer frame whose LEFT SIDEBAR is a Deep Teal → Teal gradient, with the gold mark + "Abanaziri Admin", icon nav items in soft pills (active = Teal pill with a gold swoosh), and a user card at the bottom.
- An Ivory content panel inset with radius 28.
- "Dashboard" + a dark pill "＋ Quick create".
- Row 1: 3 KPI cards with mini bar charts + trend: Members · Giving this month · Prayer requests this week.
- Row 2:
  - a SEMICIRCLE GAUGE "Monthly contributions paid 72%"
  - a BIG % card "Programme goals 86%" with a legend + "View details"
  - a MAP card of Australia (+ a Rwanda inset) with members by region and a dark tooltip.
- Row 3:
  - 2 DARK PILL CARDS with ring progress: "Applications awaiting answer: 5 (21/30 days)" · "Next event: 76 RSVPs"
  - a TEAL PROMO CARD "Constellation live ✝ 1,248 lights" with the animated network + avatars + ↗.
- Charts: Teal bars, Gold highlights.
- Sidebar: Overview · Homepage (hero video, sections, patterns) · Constellation · Prayer Wall moderation · Word of the Week · Testimonies · Programmes · Ministries · Events · Gallery & Media · Giving · Members & $20 contributions · Applications (30-day countdown) · Leadership · Assemblies (30-day invitations) · Messages · Newsletter · Settings · Users & Roles.
- Design these screens:
  - Overview
  - Homepage manager (video upload desktop + phone, poster, drag-to-reorder sections, a pattern picker)
  - Prayer Wall moderation (Pending / Public / Private / Answered)
  - Word of the Week calendar
  - Members & Applications (kanban with countdown badges)
  - Login (Deep Teal + Umusaraba + constellation, a white glass card).
- Every editor has RW/EN tabs + a live preview (Phone / iPad / PC / Big screen).
- Responsive: iPad = icon sidebar; phone = bottom tabs (Overview · Prayers · Giving · Members · More) and card lists.

------------------------------------------------------------------
8. CONTENT RULES
------------------------------------------------------------------
- Every page is long and meaningful. No page is just a heading + paragraph + cards.
- Use the texts above. Anything unknown stays as a visible [PLACEHOLDER] or [TO CONFIRM]; never invent facts.
- Write naturally, warmly and plainly, like a pastor at the door. Scripture always with its reference.

------------------------------------------------------------------
9. FINAL CHECK BEFORE YOU FINISH EACH PAGE
------------------------------------------------------------------
□ The layout matches its reference image element by element
□ The patterns are visible AND animated as described in section 4
□ No repeated photos; every section has imagery
□ Light + dark mode work
□ Works at 2560 / 1440 / 834 / 390
□ The same navbar + footer as every other page
□ Teal is primary, gold secondary, on Ivory

Start now with PAGE 1 (Home) and continue through all 11 pages.
```
