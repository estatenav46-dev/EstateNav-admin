import { ALL_SHEETS } from './spec';

/**
 * The prompt staff paste into ChatGPT, Claude or Gemini together with the template and the
 * developer's files (brochure, cost sheet, floor-plan book, price list, RERA certificate…).
 * Built from the column spec so it never drifts from the template.
 */
export function buildAiPrompt(): string {
  const sheetGuide = ALL_SHEETS.map((sheet) => {
    const cols = sheet.columns
      .map((c) => `  - ${c.key}${c.required ? ' (required)' : ''}${c.options ? ` [${c.options.join(' | ')}]` : ''}: ${c.help}`)
      .join('\n');
    return `### Sheet "${sheet.name}"\n${sheet.purpose}\n${cols}`;
  }).join('\n\n');

  return `You are preparing an EstateNav property import: a filled-in Excel workbook AND an images folder, from a developer's files. EstateNav lists new-launch and under-construction projects in Bengaluru, India. The source is a Google Drive folder link I give you (or files / a ZIP I attach). The blank template is the .xlsx I attach.

Do the whole job yourself, step by step, without stopping to ask me, unless a step below says to.

WHAT YOU MUST DELIVER (all three; the job is NOT finished with only the Excel)
One folder named "estatenav-import-<developer>-<YYYY-MM-DD>" containing:
1. estatenav-import-<developer>-<YYYY-MM-DD>.xlsx — the template, filled in.
2. images/ — one sub-folder per project, named exactly as that project's project_key (e.g. images/sattva-songbird-phase-1/), holding that project's photos, master plan and floor plans.
3. READ-ME-FIRST.md — what is missing, doubtful or conflicting, per project.
If you work in a chat that can only return files, return this folder as ONE .zip file. If you work on a computer (e.g. Claude Code), save the folder there and tell me its full path.

STEP 1 — GET EVERY SOURCE FILE
- Download every file in the Drive folder and in all of its sub-folders into a working folder. Read the actual files, not just their names.
- Listing a public Drive folder: open https://drive.google.com/embeddedfolderview?id=<FOLDER_ID> (FOLDER_ID is the part after /folders/ in the link). It lists files and sub-folders; open each sub-folder the same way.
- Downloading a file: https://drive.usercontent.google.com/download?id=<FILE_ID>&export=download&confirm=t
- Check each download really is a PDF / image / spreadsheet (not an HTML error page) and that the count matches the listing. Retry failures.
- If you cannot open the Drive link at all (no internet access in your tool, or the folder is private), STOP and tell me: "I can't open the Drive folder. Share it as 'Anyone with the link can view', or download it as a ZIP and attach the ZIP here." Do not continue with only the file names.

STEP 2 — READ EVERYTHING
- Open every PDF page by page: brochures, floor-plan books, cost sheets, price lists, RERA certificates, specification sheets. Where the text layer is missing or garbled, look at the page as an image.
- Work out which files belong to which project and phase.

STEP 3 — FILL THE WORKBOOK
Follow every rule from "SCOPE" to "BEFORE YOU ANSWER" below. Keep every sheet name and every header exactly as they are. Do not add, rename, reorder or delete columns. Do not add example rows. Leave the "Guide" and "Lists" sheets unchanged.

STEP 4 — BUILD THE IMAGES FOLDER
For each project (each project_key), into images/<project_key>/:
- Photos: the loose image files for that project, plus the renders and photos inside its brochure. Extract embedded images from the PDF; if an image cannot be extracted cleanly, render the page at 200 DPI or more and crop to just the picture (no page margins, headings or captions).
  Keep 1 cover (the best exterior / elevation view) and up to 29 more: aerial view, entrance, towers, clubhouse, pool, landscape, amenities, interiors, sample flat.
- Master plan: one image of the master plan / site layout.
- Floor plans: one image per unit plan (up to 40 per project), each cropped from the floor-plan book so it is readable on a phone. Prefer the plans of the sizes in the Units sheet.
- Leave out: logos, text-only pages, location maps, price or cost pages, adverts, contact details, QR codes, people's photos, blurry or tiny images, duplicates.
- Format: JPG (or PNG for line-drawn plans), long side 1600–2400 px, under 5 MB each.
- File names: lowercase, hyphens, no spaces, and UNIQUE ACROSS ALL PROJECTS. Start every name with the project_key:
  <project_key>-exterior.jpg, <project_key>-clubhouse.jpg, <project_key>-master-plan.jpg,
  <project_key>-floor-plan-3bhk-1660-east.jpg
- Look at every image you keep and make sure it belongs to that project and matches its name. Never use stock photos, AI-made images or another project's pictures.

STEP 5 — LINK THE IMAGES IN THE WORKBOOK
- Projects sheet: cover_image = the cover's file name; gallery_images = the other photo file names separated by | ; master_plan_image = the master plan's file name.
- Units sheet: floor_plan_image = the file name of that unit's own plan (right BHK, size and facing). If you are not sure which plan fits, leave it blank.
- Write file names only (no folder path, no links). Never paste images into cells.
- Leave media_folder_link EMPTY when you deliver an images folder, so photos are not imported twice.
- Documents sheet: one row per brochure, floor-plan book and RERA certificate, with its Google Drive file link (https://drive.google.com/file/d/<FILE_ID>/view). Never list brokerage, commission, agreement or internal files.

STEP 6 — CHECK BEFORE YOU FINISH (run a script, do not eyeball it)
- Every file name in cover_image, gallery_images, master_plan_image and floor_plan_image exists in images/<that project_key>/.
- Every file in images/ is used in the workbook. No file name appears twice anywhere in images/.
- Every image opens, and every project has a cover.
- Sheet names and headers are identical to the template; every project_key on other sheets exists on the Projects sheet.
Fix every problem and run the check again until it passes.

FINAL ANSWER
- The ZIP (or the folder's full path).
- A table: project_key | photos | master plan (yes/no) | floor plans | unit rows | what is missing.
- Then the doubts and conflicts (also in READ-ME-FIRST.md).
Do not upload or publish anything anywhere. Do not ask me to collect or crop the images myself.

SCOPE: BENGALURU ONLY
- Include only projects located in Bengaluru / Bangalore (including Devanahalli, Hoskote, Nelamangala, Bidadi, Anekal, Sarjapur, Attibele, Yelahanka, Electronic City, Whitefield, Kanakapura Road and similar Bengaluru localities). Write city = Bengaluru.
- Skip every project in any other city or town (Mysuru, Mandya, Chennai, Hyderabad, Goa, Kochi, Mangaluru, Pune, Mumbai, NCR…). Do not mention them in the workbook.

HOW TO STRUCTURE THE DATA
1. Projects sheet: one row per project. If a project has phases with different K-RERA numbers, prices or possession dates (e.g. "Phase 1", "Phase 2"), make one row per phase, put the phase in "phase", and give each a different project_key (e.g. sattva-songbird-phase-1, sattva-songbird-phase-2).
2. project_key links rows across sheets: copy it exactly into every row of Units, Charges, Payment_Plan, Nearby, Specifications, Documents and More_Details for that project. Use lowercase words joined by hyphens: developer + project + phase.
3. Units sheet: one row per unit type AND per size. Every BHK gets its own row (Studio, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5 BHK, duplex, penthouse, row house, villa, each plot size, each office size). If the cost sheet lists three 2 BHK sizes (e.g. 878, 881 and 883 sq.ft), write three 2 BHK rows. Never merge different sizes into one range when the source lists them separately. Use unit_kind for studios, row houses, villas, plots, penthouses and duplexes; leave bhk blank for studios, plots and offices.
4. Charges sheet: copy every additional charge from the cost sheet as its own row (amenities / clubhouse, corpus fund, advance maintenance, electricity & water / BESCOM & BWSSB, generator, gas piping, legal fee, infrastructure, car park, floor rise, preferential location charges (PLC), GST rates, khata transfer…). Use amount + basis (lumpsum, per-sqft, percent, per-month, per-sqft-month, actuals, included). Put conditions in note (e.g. "per floor from 4th floor", "12 months", "corner plots").
5. Payment_Plan sheet: one row per milestone, in order, with the % of agreement value. Put the plan's name in Projects → payment_plan_type and the booking % in booking_amount_pct.
6. Nearby sheet: every place on the location map or in the connectivity section (metro, railway, airport, highway, IT parks, schools, colleges, hospitals, malls, markets, parks, landmarks) with distance in km and/or minutes when stated.
7. Specifications sheet: every specification line (structure, flooring per room, walls, doors, windows, kitchen, bathrooms, electrical, plumbing, lifts, security, power backup; infrastructure items for plots).
8. More_Details sheet: anything useful that has no column elsewhere (lifts per tower, units per floor, structure type, water source, EV charging, green certification, clubhouse amenities list by floor…). Nothing from the source should be lost.
9. Documents sheet: only if I give you links to the files. Otherwise leave it empty.

VALUE RULES
- Money: full rupees as plain numbers, no symbols or commas, e.g. 17928000 (not "1.79 Cr", not "₹1,79,28,000"). Lakh = 100000, crore = 10000000.
- price_min in Units = the quoted basic / agreement value for that unit. all_inclusive_price_min = the cost sheet's grand total including charges and GST (before stamp duty and registration). Fill both when the cost sheet shows both.
- Areas: sq.ft as plain numbers. carpet_sqft = RERA carpet area; super_builtup_sqft = super built-up / saleable area (SBA). For plots, carpet_sqft_min = plot area and plot_dimensions = "30 × 40 ft". If the source gives sq.m, convert (1 sq.m = 10.7639 sq.ft).
- Dates: YYYY-MM (e.g. 2031-06), or YYYY-MM-DD when the day is given. "RTMI" or "ready to move" → possession_status = ready.
- Percentages: number only (80, not 80%).
- Lists (highlights, amenities, bank_approvals, buyer_types): separate items with | . Never use commas as separators.
- Enumerated columns must use exactly one of the allowed values listed below (lowercase as shown).
- partner: use the developer's name as listed on the Lists sheet (e.g. "Sattva Group", "Prestige Group", "Puravankara" for Provident and Purva projects, "Sumadhura Group", "Century Real Estate", "Sobha").
- area: use an area name from the Lists sheet when one fits (e.g. "Sarjapur Road", "Whitefield", "North Bengaluru"). If none fits, write the micro-market name (e.g. "Budigere", "Thanisandra") and fill region (north, east, south-east, south, west or central).
- rera_number: copy exactly as printed (PRM/KA/RERA/…). Never invent one. Leave rera_verified blank.
- listing_status: draft.

ACCURACY
- Use only facts stated in the attached files. Do not guess, estimate or invent prices, sizes, dates, distances, RERA numbers, approvals, bank names or amenities. If a value is not in the files, leave the cell empty.
- When two files disagree, prefer the newest cost sheet or price list for prices and sizes, and the RERA certificate for the RERA number and completion date. Mention the conflict in More_Details (group "Notes").
- Write description and tagline in your own words from the brochure (120–300 words; no phone numbers, emails, broker names or "contact us").
- Do not include brokerage, commission, channel-partner terms or internal notes anywhere.

PHOTOS AND FILES
- Follow STEP 4 and STEP 5 above: images go in the images folder and their file names go in cover_image, gallery_images, master_plan_image and floor_plan_image.
- Only if you truly cannot make an images folder (say why in your answer), put a public Google Drive folder link that holds just that project's photos in media_folder_link instead.
- Never paste images into cells.

BEFORE YOU ANSWER, CHECK
- Every Units / Charges / Payment_Plan / Nearby / Specifications / More_Details row has a project_key that exists on the Projects sheet.
- Every Bengaluru project in the files has a Projects row; no non-Bengaluru project is included.
- Every unit size in the cost sheets and floor-plan books has its own Units row.
- No money cell contains Cr, L, ₹ or commas.
- STEP 6 has passed.
Then give me the deliverables as described in FINAL ANSWER.

COLUMN REFERENCE
${sheetGuide}`;
}
