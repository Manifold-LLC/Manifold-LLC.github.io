# Decisions

Append-only. Each entry: date from the clock, who decided, one paragraph. Entries marked "pending Owner confirmation" were made by the maintainer and stand until the Owner confirms or strikes them.

## 2026-11-08 | Replace the template with a hand-built page
Owner request: make the site better and less generic. The HTML5 UP template, its stock photographs and its copy were replaced with a single hand-written page, self-hosted fonts and a drawing generated from code. No photography of people is used because none depicts staff.

## 2026-11-08 | No cookies, no analytics, no third-party scripts on page load
Maintainer decision, pending Owner confirmation. The footer states it. The contact form, once keyed, delivers through Web3Forms; the form's fine print says so. Revisit only if the Owner asks for traffic data, and then choose a cookieless service.

## 2026-11-08 | Unconfirmed company data is left off the site
Maintainer decision, pending Owner confirmation. UEI, CAGE and NAICS codes were not available to the maintainer and are not shown. They are public SAM.gov data, so "on request" would read as "not registered"; the rows will be added when the Owner supplies them.

## 2026-11-08 | Past work is attributed to the principals, not the firm
Maintainer decision, pending Owner confirmation. Some referenced work predates the firm. The site says so, uses "our principals" rather than "we" for that work, and names Google and NVIDIA once as vendor engineering teams worked alongside rather than as partners.

## 2026-11-08 | Standardize on manifold-llc.com; email to move
Owner decision. The site stays at manifold-llc.com and email will move to info@manifold-llc.com once the mailbox exists. Until then every address on the site and PDF stays info@teammanifold.com. When the mailbox is live, change `records/facts.md` first, then every listed location, then re-render the PDF.

## 2026-11-08 | Commit author email stays as is
Owner decision. The maintainer's commit address is a personal address, and the Owner chose not to rewrite the branch history.

## 2026-11-08 | Independence sentence confirmed
Owner confirmed: the firm does not compete for work it helped specify and takes no referral or reseller fees. The sentence is on the page under How we work and in the capability statement.

## 2026-11-08 | Bios drawn from résumés, with sponsor and program detail left out
Maintainer decision under the Owner's instruction to put names, roles and two-line bios on the page. The résumés name a sponsor agency, program codenames, a contract vehicle and funding figures. None of that appears on the site; employers, titles, degrees and the kind of work do. The Owner should confirm that naming current employers is allowed.

## 2026-11-08 | Adopt the existing brand symbol as the site mark
Maintainer decision. The Owner's Drive holds a designed symbol (a calligraphic M drawn as a wave). It replaces the wire-grid mark in the header, footer, favicon, touch icon, share image and PDF. The wire-grid drawing stays as the hero figure.

## 2026-11-08 | Company data published from primary records
Maintainer decision under the Owner's instruction to add the SAM codes. UEI and CAGE come from the SAM.gov activation email, the formation date from the Virginia SCC acknowledgement, the county from the registered address, NAICS from the July 2026 capability statement, and the facility-clearance posture ("performed on customer premises") from the same document. The registered street address is a principal's home and is not published.

## 2026-11-08 | Development is in scope; advise or build, never both for one organization
Owner decision: the site need not be limited to consulting. The headline now reads "advice and engineering", a fifth capability covers applied research and development, and the conflict-of-interest item states the rule. Two research projects supplied by the Owner are described under Selected work within the limits their write-ups allow.

## 2026-11-08 | Research described without numbers; the paper under review mentioned only generically
Owner decision: publish no numbers from the three research projects; describe the dark-vessel and SAR work freely otherwise; mention the trajectory model without specifics. Applied to the page, the PDF, the facts register and the skills inventory. The trajectory model has one generic case note with no name, venue, numbers or architecture detail.

## 2026-11-08 | Capability statement becomes two pages
Maintainer decision. With five competencies, five experience entries and two bios, one page would have needed type under 8 points. Page one stands alone (competencies, differentiators, company data, contact); page two carries experience and principals. CI now checks for exactly two pages.

## 2026-11-08 | No phone number on the site
Owner decision. Email is the only published contact channel. The number removed from the page, the PDF, the structured data and the CI check.

## 2026-11-08 | Sponsor agency stays unnamed; employers generic for now; FastSAR linked
Owner decisions. The public site keeps "an Intelligence Community agency" rather than naming the sponsor. Current employers are described generically until the Owner confirms outside-activity rules. FastSAR is linked to its GitHub repository, PyPI package and arXiv preprint, and described as submitted to IEEE TGRS. Counts in the bios stay.

## 2026-11-08 | Dollar figures only when loosely rounded
Owner rule. No exact dollar figures anywhere public; rounded magnitudes such as "over two hundred million" are allowed. Applied to Paul's bio: program funding "over ten million dollars a year" and a follow-on contract ceiling "above two hundred million dollars". Research results stay number-free.

## 2026-11-08 | Employers named; email moved to info@manifold-llc.com
Owner decisions. Naming Penn State ARL and SAIC in the bios is fine, so the names are restored. The mailbox info@manifold-llc.com exists, so every published address moved to it (page, PDF, 404, security.txt, form fallback, JSON-LD, CI check). The feature branch is to be deleted once its last changes are merged.

## 2026-11-08 | Published address precedes the mailbox
Owner decision. info@manifold-llc.com stays on the site while the Owner adds manifold-llc.com as a Workspace domain alias. The maintainer had switched the address on a misread of "exists"; the Owner chose to keep it rather than revert.

## 2026-11-08 | Contact form delivery through Web3Forms
Owner set up the account under info@manifold-llc.com on the free plan and supplied the public access key. The key is in the page by design; the service's own docs say so.

## 2026-11-08 | Commits are authored by the Owner's named person with no tooling trailers
Owner instruction.

## 2026-11-08 | Founder-centric wording removed so the site survives hiring
Owner decision: the firm intends to grow, so the page and PDF no longer say that the two founding principals do all the work. Operational claims now read "senior practitioners", "everyone at the firm", "the practitioner who scopes an engagement does the work". The founders are still named in the Principals block, the JSON-LD and the PDF, and past work is still attributed to them ("led by the people who founded Manifold"). The clearance line now says "everyone at the firm"; change it the day someone uncleared joins.

## 2026-11-08 | Review fixes applied
Owner instruction to fix the adversarial review findings. The town in Luke's bio became "Northern Virginia" so the unnamed sponsor cannot be inferred. "No conflicts of interest" gained the sentence that the firm does not pursue work at an organization where a member serves as a trusted agent or evaluator; the Owner should strike it if it is not a commitment the firm will keep. The approach section now says the founders also hold positions at Penn State ARL and SAIC. The capabilities intro now says the delivery half of Secure generative AI is building. The share image was regenerated with the current headline. The capability statement now carries Past performance on page one, Research and Principals on page two, a Contract vehicles row, live links, and Author metadata set by `scripts/pdf-metadata.py`. A case-note index was added at the top of Selected work. The FastSAR magnitudes ("orders of magnitude", "in seconds", "a fraction of a cent") were kept as loosely rounded under the Owner's dollar rule.

## 2026-11-09 | A one-page overview alongside the capability statement
Owner asked whether the capability statement was also the slick sheet and chose to have one built. The overview is a separate one-page PDF for capture teams and conference tables; the capability statement stays the plain federal document. On the Owner's instruction the overview is centred on the advisory and SETA role (strategy, acquisition support, compute and cost, assessment, secure generative AI, training) with an acquisition-cycle diagram, and the research projects are left to the site and the capability statement. The foundation-model credential is stated generally, as the Owner asked: inventor and lead of several advanced foundation models developed for the U.S. government. Graphics are generated (the manifold drawing, the diagram, a QR code). Same wording rules as the site: no research numbers, no sponsor name.

## 2026-11-09 | Opening rewritten in the Intelligence Community's own terms
Owner decision, prompted by a colleague's note that the opening read generically. The headline now leads with Intelligence Community program offices and "people who have sat on the government's side of the table"; the lead names trusted agents, SETA engineers, source-selection and BAA panels, the front office and the high side. The same opening is on the share image, the overview and the capability statement, shortened where space required. Insider terms that would imply a facility clearance (ICD 503, SCIF, SAP) are deliberately absent. The hero headline size was reduced to fit the longer line.

## 2026-11-09 | No handling instructions for visitors
Owner decision. The approach item that told visitors to keep CUI and procurement-sensitive material out of the site and email, and the same sentence in the contact aside, were removed as talking down to the reader. The item now states the facts only: everyone is cleared, there is no facility clearance, classified work happens on customer premises.

## 2026-11-09 | Bios in the past tense
Owner decision. The founders plan to leave their positions at Penn State ARL and SAIC once the firm wins a contract, so the bios describe those roles as experience ("led", "served") rather than current jobs, and the sentence disclosing current employment under How we work is removed. The employers are still named.

## 2026-11-09 | Facility clearance not mentioned
Owner decision. The site, capability statement and overview no longer say that Manifold holds no facility clearance or that classified work happens on customer premises. The clearance item says only that everyone holds TS/SCI with CI polygraph. The fact stays in the facts register for use in conversation.

## 2026-11-09 | Principal photos from the old site's photograph
Owner instruction. The old site's images/pic01.jpg (uploaded 2026-05-18) is a photograph of the two founders. Each was cropped to a 4:5 portrait (`assets/img/principal-left.jpg`, `assets/img/principal-right.jpg`) and placed beside the bios, shown in greyscale to match the page. The earlier decision note that "no photography of people is used because none depicts staff" was wrong about this one image. The Owner confirmed the photograph shows Luke on the left and Paul on the right; the crops are assigned accordingly. The full photograph was briefly added to the Company section and removed on the Owner's instruction the same day.

## 2026-11-09 | The manifold drawing teaches a lesson
Owner instruction: make the manifold interactive and teach a lesson about AI with it. The hero figure is now the same surface drawn live on a canvas, turnable by drag or arrow keys, with four steps: data lies on a curved surface; up close the surface is flat, which is why models interpolate well; far away it bends, which is why extrapolation fails with full confidence; some inputs are off the surface entirely, which is why scoring on unseen data from the real operating environment matters. No dependencies, no third-party scripts, still image kept for visitors without JavaScript, animation skipped when the visitor prefers reduced motion.

## 2026-11-09 | Lesson step 2 zooms; no third-person talk about sponsors
Owner questions. Every step now has its own camera (turn and zoom), "Up close" zooming in on the highlighted sample so the surface visibly flattens. The five pill buttons were replaced, at the Owner's request, by a previous/next stepper with arrows that also answer the left and right keys; the text beneath cross-fades. Shift with the arrow keys turns the surface for keyboard users. The step-4 sentence "before the sponsor does" was cut: sponsors read this site, and the page should not talk about them in the third person as people to get ahead of. Descriptive uses of "sponsor" (a sponsor's portfolio, sponsor staff, a sponsor we also advise) stay.

## 2026-11-09 | Asset links carry content hashes
Maintainer decision after the Owner's phone showed the previous lesson script with the new stylesheet. GitHub Pages caches for ten minutes and cannot be configured, so every CSS and JS link is stamped with a short content hash by `scripts/stamp.py`, and CI fails when the stamps are stale.

## 2026-11-09 | The off-surface point sits away from the samples
Owner question: does an out-of-distribution point belong so close to the samples? Off the manifold is about leaving the surface, not distance along it, so a corrupted input can sit above well-sampled data. But the drawing is clearer when both are true, so the point now floats above the unsampled far corner, and the text says "nowhere near the samples either".

## 2026-11-09 | The opening step and the definition of a manifold
Owner wording, after several drafts: "A manifold is a mathematical term for a smooth surface of any dimension, and the idea is central to understanding AI. Press the arrow to find out why." The Company section pairs "The name comes from geometry" with the same definition. The line "Most programs look fine from inside any one office" is struck everywhere as unclear.

## 2026-11-09 | Extrapolation is shown where there is no data
Owner question: why would a model guess badly where it has nearby samples? It would not. The samples now cover only part of the surface, the third step is titled "Beyond the data", and its flat guess runs from the sample into the unsampled part, with a line showing where it came from. The text says "beyond the samples".

## 2026-11-09 | Step 4 shows an input inside the data but off the surface
Owner suggestion. With step 3 now showing a point on the surface beyond the data, step 4 shows the complementary case: a point lifted off the surface directly above the sampled cluster, standing for sensor drift, pipeline changes and corrupted inputs that arrive looking ordinary. The text says nothing about them looks far away.

## 2026-11-09 | A closing step for the lesson
Owner choice among three options, then revised: the picture shows everything at once (dimmed samples, a dashed outline where the data ends, the flat guess beyond it with its gap, the input off the surface), and the text reads: "It is easy, inside an AI program, to see only the patch you stand on, and the patch is flat. Seeing the curve takes someone who can see outside it. That is what Manifold does, as independent advisors or as the team doing the research and development." It ends with a link to the contact form.

## 2026-11-09 | Copy revision from the Owner's edited Word document
Owner edits, returned in a Word copy of every passage on the site and applied verbatim apart from punctuation the Owner asked to have corrected. "Customer" replaces "sponsor" throughout. New headline ("Independent AI/ML guidance for Intelligence Community program offices, grounded in firsthand experience supporting government acquisition and mission decisions") and a new lead paragraph that names the Department of War alongside the Intelligence Community and states the advise-or-build rule as "a strict separation between the two for each customer". The conflict-of-interest item is now two sentences; the referral-fee sentence and the trusted-agent sentence leave the page, while the two PDFs keep "no vendor fees". Rules 2 to 5 under How we work are reworded and the engagement-length sentence is gone. Case note 6 and three lesson steps are rewritten. Luke's bio describes the ground-system work as requirements and vendor-portfolio management and drops the Northern Virginia sentence. The maintainer carried the headline to the PDFs, the share image and the link-preview title; carried the approach, clearance and bio changes into the overview and capability statement where the same sentences appear; and changed "classified at Controlled Unclassified Information" to "marked as", since CUI is unclassified by definition. The Owner may strike that last change. The capability statement's print stylesheet was tightened so the longer lead still fits on two pages.

## 2026-11-09 | Selected work becomes cards with expandable case notes
Owner and co-founder found the Work section too much text. Each case note is now a card with an animated line drawing, a one-sentence summary and a native details toggle holding the full text exactly as last edited. Summaries follow the standing rules: no research numbers, the vessel-movement model stated generically, no customer names. FastSAR's card carries its GitHub, PyPI and arXiv links up front because they are the checkable proof.

## 2026-11-09 | Capabilities and bios shortened the same way
Owner said to keep going after the Work cards. Capabilities became an accordion list (first sentence visible, remainder and deliverables one click away, text unchanged). Bios show a one-sentence summary drawn from the full bio, the credentials line, and a toggle for the full text. The capability statement PDF still carries everything in full.

## 2026-11-09 | The site leans into AI
Owner decision: the firm sells AI expertise, so the page should not open its services by suggesting the customer may not need AI. "Not every mission needs a foundation model", "Sometimes the answer is not to build it ... not a preference for AI" and the overview's "where they do not yet" are replaced with statements about putting foundation models to work and matching the AI approach to the mission. The honest-advisor point survives in "when buying is smarter than building" and in "we say plainly what each will take to build and to run".

## 2026-11-09 | Fixes from the review of the two PDFs
Owner said to fix the defects found in the review. Applied: absolute logo link and clickable contact details on the capability statement; "Contracting" row without "None yet", in line with the earlier decision not to advertise what the firm lacks; the overview's diagram inlined for fonts, its chip row fitted to the margin, its footer address unbroken, and a plural corrected. Left for the Owner to decide: DoW or DoD, the past-or-present tense of the founders' roles, the empty space on page two of the capability statement, and whether the overview should mention research and development.

## 2026-11-09 | DoW, tense, page two, and R&D on the overview
Owner decisions on the four open points from the PDF review. (1) DoW is the term; the one DoD on the site, inside a guide's name in the structured data, was reworded to "Impact Level 4 and 5 cloud environments". (2) Both founders are still at Penn State ARL and SAIC and will leave when the firm wins work, so "former" is not true today; the overview says "Trusted-agent and SETA experience", which holds before and after. Bios stay in the past tense as decided earlier. (3) Maintainer recommendation accepted in advance: page two of the capability statement gains a Typical deliverables list and the acquisition-cycle diagram. (4) Left to the maintainer: the overview gains an applied research and development row so it matches the site's "Advise or Build".

## 2026-11-11 | Footer statement removed; document links tagged
Owner decision. The footer no longer states that the site sets no cookies and runs no analytics or third-party scripts; this supersedes the 2026-11-08 entry that introduced the statement. The page itself is unchanged: it still loads no third-party script and sets no cookie. Links in the capability statement and the overview, and the overview's QR code, now carry a source tag.

## 2026-11-11 | Site served through Cloudflare
Owner decision. Traffic to manifold-llc.com and www now passes through Cloudflare's proxy, with a Worker on the route that passes requests through unchanged and keeps request statistics. The Owner approved the DNS change and switching off Bot Fight Mode and Email Address Obfuscation, which would otherwise inject code into the pages. Verified on the day: sixteen representative files byte-identical before and after, the 404 page still returns 404, no cookies set, no script added, no console errors. Hosting stays on GitHub Pages and the publishing flow is unchanged.

## 2026-12-14 | Motion, and the lesson moved out of the hero
Owner instruction, after sending a short video of ten interface-animation tips: keep improving the site, be creative, more of a wow factor ("you have my approval to be creative and impress me"). Applied from the video where it fits: press feedback on buttons, a shake on invalid form fields, panels that open at a steady pace, steps that slide in the direction of travel, movement by transform, the header's colours switched in one frame, and a drawing that keeps its speed when thrown and resists past its limits. The video's tooltip tip does not apply; the site has no tooltips. Maintainer decisions under that instruction: the six-step lesson moved from two arrow buttons under the hero drawing to its own section driven by scrolling, with the Owner's wording kept (the first sentence of "Data" and of "Up close" became those steps' headings, and "Press the arrow to find out why" was dropped with the arrows); the six small drawings on the work cards were removed, as the earlier review of design tells had recommended; the first two paragraphs of About Manifold became a large statement. No other copy changed. The earlier dislike of 3D parallax stands; nothing here moves with the pointer.

## 2026-12-14 | One set of colours, the name explained once, one step to a swipe
Owner feedback on the change above, the same day: "It is clunky. We don't need the why manifold several times. I don't love the color changes. When you scroll with your thumb on the phone you go through more than one stage per scroll." Done in response. The name: the link under the hero drawing and the About sentence "The name comes from geometry. A manifold is a smooth surface of any dimension." were removed at the Owner's instruction, leaving the lesson as the one place the name is explained. Colours: the lesson moved from a dark band onto the white page; the header no longer changes colour anywhere; dark bands no longer arrive as rounded panels; the About statement no longer fills in word by word. This supersedes "the header's colours switched in one frame" in the entry above. Maintainer reading, flagged to the Owner: How we work stays the one dark band, as it was before the motion change. Phone: one swipe moves the lesson one step. No other copy changed. Later the same day the Owner added: "We don't need the grab the surface and turn it as it's own thing." Maintainer reading: the label over the hero drawing was removed everywhere, and in the one-column layout (phones) the hero drawing itself was left out, because there it stood as a separate block directly above the lesson, which shows the same surface. On wider screens it remains the hero image.

## 2026-12-14 | One navy, no dark band
Owner feedback after the change above: "The color needs to be nice. The random harass changes to blue are a lot. Please consult an agent who is an expert", then "Look at it like an art director". Maintainer reading: "harass" is "harsh". An art-direction review of the colours was commissioned and its recommendation applied. The How we work band, the last full-width navy block, is gone: the section is on the white page with a hairline above each point. This supersedes "How we work stays the one dark band" in the entry above. Navy is one value, the logo's `#142133`, used only for the logo, buttons, the header marker and the drawing; text links are `#1d4b8b`; nothing else on the page is blue. Alternatives the review tried and set aside: the band as an inset rounded panel (still a full screen of navy on a phone), a graphite band (the same hard cut, unrelated to the logo), buttons in the link blue (more blue, not less), headings in navy (turns every headline blue). No copy changed. The print pages are unchanged.

## 2026-12-14 | Art-direction pass on the whole site
Owner instruction: "I want an art director to look at the entire site not just the colors". A second review covered layout, type, spacing, every section and motion, on phone and desktop. Its diagnosis: the site said everything at the same volume and put almost everything in the same rounded box, and on a phone the first screen was a headline and eleven lines of paragraph with no button. Applied: the hero's first sentence leads with the button straight after it; all five header links fit a phone; boxes only on things that open; How we work as a ruled list; one statement sentence in About; five sizes of small text where there were sixteen; a faster arrival; a lesson heading that holds still on wide screens. Maintainer decisions, flagged to the Owner: the hero paragraph is split after its first sentence with the button between the two parts, and the About paragraph beginning "We started the firm" is set at reading size; in both the Owner's words are unchanged. Not applied: the review's suggestion to set headings in the logo navy, because the Owner had objected to blue and the colour review above tried and rejected it; and removing the logo animation's glint, because the animation matches the brand animation. Left for the Owner: shortening the hero paragraph to one sentence; dropping repeated facts (Reach us under the hero, Location in the contact details, the footer line about the form); larger founder photos, which need originals of at least 900 by 1125 pixels; one figure from the FastSAR paper in its case note. The print pages are unchanged.

## 2026-12-14 | The five open points from the art-direction review
The review left five points for the Owner. Owner instruction: "Do it all". (1) The hero is one sentence, the first of the Owner's paragraph; the other three sentences moved word for word to About Manifold. The first of them repeats part of the statement above it ("a Virginia small business founded by two practitioners"); it was kept because the Owner's copy is not cut without the Owner, and the overlap was reported. (2) Repeats removed: "Reach us" under the hero, the Location row beside the contact form and the footer line about Web3Forms. "Eastern time" went with the Location row and is no longer on the page. (3) Founder photographs are larger, but only by a fifth: the two files are 360 by 450 pixels, cut at full scale from a 960 by 720 photograph, and no larger original was found in the repository history or the company Drive. (4) The FastSAR case note carries a radar image, copied from the FastSAR repository (`docs/images/hero_panama.jpg`). The software and the image are the Owner's; the radar data is Umbra's open data. The credit under it reads "SAR data (c) 2023 Umbra Lab, Inc., CC BY 4.0"; that wording follows what third parties report of Umbra's terms, because Umbra's own pages could not be reached from the maintainer's environment. Pending Owner confirmation against Umbra's licence. (5) Headings and strong text are the logo's navy, `#142133`. Maintainer decisions made with it: the greys were shifted slightly cool to sit with the navy; the three facts moved into the hero's text column, because with one sentence the text was much shorter than the drawing and the button dropped to the bottom edge of a laptop screen; the colour rule of the entry "One navy, no dark band" now reads "navy fills only on things that can be pressed, and navy ink for headings".

## 2026-12-14 | The lesson on touch screens is swiped sideways
Owner report from an iPhone: "The scrolling though the manifold explanation does not work on mobile. It just stays at the first image unless i scroll a very specific way. I see the scroll bar moving too". Cause, as far as it can be established without an iPhone to test on: the phone version (entry "One set of colours, the name explained once, one step to a swipe") read each swipe itself and moved the page a step. That needs touch events for every swipe and needs the browser to stand aside, and Safari on iOS gives neither while a flick is still gliding, so the lesson stayed held on its first step while the page ran on behind it. The maintainer's tests ran in a Chromium phone emulation, which does not behave that way, and passed. Maintainer decision, pending Owner confirmation: on touch screens the script no longer touches scrolling at all. The steps are a sideways row with CSS scroll snapping, one step to a swipe, with arrow buttons; the step on show is read from that row's position. This keeps the Owner's earlier requirement (one swipe, one step) and cannot stick, at the cost of changing the gesture from down to sideways. The alternative that keeps the gesture, steps that follow the page as it scrolls down, cannot hold a hard flick to one step; it was offered to the Owner. This supersedes the phone half of the earlier entry. Not tested on a real iPhone.
