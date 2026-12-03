# FIGMA PROMPT: Abanaziri Ministry website (full redesign)

> **SCOPE: DESIGN + CLICKABLE PROTOTYPE ONLY.**
> - Do not connect a backend or database. Do not set up a payment provider or real card fields.
> - Use realistic mock data and simulate every interaction (prayers, lights, RSVPs, forms, admin actions, donations) on the front end, including success/error/empty/skeleton states.
> - The Give flow ends in a mock checkout labelled "Prototype – payments not active".
> - The backend, authentication and payments come later in development.
>
> Paste everything below into Figma Make / First Draft. If the tool limits length, paste **Part A (global system)** first, then each page one by one, then the "Where each feature lives" table and **Part C (Admin dashboard)**, always keeping Part A in the conversation.
> Before you paste, upload these to Figma: the 6 logo SVGs and the 12 pattern SVGs from the Abanaziri design system, plus your photos.
> Anything written in [SQUARE BRACKETS] is placeholder text. The ministry must confirm it before launch. Do not invent facts in its place.

---

## PART A: GLOBAL SYSTEM (applies to every page)

### A1. Who we are designing for

Design ONE complete, connected, responsive website (not a set of separate pages) for **ABANAZIRI MINISTRY**. It is a Christian ministry whose members come mostly from the Rwandan community. Its head office is in Yarrabilba, Brisbane, Queensland, Australia, and it serves anywhere in Australia. "Abanaziri" means *the Nazirites*: people set apart for God.

- Vision: proclaim the Good News of Jesus Christ (Mark 16:15).
- Mission: make true disciples who turn away from sin and follow in the footsteps of Christ.
- Feeling: set apart but welcoming; calm, warm, hopeful, premium, deeply creative. It must never look like a template or a corporation.
- Language: bilingual, with Kinyarwanda first and English beside it. Add an RW / EN toggle in the navigation.

### A2. Brand tokens (use exactly)

**Colours**

| Name | Light theme | Dark theme | Use |
|---|---|---|---|
| Surface | Linen #F7F3EA | Night #0B2B26 | Page background |
| Raised | #FFFFFF | #163832 | Cards and panels |
| Mist | Mint #DAF1DE | #051F20 | Alternate section bands |
| Ink | #0B2B26 | #F7F3EA | Headings and body text |
| Muted | #4E6661 | #A9C3BA | Secondary text |
| Teal (primary) | #2C7A85 | #5FB3BD | Buttons and fills |
| Teal text | #236670 | #5FB3BD | Links |
| Gold | #C9A13B | #C9A13B | Accents only |
| Gold text | #8A6418 | #E0BE5C | Gold-coloured text |
| Forest | #235347 | #8EB69B | Supporting green |
| Sage | #8EB69B | #235347 | Supporting green |
| Lines | #E3DCCB | #235347 | Hairlines and borders |

- **Gold gradient:** #F6EB59 → #C9A13B → #9A6F1F. Use it only on the logo and for special moments.
- **Colour balance per page:** about 60 Linen, 20 Night, 12 Teal, 5 Mint/Sage, 3 Gold.

**Type**

- Headings: **Fraunces 500** (H1 56/62, H2 40/48, H3 28/36, quotes 30/42).
- Body: **Jost** (lead 19/30, body 16/26, small 14/22).
- Eyebrows: Jost 600, 13px, UPPERCASE, 12% tracking, in gold or teal.
- Script accent: **Allison**, 56–80px, **one word or short phrase per screen**, overlapping a serif heading the way the Artfy reference overlaps "gallery collection" onto its heading. Examples: *Murakaza neza*, *Urukundo*, *Ibyiringiro*, *Amashusho*.

**Shapes**

- Buttons are pills (999). Cards have radius 28. Big panels have radius 48.
- **Arch-topped photo frames** (top corners 240, bottom 28) are the second brand signature.

**Spacing**

- 8pt grid, 12-column layout, 1200 max content width.
- Sections are 96px apart on desktop and 64px on mobile.

### A3. Patterns: each one carries a meaning

Every pattern is built only from logo shapes:

- the **kneeling man** (humility, prayer)
- the **rising arc that becomes a cross** (faith growing upward)
- the **crescent swoosh** that holds him (grace that carries)
- the **cross**

| Pattern | Meaning | Where to use |
|---|---|---|
| **Urumuri Rosette** (four swooshes turning around a cross) | The Good News going out to the four corners of the world (Mark 16:15) | Home hero corner, Vision moment, Give page, page loader |
| **Kuzamuka Rising** (arc + swoosh pairs climbing) | Many lives rising toward the Cross | Worship & Praise, Youth programme, testimonies, scroll-progress bar |
| **Umusaraba Grid** (ordered small crosses + gold points) | Steady faith, a firm foundation, order | Leadership, membership steps, forms, footer |
| **Imigongo Cross** (Rwandan imigongo zigzag, a cross at each peak) | Our heritage meeting our faith; unity and reconciliation | Programmes divider, Unity ministry, Events, About timeline |
| **NEW: Urusobe Constellation** (see below) | One believer reaching another: the church as a living network | Hero overlay, About, Ministries, Contact |

**Urusobe Constellation** ("urusobe" = network). It is adapted from the plexus/network reference (dots joined by fine lines, dense on one side and fading into empty space). Do NOT copy it as generic tech dots. Reinterpret it:

- Every **node is a tiny cross or a gold point**, and the thin connecting lines are teal at 30–40%.
- The network is **dense at one edge (the source, the church) and fades out across the empty space (the world still to be reached)**, telling the story of Mark 16:15: the Good News passing from person to person, family to family, Rwanda to Australia and beyond.
- On desktop the nodes drift very slowly, and the lines near the cursor glow softly gold (a person being reached).
- In dark mode it turns gold on Night, like stars.
- Use it as a light overlay; it must never sit behind paragraphs.

**Pattern as interface.** Design these components from the logo shapes:

- **Page loader (the logo builds itself, ~1.5s, tells the story):**
  1. 0–0.4s: the **kneeling man** fades up from the bottom.
  2. 0.4–0.9s: the **arc rises** behind him and turns into the **cross** (stroke-draw, gold).
  3. 0.9–1.3s: the **swoosh sweeps in** and holds him.
  4. 1.3–1.5s: the wordmark "Abanaziri Ministry" writes in, then the page opens with a swoosh wipe.
  - It shows only on the first visit; later visits use a 300ms mark pulse.
  - Design it as 5 key frames on Night and on Linen.
- **Page transition:** a single teal swoosh sweeps across the screen (≤450ms) and reveals the next page.
- **Scroll-progress bar:** a rising arc on the right edge that completes into a cross at 100%.
- **Bullets:** list bullets are tiny crosses.
- **Navigation:** the active nav link gets a small gold swoosh underline.
- **Dividers:** 64–96px imigongo strips, or a single swoosh line curving between sections.
- **404 / empty states:** the kneeling-man mark with the line *"Even here, grace finds you."*

**Rules**

- Use at most ONE pattern per section.
- Patterns go on bands, frames, dividers or masks. Text always sits on solid or glass panels.

### A4. Global components (identical on every page)

**Navigation** (inspired by the Motivec events reference)

- A **floating glass pill navbar** 24px from the top: blur 20, Linen at 70% in light mode, Night at 60% in dark mode.
- Contents: logo (gold on dark heroes, teal on light), the links Home · About · Ministries · Programmes · Events · Gallery · Prayer Wall · Contact, an RW/EN switch, a sun/moon theme toggle and a gold pill **"Give"** button.
- When you scroll it shrinks and becomes solid.

**Page hero pattern for inner pages**

- A photo hero with a Night duotone overlay, the page title in Fraunces with an Allison script word overlapping it, and a breadcrumb (Home › Page).
- The bottom edge of the hero is a **concave curve** (as in the Socin contact reference) whose curve follows the logo's swoosh.

**Buttons**

- Primary: Teal pill.
- On dark backgrounds: Gold pill with Night text.
- Secondary: outline pill.
- On hover, a small swoosh sweeps across the button and an arrow slides 4px.

**Cards**

- Radius 28 and a soft shadow, with photos in arch or rounded frames.
- On hover: lift 6px, zoom the photo 1.04 and show a gold hairline.

**Skeleton loading**

- Skeletons in Mist with a slow shimmer, keeping the exact final shapes (arch skeletons for arch photos, pill skeletons for tags).
- Use them on the gallery, event cards, programme cards and video thumbnails.

**Count-up numbers**

- Large Fraunces numbers in gold that count up when they scroll into view, each with a small cross before its label.
- Every number is a [PLACEHOLDER] until the ministry confirms it.

**Scroll reveal**

- Fade-up 24px, stagger 80ms, played once only.
- Headings reveal word by word only for scripture quotes.

**Glassmorphism** (only where it helps)

- Use it on the navbar, the hero stats bar, the event date badge on photos, the gallery lightbox controls and the donate summary on photos.
- Never use it on body-text cards.

**Light and dark modes**

- Design both themes for every page. Theme switching is a smooth 300ms crossfade.
- Dark mode is not inverted: Night surfaces, gold patterns and linen text.

**Motion**

- Every animation respects reduced motion (it falls back to a fade, and video shows the poster image).

### A5. Devices: each one gets its own experience, with the same message

**Deliverable, required:** for EVERY page (and for the admin dashboard), create 4 frames side by side on the canvas, so the responsiveness is visible at a glance:

**BIG SCREEN 2560×1440 · PC 1440×900 · iPad 834×1194 (plus 1194×834 landscape for Home) · PHONE 390×844**

- Label each frame with the device name.
- Under each row, add one **device-mockup showcase frame**: the page shown on a TV/big monitor, an iMac/PC, an iPad and an iPhone standing together on a Linen backdrop with soft shadows. Make a Night version of the Home showcase.

Design every page at the sizes below. Do not just shrink the layout.

📱 **Phone (390)** — a thumb-first app feel:
- The hero video is a vertical 9:16 crop.
- A sticky bottom bar: Home · Ministries · Give (gold, centre, raised) · Events · Menu.
- Carousels become swipeable, and stacked "story cards" replace grids.
- The menu is a full-screen Night overlay with the Urumuri Rosette.

📲 **Tablet (834 portrait / 1194 landscape)** — a magazine feel:
- 2-column editorial layouts.
- Landscape heroes become split views (media on the left, text panel on the right).
- The navbar is a hamburger plus a Give button.

💻 **Desktop (1440)** — the full experience:
- Hover effects, the Urusobe constellation reacting to the cursor, the loader and the scroll-progress arc.

🖥 **Large screen / TV (1920–2560)**:
- Cinematic and full-bleed. Content stays within 1200, and the side rails show patterns.
- Galleries and grids get extra columns.
- Add one **"Sunday Display"** frame for church screens: the scripture of the week, the next event and a Give QR code.

Also make one **presentation frame** showing the Home page on a TV, an iMac, a laptop, a tablet and a phone together on a Linen backdrop, each device showing its own layout.

### A6. Signature features (unique to Abanaziri; all controlled from the admin dashboard)

1. **"Add your light" (Urusobe Constellation, live)**
   - Whenever someone sends a prayer request, gives, becomes a member or registers for an event, a **new gold cross node appears** in the constellation and links to the network.
   - A live counter shows "✝ **1,248** lights so far · Amatara [00]".
   - Placement: the Home hero (right edge), the Prayer Wall header and the Give success screen.
   - Moment design: when a visitor completes an action, their own cross lights up and pulses with the line "Your light has joined the story."
   - Show 3 states: idle, new light arriving, milestone ("1,000 lights!").
2. **Prayer Wall:** a full page (see PAGE 9). Visitors post prayers, anonymously if they like, and others tap **"🙏 I prayed"** with a count.
3. **Word of the Week (Ijambo ry'icyumweru):** one Kinyarwanda word, its pronunciation, its English meaning and a Bible verse that uses it, for the second generation growing up in Australia.
   - A Home section and a card in the footer area, with an archive.
   - Design: the big word in Allison script, meaning in Fraunces, verse in Jost, and a small play button for its pronunciation.
4. **Testimony Voices:** short audio testimonies (30–90s).
   - The player's **waveform is drawn from tiny logo arcs** that rise as the audio plays.
   - It shows a portrait in an arch frame (or the mark for anonymous speakers), name or "Anonymous", topic tag and transcript toggle (RW/EN).
5. **The Give button grows:** on the Give page, the chosen amount fills the **Urumuri Rosette's four swooshes**.
   - $20 fills one, $50 fills two, $100 fills all four, and a custom amount fills proportionally.
   - When the gift is completed, the rosette spins once and sends 4 gold lights outward ("Your gift goes out to the four corners") and adds a light to the constellation.

### A7. Calm rules (minimalism wins)

- Each section gets ONE "wow" effect at most: a pattern OR glass OR a count-up OR a special animation, never all of them.
- After every bold or dark section comes a quiet Linen section with plenty of whitespace.
- Use at most 2 typefaces per section (Allison counts as an accent only).
- If a page feels busy, remove decoration before removing content.

### A8. Photography and video

**Photography**

- Use real-looking photos of a Rwandan/African Christian community in Australia:
  - worship with raised hands; the choir singing and dancing in traditional and church dress
  - prayer circles; Bible study; preaching
  - children learning; young mothers with books and babies
  - youth in vocational workshops (sewing, tailoring, IT, carpentry)
  - outdoor community gatherings and shared meals
- Use warm natural light and keep people joyful and dignified. Never use pity imagery.
- Use Night→Teal duotone on banners. Every photo of a child must have consent.

**Video**

- **Hero background video for the mockup:** use a free, no-attribution worship clip from Coverr (coverr.co → "worship", with the "Hide AI-generated" filter on), or Mixkit's free prayer/Bible-reading clips, as the placeholder.
- **Final version:** the ministry's own footage (4 shots of 4–6 seconds each: raised hands in worship, the choir dancing, a mentor reading with a young mother, youth in a workshop).
- **Export:** muted, under 6 MB, 1080p desktop + 720p vertical for phone, with a poster image.

---

## PAGE 1: HOME (landing page)

**Reference:** ArtVista hero. The hero sits in a large rounded frame with breathing space around it. A serif headline has one coloured word, there is a "Watch video" play button, and a glass stats bar sits at the bottom left. Slide-dots become video chapter dots.

**Section 1: Video hero**

- A rounded 48px hero container (full-bleed on phone) with a **looping muted background video**.
  - **Video content:** 15–25 seconds made of 4 chapters (worship with raised hands → choir dancing → a mentor with a young mother and child reading → youth in a workshop and a community meal).
  - Overlay: Night gradient, 85% on the left to 25% on the right.
  - The Urusobe constellation drifts across the right edge.
  - A poster image is the fallback. On phone, use a 9:16 crop.
- Content:
  - Eyebrow: "ABANAZIRI MINISTRY · YARRABILBA, QLD"
  - Script: *Murakaza neza*
  - H1: "Set apart to carry the **Good News**" (the words "Good News" in the gold gradient)
  - Lead: "We are a family of believers sent to proclaim Jesus Christ, make true disciples, and lift up every person, from the young mother returning to school to the young person finding a new way."
  - Buttons: **Join us** (gold) and ▶ **Watch our story** (glass circle, opens a full-screen video modal).
- **Glass stats bar** (bottom left) with count-up numbers: [000+] members & friends · [00] programmes · [00] years of ministry. Each number has a cross icon.
- Bottom right: 4 chapter dots (Worship · Teach · Restore · Send) that show which part of the video is playing; clicking one jumps to that chapter. Add a pause button.

**Section 2: Scripture monument**

- On Linen. A huge Fraunces quote centred on the page, revealed word by word: *"Go into all the world and preach the gospel to every creature."* (Mark 16:15).
- A small gold cross above it and the Kinyarwanda line below: *Kwamamaza ubutumwa bwiza bwa Yesu Kristu.*

**Section 3: Who we are (asymmetric)**

- On the left, a tall arch photo of prayer, with a small rounded photo overlapping it at the bottom right.
- On the right, the text:

  > Abanaziri Ministry is a Christian family rooted in the Rwandan community and planted in Australia. Like the Nazirites of Scripture, we believe God still calls people to be set apart: not to live apart from the world, but to carry His love into it.
  >
  > From our home in Yarrabilba, Brisbane, we gather to pray, to worship through song and dance, and to teach the Word. We go out to share the gospel with people who have not yet received Jesus as Lord and Saviour. We walk with young people facing drugs, we stand beside families in hardship, and we work for unity and reconciliation in the communities where we live.
  >
  > Everything we do grows from one conviction: when a person meets Christ, their whole life is restored, spiritually, emotionally and practically, and they are equipped "for every good work."

- Link: "Our story →"

**Section 4: What we do (bento mosaic)**

- Uneven tiles, with a mix of photo tiles and solid Teal, Mint, Sage and Night tiles carrying line icons. Each tile has a title and 2 lines of text:
  1. **Evangelism**: sharing the Good News inside our church and beyond its walls.
  2. **Worship & Praise**: glorifying God through song and dance (large photo tile).
  3. **Training evangelists**: equipping believers to share their faith with confidence.
  4. **Helping those in need**: practical care for the vulnerable.
  5. **Youth & recovery**: walking with young people affected by drugs toward a new life in Christ (Kuzamuka pattern).
  6. **Unity & reconciliation**: building peace in our community (Imigongo pattern).
  7. **Members' wellbeing**: caring for one another's daily lives.
  8. **Whole-person growth**: helping every believer become complete and mature.
- Tiles lift on hover.

**Section 5: Programmes preview**

- Four arch "doors" (church-window shapes): Education Project · Teach Them Initiative · Teen Mothers Back to School · Youth Career Vocational Training School.
- On hover a door opens: the image slides up and shows two lines of text and "Enter →".
- An Imigongo divider below.

**Section 6: Spotlight story (editorial)**

- A full-height portrait of a young mother with her child and books, with the pull-quote: *"Becoming a mother at a young age should not end a girl's opportunity to learn and build a better future."*
- 3 gold count-ups: [00] young mothers back in school · [00] mentors · [00] families reached.
- Button: "Walk with a young mother →"

**Section 7: Worship stage (dark)**

- A Night band with the Kuzamuka pattern rising behind cut-out choir photos.
- A horizontal playlist of 3 video/audio cards (songs, sermons, testimonies) with play buttons and a waveform made of tiny arcs.
- Button: "Join the choir".

**Section 7b: Testimony Voices**

- On Linen. 3 audio cards in an asymmetric row: arch portraits and the logo-arc waveform that rises as it plays.
- Title: "Stories of *grace*". Button: "Hear more testimonies".

**Section 7c: Word of the Week (quiet, minimal)**

- A centred Mint band showing a sample:
  - *Ibyiringiro* (pronounced ee-byee-REE-ngee-ro), with a ▶ pronunciation button
  - Meaning: "hope"
  - Verse: Romans 15:13
  - Link: "Past words →"

**Section 7d: Live constellation counter**

- A thin Night strip with the Urusobe nodes and a live counter: "✝ 1,248 lights so far. Every prayer, gift and new member adds one."
- Buttons: "Add your light" (leads to Prayer Wall) and "Give".

**Section 8: Upcoming events strip**

- 3 compact event cards with glass date badges. Button: "All events →"

**Section 9: Gallery teaser**

- A tilted, fanned row of 5 rounded photo cards (Artfy style).
- Button: "Open the gallery".

**Section 10: Give band**

- Teal, with the Urumuri Rosette on the left and on the right: "Your gift goes out to the four corners."
- Buttons: [Give once] [Give monthly].

**Section 11: Footer**

- The global footer (see the Footer section).

---

## PAGE 2: ABOUT US

**Reference:** the "Build your dream home" landing page. A full-bleed warm hero with a big centred headline, a pill button, and a **glass stats strip across the bottom** of the hero.

**Hero**

- A full-bleed warm photo of the congregation from behind, facing the light.
- Centred H1: "A people set apart, *for the world*", with the script word *Abanaziri* overlapping the headline.
- Lead: "Our story, our faith and the way we serve."
- Glass strip at the bottom with count-ups: Founded [YEAR] · [000+] members · Serving all of Australia · [00] programmes.

**Section: Our story (horizontal timeline on an Imigongo spine)**

- The story scrolls sideways on desktop and vertically on phone. Milestones are [PLACEHOLDER] dates:
  - **Roots:** believers from the Rwandan community began meeting to pray and worship together in Queensland.
  - **Becoming a ministry:** the founding members wrote our constitution and formed Abanaziri Ministry, with its head office in Yarrabilba, Brisbane.
  - **Growing in worship:** the choir and dance ministry was formed.
  - **Reaching out:** evangelism, youth outreach and care for the vulnerable.
  - **Programmes:** education and vocational programmes, including Teen Mothers Back to School.
  - **Today:** [CONFIRM].

**Section: The meaning of our name**

- A split layout: on the left a large Allison *Abanaziri*; on the right the text:

  > In the Bible, a Nazirite was someone who made a special vow to be set apart for God (Numbers 6). Samson, Samuel and John the Baptist are remembered for lives wholly given to Him.
  >
  > We took this name because we believe every follower of Jesus is called to the same devotion. That means turning away from sin, living with integrity and making Christ the centre of everything.
  >
  > Being set apart is not about distance from people. It is about being close enough to God to carry His love to everyone we meet.

**Section: Vision & Mission**

- Two tall glass cards over a soft duotone photo:
  - **Icyerekezo / Vision:** to proclaim the Good News of Jesus Christ, as He commanded in Mark 16:15.
  - **Inshingano / Mission:** to make true disciples who turn from sin and strive to follow in the footsteps of Christ.

**Section: Our objectives**

- A numbered list where the numbers are crosses, in 2 columns:
  1. Care for the complete growth of every person, so the man or woman of God is mature and fully equipped for every good work.
  2. Proclaim the gospel inside and outside the church to people who do not yet know God or have not yet received Jesus as Lord and Saviour.
  3. Worship and praise God through dance and song.
  4. Help those who are vulnerable or in need.
  5. Train people to become evangelists.
  6. Promote the wellbeing of our members.
  7. Reach young people in the Australian community who use drugs and encourage them toward the good path of salvation.
  8. Promote a culture of unity and reconciliation in the community where we live.

**Section: Our values**

- 5 cards in an asymmetric stagger:
  - **Devotion:** we belong to God first.
  - **Integrity:** good character and a good testimony.
  - **Unity:** one family, many stories.
  - **Service:** faith that acts.
  - **Respect:** honouring leadership and one another.

**Section: Leadership (on the Umusaraba Grid)**

- Arch portraits, each with name [PLACEHOLDER], role and a one-line bio:
  - Legal Representative (Umuvugizi)
  - Deputy Representative (Umuvugizi wungirije)
  - Secretary (Umunyamabanga)
  - Treasurer (Umubitsi)
  - Prayer Leader (Umunyamasengesho)
  - Advisors (Abajyanama)
- A short note: "Leaders are elected by the General Assembly for a two-year term, renewable once."

**Section: How we are governed**

- A simple 3-step diagram: General Assembly (meets yearly) → Executive Committee (meets at least each quarter) → Departments & ministries.
- One paragraph explaining that decisions are taken transparently and by majority.

**Section: CTA**

- "Become part of the family" → Membership.

---

## PAGE 3: MINISTRIES (creative freedom)

**Concept:** "Many gifts, one body." Use a **sticky chapter layout**.

- On desktop, a sticky left index lists the ministries with a rising-arc progress line.
- The right side scrolls through full-height chapters. **Each chapter has its own composition and pattern**, so no two look alike.
- On phone, it becomes swipeable full-screen chapters with a top progress bar, like stories.

**Hero**

- A Night background with the Urusobe Constellation densest at the bottom-left and spreading upward.
- H1: "Many gifts, *one body*". Lead: "Find where God is calling you to serve."
- Ministry chips below the heading jump to each chapter.

**The chapters** (each one: purpose, 2–3 paragraphs, activities as cross bullets, "When we meet" [PLACEHOLDER], contact person [PLACEHOLDER], button "Join this ministry"):

1. **Ivugabutumwa · Evangelism**
   - Layout: a map-like composition with the constellation spreading out, and a photo of street or community outreach.
   - Text: we carry the gospel beyond the church walls, to neighbours, workplaces, hospitals and homes, to people who have not yet received Jesus.
   - Activities: outreach days, home visits, sharing testimonies, follow-up of new believers.
2. **Kuramya no Guhimbaza · Worship & Praise**
   - Layout: a dark stage with the Kuzamuka pattern, choir photos and a playable song card.
   - Text: we glorify God with song and dance, from Rwandan rhythms to hymns.
   - Activities: choir, dance team, worship nights, rehearsals coordinated by the Deputy Representative.
3. **Amasengesho · Prayer**
   - Layout: a quiet, minimal Linen chapter with one candle-light photo in an arch and a prayer-request mini form.
   - Text: prayer is the heartbeat of the ministry.
   - Activities: prayer meetings, fasting seasons, intercession for members and for the nations.
4. **Gutoza Abavugabutumwa · Training Evangelists**
   - Layout: a classroom grid on the Umusaraba pattern with module cards.
   - Text: equipping believers to explain their faith and disciple others.
   - Activities: Bible study, evangelism training modules, mentoring.
5. **Urubyiruko · Youth & Recovery**
   - Layout: energetic, an asymmetric collage with the Kuzamuka pattern and bold count-ups.
   - Text: we walk with young people in the Australian community affected by drugs, offering friendship, mentoring and the hope of salvation.
   - Activities: youth nights, mentoring, sport, referrals to professional support.
6. **Ubugiraneza · Care & Compassion**
   - Layout: warm photo cards in a staggered stack.
   - Text: helping people who are vulnerable or in need, with food, visits and practical support.
7. **Ubumwe n'Ubwiyunge · Unity & Reconciliation**
   - Layout: Imigongo pattern bands with two hands joining in the centre photo.
   - Text: building a culture of unity and reconciliation in our community.
8. **Imibereho Myiza · Members' Wellbeing**
   - Layout: a soft Mint chapter with a "we care" checklist.
   - Text: we know and care for each member's life, celebrations and hardships.

**Closing section: "Find your place"**

- A 3-question mini quiz (What are you passionate about? How much time can you give? Do you prefer people, music or behind-the-scenes?) that suggests a ministry.
- Button: "Talk to a leader".

---

## PAGE 4: OUR PROGRAMMES / WHAT WE OFFER

**Reference:** "Services – What We Offer". Use an **expanding vertical accordion**: collapsed programmes are tall rounded pills with vertical titles and a number circle, and the active one expands into a large image card with a title, text and an arrow button.

**Hero**

- Inner-page hero. Title "Our Programmes", script *Ibyiringiro*. Lead: "Practical hope for real lives."

**Section 1: The accordion**

- 4 programmes, numbered 01–04, with the expanded card in Night + photo:
  - 01 Education Project
  - 02 Teach Them Initiative
  - 03 Teen Mothers Back to School (expanded by default)
  - 04 Youth Career Vocational Training School
- The expand animation is 400ms.
- Phone: the pills become a stacked accordion; the active one opens downward.

**Section 2: Programme deep-dives** (one long section per programme, each with a different layout)

Note: the 01, 02 and 04 texts are DRAFTS written from the programme names only. Mark them [DRAFT – CONFIRM WITH THE MINISTRY] in the design.

**01 Education Project**
- Layout: split screen. On the left, a sticky photo stack (children in class, a girl writing, a graduation). The text scrolls on the right.
- Text:
  > Education opens doors that poverty, distance and circumstance try to close. Through the Education Project we help children and young people get to school, stay in school and do well there.
  >
  > Many families we walk with face hard choices between school costs and daily needs. When a child drops out, the effects can last a lifetime. We believe every child carries God-given potential, and that learning is one of the most practical ways to honour it.
  >
  > We work hand in hand with parents and schools, so support reaches the child directly and families stay at the centre.
- What we do (cross bullets):
  - school materials and uniforms
  - help with school fees where resources allow
  - homework clubs and tutoring
  - reading and mentoring sessions
  - encouragement for parents
  - follow-up visits
- Who it serves: [CONFIRM age range, location, number of students].
- Count-ups: [00] students supported · [00] schools · [00] volunteer tutors.
- Story card: "Meet [NAME]", a short student story [PLACEHOLDER].
- Buttons: "Sponsor a student" · "Volunteer as a tutor".

**02 Teach Them Initiative**
- Layout: a shield-emblem hero (from its logo) with a 3-column "Teach · Train · Transform" structure on the Umusaraba Grid.
- Text:
  > "Train up a child in the way he should go; even when he is old he will not depart from it." (Proverbs 22:6)
  >
  > Teach Them is our commitment to the next generation. It forms children and young people in the Word of God, good values and practical life skills, so they grow up rooted in faith, confident in who they are and ready to serve.
- The three pillars:
  - **Teach:** Bible lessons and Sunday school, Christian values, our Kinyarwanda language and heritage, and the Word of the Week.
  - **Train:** life skills, leadership, communication, digital basics and caring for others.
  - **Transform:** mentoring relationships, service projects and helping young people discover their calling.
- For parents: a section on how families take part [PLACEHOLDER schedule].
- Buttons: "Enrol a child" · "Become a teacher".

**03 Teen Mothers Back to School**
- Layout: a long-form editorial story with chapter numbers. Content from the project document:

  - **The challenge.** Teenage pregnancy can interrupt a young girl's education and limit her future. Many teen mothers leave school because of stigma, financial difficulties, childcare responsibilities, family pressure and lack of support. Without help, these challenges can lead to long-term poverty and social exclusion.
  - **Our goal.** To enable teen mothers to return to school, remain in education, and develop the knowledge, skills and confidence to build a better future for themselves and their children.
  - **What we provide** (icon grid):
    - school fees, uniforms and learning materials
    - counselling and psychosocial support
    - mentorship
    - access to childcare solutions
    - parenting guidance
    - life skills, reproductive health education, financial literacy and vocational guidance
    - community awareness with parents and schools
  - **How it works** (5-step path with a swoosh connector):
    1. Identify young mothers who have left school.
    2. Assess individual needs.
    3. Build an education and reintegration plan with families and schools.
    4. Support with materials, transport and regular counselling and mentorship.
    5. Follow up and celebrate progress.
  - **Expected results:** count-up placeholders for "returned to school", "attendance rate" and "mentoring sessions", with the outcomes: more teen mothers back in formal education, better attendance and retention, reduced stigma, greater confidence and life skills, more family and community support, better economic prospects for mothers and their children.
  - **Partners:** a logo strip of schools, local authorities, churches and development partners [PLACEHOLDERS].
  - **Sustainability:** families, schools and communities are involved from the start, with regular monitoring and evaluation.
  - **Closing quote** and button "Support a young mother".

**04 Youth Career Vocational Training School**
- Layout: a dark, industrial-elegant section with gear and arc motifs in teal and gold.
- Text:
  > Not every young person's path runs through university, and every path deserves dignity. The Youth Career Vocational Training School gives young people hands-on skills that lead to real work, steady income and self-respect.
  >
  > Training is paired with mentoring and faith, because a trade builds a living, and character builds a life. Many of our students come to us after school has not worked out, or after hard seasons. Here they find patient teachers, a community that believes in them, and a clear next step.
- Trades: a horizontal scroller of trade cards with tool line icons. Tailoring & fashion · Carpentry · Hairdressing & beauty · Computer & digital skills · Electrical basics · Hospitality [ALL TO CONFIRM].
- Student journey: Enrol → Learn the skill → Practice in workshops → Mentoring & life skills → Certificate → Work or start a business.
- Count-ups: [00] graduates · [00]% in work or self-employed · [00] trades.
- Partners and employers: logo strip [PLACEHOLDERS].
- Buttons: "Apply to train" · "Hire a graduate / partner with us".

**Section 3: "Get involved with a programme"**

- 3 cards: Volunteer as a mentor · Partner as an organisation · Sponsor a student.

---

## PAGE 5: EVENTS

**Reference:** Motivec Events. A floating glass pill navbar over a dark photo hero with the title and breadcrumb, a 3×2 grid of rounded photo cards (category tag pill + date + title + location), a subscribe band, and a rounded white container overlapping the dark footer.

**Hero**

- A dark hero photo of the congregation worshipping. Title "Events", script *Duhurire hamwe* ("let us meet together"), breadcrumb.

**Section: Featured next event (asymmetric)**

- A wide card: photo on the left with a large glass date badge; on the right the title, time, place, a countdown timer (days · hours · minutes) and an RSVP button.

**Section: Filters**

- Chips: All · Worship nights · Outreach · Youth · Programmes · General Assembly. A month switcher and a search field.

**Section: Event grid**

- 3×2 cards: rounded photo, tag pill (colour per category), date, title, location with a pin icon.
- Hover: the photo zooms and an "RSVP →" button slides up.
- Skeleton states for loading.

**Section: General Assembly highlight (on the Umusaraba Grid)**

- Text: "Once a year, all members gather to review our work, approve the plan and budget, and elect leaders. Invitations and the agenda are sent at least 30 days before."
- Button: "Add to calendar".

**Section: Past events**

- A horizontal scroller of photo memories linking to the gallery albums.

**Section: Subscribe band**

- "Never miss a gathering", with an email field and a gold arrow button.
- Phone: events become a vertical list with date chips on the left.

---

## PAGE 6: GALLERY

**Reference:** Artfy.

- A split hero headline ("Moments of *grace*", with the script overlapping it like "gallery collection").
- A **3D fanned carousel**: tilted rounded cards on each side and a large centre card, with the album title above, and prev/next pill buttons.
- An "About the gallery" split section with a large script word.
- A **dark featured section** with a huge faint script watermark word (*Amashusho*) and staggered cards at different heights.

**Hero**

- On the left: "Moments of *grace*". On the right: a short paragraph ("Every photo is a testimony: of worship, of service, of lives being restored.") and an "Explore albums" button.

**Section: Fanned album carousel**

- Albums: Worship & Praise · Outreach · Teen Mothers Back to School · Youth Career School · Community & Unity · Celebrations.
- The centre album shows its title, date and photo count.

**Section: About the gallery**

- Script *Ubuhamya* + paragraph: "These images belong to real people. We share them with consent and gratitude, and we never show a child without their family's permission."

**Section: Dark featured wall**

- A Night background with the *Amashusho* watermark, staggered cards, and a "Slide to see more" pill.

**Section: Full gallery**

- Filter chips; a masonry grid mixing arch, pill, circle and swoosh crops; and a videos tab.
- **Lightbox** with glass controls, captions in RW/EN, and arrow and swipe navigation.
- Skeletons in matching shapes; infinite load.
- TV size: a wide 5-column wall.

---

## PAGE 7: DONATE / GIVE

**Reference:** the Green Trees Initiative page. A full-width duotone photo background, a solid dark panel on the left with **radio amount rows that each describe their impact**, a frequency toggle, a checkout button, and big handwritten words on the right.

**Hero / donation panel**

- A Night→Teal duotone photo of a young mother and child reading, with the Urumuri Rosette faint in one corner.
- Left panel (solid Night on desktop; glass on photo for tablet), "Choose your gift". Each amount row describes its impact:
  - **$20:** our monthly member contribution; helps buy learning materials for a student. [CONFIRM]
  - **$50:** helps provide a school uniform and supplies for a young mother. [CONFIRM]
  - **$100:** helps fund a month of mentoring and counselling sessions. [CONFIRM]
  - Custom amount.
- Frequency: Monthly · One time. Fund selector: Where needed most · Teen Mothers · Youth Career School · Evangelism · Care & Compassion.
- Button: "Continue to give" (gold).
- **The growing rosette:** above the button, a large Urumuri Rosette with four empty swoosh outlines. As the amount is chosen, the swooshes fill in gold ($20 = 1, $50 = 2, $100 = all 4, custom = proportional), with the label "Your gift reaches [1/2/3/4] corners".
  - Design the 4 fill states.
  - Success screen: the rosette spins once, sends 4 gold lights outward and adds a cross to the constellation: "Thank you. Your light has joined the story."
- Right side: big Allison words *"Give hope, go further"*, and a small line: "Your gift goes out to the four corners."

**Section: Why your giving matters**

> Every gift helps us carry the Good News further and care for people in practical ways: a teenage mother returning to class, a young person finding a way out of drugs, a family supported through a hard season.

- 3 count-up impact numbers [PLACEHOLDERS].

**Section: Where your gift goes**

- An honest breakdown bar: Programmes [00%] · Outreach [00%] · Care [00%] · Running costs [00%]. All are [CONFIRM].

**Section: Other ways to give**

- Bank transfer [DETAILS TO CONFIRM] · Give in person on Sundays · Sponsor a student · Give your time (volunteer) · Leave a legacy (a gift in your will).

**Section: Accountability**

> Our finances are approved by the General Assembly each year and reviewed by elected auditors.

- An annual report download button.

**Section: Scripture**

- *"Each one should give what he has decided in his heart… for God loves a cheerful giver."* (2 Corinthians 9:7)

**Section: Giving FAQ**

- An accordion: Is my gift tax-deductible? [CONFIRM DGR status] · Can I cancel a monthly gift? · Will I get a receipt? · How do members pay the monthly contribution?

---

## PAGE 8: CONTACT US

**Reference:** Socin. A photo hero with a **curved bottom**, centred heading, a row of **4 info cards (one highlighted and filled)**, a split section with a large photo on the left and a white form card on the right, a full-width map, then the footer.

**Hero**

- A photo of a welcoming handshake at the church door, with a curved swoosh bottom edge.
- Title: "We'd love to *hear from you*". Script: *Tuganire* ("let's talk").

**Section: 4 info cards**

- Head office: Yarrabilba, Brisbane, QLD [FULL ADDRESS].
- Email: [EMAIL] (the highlighted card, filled Teal).
- Phone / WhatsApp: [NUMBER].
- Gathering times: [DAY & TIME].
- Hover on a card: it fills Teal.

**Section: Split section**

- On the left, an arch photo of a smiling volunteer, with the Urusobe Constellation linking out from it (the connection begins here).
- On the right, a form card:
  - first name, last name, email, phone
  - "I'd like to…" dropdown: Visit a service · Request prayer · Become a member · Volunteer · Partner with us · Media & invitations · Other
  - message
  - a consent checkbox
  - "Send message"
- Success state: the kneeling-man mark + "Thank you. We will reply soon."

**Section: Prayer request**

- A quiet strip: "Need prayer? Our prayer team would be honoured to pray with you." Button: "Send a prayer request" (option to keep the request private).

**Section: Visit us**

- Text: "First time? Here is what to expect: a warm welcome, worship in Kinyarwanda and English, and a place for your children."

**Section: Map**

- A full-width styled map (muted greens, a custom teal-and-gold cross pin) with a glass card showing directions and parking.

**Section: Social links**

- Large icon pills: Facebook · YouTube · Instagram · WhatsApp [LINKS].

---

## FOOTER (global, every page)

**Reference:** Flomodia. A deep coloured footer whose **top edge is a stepped / tabbed silhouette**, link columns in the upper part, and a large **light inset card** with the oversized logotype, a newsletter field (dark pill input + arrow) and social icons.

**Our version**

- **Background:** Night with the Umusaraba Grid at 12% opacity.
- **Top edge:** the silhouette is cut as an **imigongo zigzag that rises into a central arch** (heritage leading to faith). In light mode the section above shows Linen above the cut.
- **Upper part:**
  - The mark (gold) and the tagline "Set apart. Sent out."
  - Columns: Explore (About, Ministries, Programmes, Events, Gallery) · Get involved (Become a member, Volunteer, Give, Prayer request) · Visit (address, gathering times, email, phone).
- **Linen inset card** (radius 40, notched top-left tab like the reference):
  - The huge **gold-gradient "Abanaziri" logotype** (use the real logo SVG, never retyped).
  - "Newsletter · Amakuru" with a Night pill input and a gold arrow.
  - A gold pill button "Give".
  - Social icons.
  - A small line: "Monthly news, events and testimonies. No spam, ever."
- **Bottom bar:** © [YEAR] Abanaziri Ministry · Yarrabilba, Brisbane QLD · Privacy · Terms, plus a back-to-top button shaped like the rising arc.
- **Phone:**
  - The columns become accordions.
  - The inset card stacks.
  - The footer sits above the sticky bottom bar.

---

## PAGE 9: PRAYER WALL (Urukuta rw'amasengesho)

**Concept:** a quiet, sacred space. This is the calmest page on the site: Linen, lots of whitespace, soft motion only.

**Header**

- The Urusobe Constellation across the top with the live counter "✝ 1,248 lights so far".
- H1: "Carry one another's *burdens*" (Galatians 6:2).
- Lead: "Share a prayer. Pray for someone. Every request adds a light to our story."

**Post a prayer**

- A card with: text area (max 500 characters), name (optional), a **"Post anonymously"** toggle, a category (Healing · Family · Work & studies · Salvation · Thanksgiving · Other), and a **"Keep private: only the prayer team sees it"** option.
- Button: "Send my prayer".
- Note: "Every prayer is reviewed with care before appearing."
- Success: the visitor's gold cross joins the constellation, with the line "Your light has joined the story."

**The wall**

- A masonry grid of prayer cards. Each card shows: the first name or "Anonymous" with the mark, the category tag, the prayer text, the time ago, and an **"🙏 I prayed · 24"** button. When tapped, the button fills gold, the count rises and a tiny cross floats up.
- **Answered prayers:** a "Praise report" ribbon in gold on answered cards, with a filter for answered prayers.
- Filter chips plus "Newest / Most prayed for".
- Skeleton cards while loading.
- Phone: one-column cards, with a floating "＋ Prayer" button above the bottom bar.

**Side panel** (desktop/TV)

- "Prayer meetings" times [PLACEHOLDER], "Talk to someone" contact, and the verse of the week.

---

## WHERE EACH FEATURE LIVES: WEBSITE vs ADMIN DASHBOARD

Everything visitors see on the website is controlled from the dashboard. Design both sides of each feature.

| Feature | On the WEBSITE (visitors see) | In the ADMIN DASHBOARD (leaders control) |
|---|---|---|
| Home hero video | Background video, chapter dots, poster | Upload/replace video (desktop + phone), poster, chapter names, hero text and buttons |
| Hero stats & count-ups | Animated numbers | Edit every number and label, show/hide |
| Homepage sections | Section order and content | Drag to reorder, show/hide, choose a pattern per section |
| "Add your light" constellation | Live nodes + counter, own light on action | Live counter, which actions add lights, milestone messages, pause/reset, hide unwanted lights |
| Prayer Wall | Post, browse, "I prayed" | Moderation queue (approve/edit/hide), private prayers inbox for the prayer team, mark as answered, assign to an intercessor |
| Word of the Week | Home band + archive | Schedule words (word, pronunciation audio, meaning, verse), calendar of upcoming weeks |
| Testimony Voices | Audio cards with arc waveform | Upload audio, transcript RW/EN, portrait or anonymous, consent checkbox, publish/schedule |
| Programmes (4) | Accordion + deep-dive pages | Edit text, photos, count-ups, partners, publish |
| Ministries (8) | Chapters + "Find your place" quiz | Edit each ministry, meeting times, leader contact, quiz answers; receive "Join this ministry" requests |
| Events | Grid, featured event, countdown, RSVP | Create/edit events, categories, RSVP list, send reminders, past-event albums |
| Gallery | Albums, masonry, lightbox, videos | Upload, albums, tags, captions RW/EN, child-consent flag, cover images |
| Give | Amount rows, growing rosette, funds, FAQ | Amounts & impact text, funds, donations list, recurring givers, receipts, "where your gift goes" percentages |
| Membership | Application form, steps | Applications with the 30-day response countdown, approve/decline, member directory, $20 monthly contribution tracker |
| Leadership | Arch portraits | Committee profiles, roles, term dates (2-year mandate) |
| Contact / prayer requests | Forms | Messages inbox by type, reply, status |
| Newsletter | Footer sign-up | Subscriber list, export |
| Page loader & transitions | Shown to visitors | Design-only (no admin control), plus one on/off toggle for the loader |
| Theme & language | Toggles | Default theme, translations for every text field |
| General Assembly | Highlight + calendar | Schedule (invites 30 days ahead, 15 for emergency meetings), agenda, attendance, minutes |

---

## PART C: ADMIN DASHBOARD

**Reference:** the dashboard sample (AeuxGlobal style), adapted to our brand.

- A **deep Night→Forest green sidebar** forms a rounded outer frame (radius 32), with the white/Linen main content panel inset inside it (radius 28).
- Navigation icons sit in soft pill highlights, and the user account card is at the bottom of the sidebar.
- A big "Dashboard" title with a dark pill action button on the right.
- KPI cards with large numbers, trend lines and **mini bar charts**.
- A **semicircle gauge** card and a **large percentage** card with a legend.
- A **map card** with a highlighted region and a tooltip.
- **Dark pill cards with ring progress**, and a **green promo card** with a photo/illustration and avatars.

**Brand version**

- Sidebar: Night #0B2B26 → Forest #235347 gradient, with the Umusaraba Grid at 6% opacity.
- Top of the sidebar: the gold mark + "Abanaziri Admin".
- Active nav item: a Teal pill with a small gold swoosh.
- Bottom: the user card (photo, name, role e.g. "Treasurer").
- Content panel: Linen in light mode, #0F332D in dark mode.
- Cards: white with radius 20.
- Charts: Teal bars, Gold highlights, Sage secondary, coral #D9734E only for alerts.
- Type: Fraunces for page titles and big numbers, Jost for UI text.
- Every editor has RW / EN content tabs and a **live preview** button that opens the website section on Phone / iPad / PC / Big screen.

**Sidebar navigation**

Overview · Homepage · Constellation · Prayer Wall · Word of the Week · Testimonies · Programmes · Ministries · Events · Gallery & Media · Giving · Members · Applications · Leadership · Assemblies · Messages · Newsletter · Settings · Users & Roles

**Screens to design**

1. **Overview (like the sample):**
   - Title "Mwaramutse, [Name]". Top-right dark pill button: "＋ Quick create" (event, word, testimony, album).
   - Row 1, 3 KPI cards with mini bar charts and trend vs last month: Members · Giving this month ($) · Prayer requests this week.
   - Row 2, three cards:
     - A **semicircle gauge**: "Monthly contributions paid 72%" (members up to date on the $20 contribution).
     - A **big percentage card**: "Programme goals 86%" with a legend (Teen Mothers, Education, Youth Career, Teach Them).
     - A **map card** of Australia (with a Rwanda inset): members and visitors by region, with a tooltip like "Queensland · [00] members".
   - Row 3:
     - Dark pill cards with ring progress: "Applications awaiting answer: 5 (oldest 21/30 days)" and "Upcoming event in 4 days: RSVPs 76".
     - A **green promo card**, "Constellation live": the Urusobe network with gold crosses, "✝ 1,248 lights", avatars of recent members and a "View" arrow.
   - Recent activity feed and quick links.
2. **Homepage manager:**
   - A hero video uploader (desktop and vertical phone versions + poster) with a preview player, chapter names, hero texts and buttons.
   - Section list with drag handles, show/hide toggles and a pattern picker per section (5 pattern thumbnails).
   - Stats editor.
3. **Constellation:** a live view of the network, a counter, rules (toggles for prayer, gift, membership, RSVP), milestone messages and a moderation list of recent lights.
4. **Prayer Wall moderation:**
   - Tabs: Pending · Public · Private (prayer team only) · Answered.
   - Each card has: approve, edit, hide, mark answered, assign intercessor. Show "I prayed" counts.
5. **Word of the Week:** a calendar grid of weeks; the editor has word, pronunciation audio upload/record, meaning, verse, publish date, and shows a preview card.
6. **Testimonies:** an audio uploader with a waveform preview drawn from logo arcs, transcript RW/EN, speaker or anonymous, consent checkbox, schedule.
7. **Programmes & Ministries:** a list + rich editor (cover image, sections, count-ups, partners, quiz answers for Ministries), with draft/published status.
8. **Events:** month calendar + list, an event editor, an RSVP table, "send reminder".
9. **Gallery & Media:** drag-and-drop upload, albums, tags, captions, child-consent flag, bulk actions, storage meter.
10. **Giving:** donations table, funds, recurring givers, amount and impact-text editor (the rows shown on the Give page), receipts, CSV/PDF export, annual report for the General Assembly.
11. **Members & Applications:**
    - Directory with filters.
    - The $20 monthly contribution tracker (paid / late per member).
    - Applications in a kanban (New → Under committee review → Approved / Declined) with a 30-day countdown badge.
    - Welfare notes visible only to the Deputy Representative.
12. **Leadership & Assemblies:** committee profiles with 2-year terms; General Assembly scheduler (invitations 30 days ahead, 15 for emergency meetings), agenda, attendance, minutes upload.
13. **Messages & Newsletter:** an inbox by type; a subscriber list with export.
14. **Users & Roles:**
    - Legal Representative: full access.
    - Deputy Representative: members, welfare, choir.
    - Secretary: content, assemblies.
    - Treasurer: giving, contributions.
    - Prayer Leader: Prayer Wall.
    - Advisors: view only.
    - Media editor: gallery, testimonies, homepage.
15. **Settings:** site info, address, socials, languages, default theme, loader on/off.
16. **Login:** a Night background with the Umusaraba Grid and constellation, a white glass card, the gold logo, and 2-step verification.

**Admin responsiveness:** show the Overview and the Prayer Wall moderation at all 4 sizes.

- **Big screen 2560:** a wider grid with 4 KPI cards and an extra activity column.
- **PC 1440:** the layout as in the sample.
- **iPad:** the sidebar collapses to icons, cards in 2 columns.
- **Phone:** a bottom tab bar (Overview · Prayers · Giving · Members · More), KPI cards in a swipeable row, the gauge and percentage cards stacked, tables become card lists, and a floating "＋".

Design light and dark modes, plus empty, loading (skeleton), success and error states.

---

## FINAL QUALITY CHECKLIST

- One connected website: the same navbar, footer, buttons, cards, spacing and type on every page.
- Each section has a different layout that matches its message. Never repeat the same grid twice in a row.
- Every pattern is used where its meaning fits. At most one pattern per section.
- Light AND dark mode for every page.
- EVERY page and the admin Overview shown at BIG SCREEN 2560 · PC 1440 · iPad 834 · PHONE 390, side by side, each with its own experience, plus a device-mockup showcase frame.
- All signature features designed: the logo-building loader (5 key frames), "Add your light" (3 states), Prayer Wall, Word of the Week, Testimony Voices, the growing Give rosette (4 fill states + success).
- Every website feature has its matching admin control screen.
- Calm rules respected: one "wow" effect per section.
- States designed: hover, focus, skeleton, empty, success, error.
- WCAG AA contrast, visible gold focus rings, and reduced-motion versions.
- Long, meaningful content on every page. Use the text above, and mark unknown facts as [PLACEHOLDER].
