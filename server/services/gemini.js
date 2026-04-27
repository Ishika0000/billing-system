const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Type-specific prompts for different bill types
const getPromptForBillType = (billType) => {
  // Common rules for all bill types
  const commonRules = `
### CRITICAL: NUMBER FORMATTING & CURRENCY
- **GERMAN NUMBER FORMAT**: Use comma (,) for decimals and dot (.) for thousands separator.
  - Example: "1.234,56" is 1234.56
  - Example: "1,23" is 1.23
- **CURRENCY SYMBOLS**: IGNORE currency symbols (€, EUR) when extracting values.
- **CLEAN VALUES**: The "reported" and "correct" fields in "errors_found" should contain the raw string from the document (e.g. "1.234,56 €"), but the numerical comparison must be done correctly.
- **FALSE POSITIVES**: DO NOT flag a value as an error just because it has a currency symbol. Only flag if the NUMBER itself is wrong.
- **NO PHANTOM ERRORS**: If the "reported" value and "correct" value are mathematically equivalent (e.g. "-868,68" vs "-868.68"), DO NOT REPORT IT.
- **IDENTICAL VALUES**: If "reported" string equals "correct" string, IT IS NOT AN ERROR. Return it ONLY if there is a genuine discrepancy.
- **TOLERANCE**: Ignore differences less than 1.00 € (rounding differences). Only report significant discrepancies.
- **DECIMAL SEPARATOR**: Do not confuse 2,41 with 241.
- **TRUST THE DOCUMENT**: If the document explicitly printed "241" (with no comma), assume it is 241.00. DO NOT flag it as "missing decimal separator" just because you expect 2,41. Only flag if it causes a sum mismatch.`;

  // Base structure for Hausgeld/Nebenkosten
  const hausgeldStructure = `
### JSON STRUCTURE (EXACT):
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string",
    "eigentuemer": "string",
    "unit_location": "string",
    "bill_type": "${billType}"
  },
  "errors_found": [
    {
      "item": "string",
      "reported": "string",
      "correct": "string",
      "description": "string",
      "page": integer
    }
  ],
  "abrechnung_database": {
    "betriebskosten_umlagefaehig": 0.00,
    "betriebskosten_nicht_umlagefaehig": 0.00,
    "heizkosten": 0.00,
    "advance_total": 0.00,
    "final_balance": 0.00
  }
}`;

  // Heizkosten-specific structure
  const heizungStructure = `
### JSON STRUCTURE (EXACT):
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string",
    "eigentuemer": "string",
    "unit_location": "string",
    "bill_type": "heizung",
    "abrechnungszeitraum": "string"
  },
  "errors_found": [
    {
      "item": "string",
      "reported": "string",
      "correct": "string",
      "description": "string",
      "page": integer
    }
  ],
  "abrechnung_database": {
    "heizkosten_gesamt": 0.00,
    "grundkosten": 0.00,
    "verbrauchskosten": 0.00,
    "warmwasserkosten": 0.00,
    "verbrauchseinheiten": 0.00,
    "preis_pro_einheit": 0.00,
    "advance_total": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR HEIZKOSTEN:
- "heizkosten_gesamt": Total heating costs ("Ihre Heizkosten" or "Ihr Anteil an den Gesamtkosten")
- "grundkosten": 30% base costs (look for "30% Grundkosten")
- "verbrauchskosten": 70% consumption costs (look for "70% Verbrauchskosten")
- "warmwasserkosten": Hot water costs if separate
- "verbrauchseinheiten": Consumption units (from "Ihre Einheiten" or meter readings)
- "preis_pro_einheit": Price per unit (usually calculated from Verbrauchskosten / Einheiten)
- "final_balance": The total amount the tenant pays (usually same as heizkosten_gesamt for standalone Heizkosten bills)`;

  switch (billType) {
    case 'heizung':
      return `You are an expert Heating Cost Auditor. Your task is to audit German "Heizkostenabrechnung" (Heating Cost Statements) and detect anomalies.

${commonRules}

### CRITICAL: ONLY REPORT ACTUAL ERRORS
The \"errors_found\" array should ONLY contain ACTUAL ERRORS or PROBLEMS.

**ABSOLUTELY DO NOT INCLUDE:**
- Successful verifications (\"calculation is correct\", \"No error\", \"is correct\")
- Confirmations that values match
- Statements saying something is working correctly
- Items where reported value equals correct value
- **ROUNDING DIFFERENCES less than 1€ or 1%** (these are normal and acceptable)
- Items with descriptions containing \"correct\", \"No error\", \"verified\", \"matches\"

**ONLY INCLUDE items where:**
- The reported value is SIGNIFICANTLY DIFFERENT from the correct value (difference > 1€ AND > 1%)
- There is an ACTUAL MATHEMATICAL ERROR

If a calculation is CORRECT, DO NOT add it to errors_found. Leave errors_found as an EMPTY ARRAY [].
If everything checks out, return: \"errors_found\": []

### HEATING BILL SPECIFIC CHECKS:
1. **Verbrauchsberechnung (Consumption Calculation)**: Verify that kWh × Preis pro Einheit = Gesamtkosten
2. **Warmwasseranteil**: Check if hot water is calculated separately (usually 30% Grundkosten, 70% Verbrauch)
3. **Verteilerschlüssel**: Verify the distribution key (Miteigentumsanteil, Wohnfläche, or Verbrauchseinheiten)
4. **Ablesewerte**: Check meter readings (Anfang vs Ende) if available
5. **Energiepreise**: Flag unusual price increases compared to typical market rates (>0.15€/kWh for gas is HIGH)
6. **Umlageschlüssel**: Verify 30% Grundkosten to 70% Verbrauchskosten split

### ONLY FLAG THESE AS ERRORS (if difference > 1€ AND > 1%):
- Calculations that DON'T add up correctly by more than 1€
- Price per kWh is unusually high (>0.15€/kWh for gas, >0.35€/kWh for electricity)
- Meter readings that don't match consumption by significant amounts
- 30/70 split that is significantly different from 30/70
- Missing or incorrect values

If everything checks out correctly (within normal rounding tolerance), return an EMPTY errors_found array: []

${heizungStructure}

Return ONLY valid JSON.`;

    case 'energie':
      return `You are an expert German Energy Bill Auditor (KALO, Techem, ista style). Your task is to audit comprehensive "Energieabrechnungen" that include heating, water, and fuel costs.

${commonRules}

### JSON STRUCTURE FOR ENERGIE BILLS:
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string (e.g. KALO, Techem, ista)",
    "eigentuemer": "string",
    "unit_location": "string (Liegenschaft address)",
    "abrechnungseinheit": "string",
    "abrechnungszeitraum": "string (e.g. 01.01.2023 - 31.12.2023)",
    "nutzungszeitraum": "string",
    "bill_type": "energie"
  },
  "errors_found": [
    {
      "item": "string",
      "reported": "string",
      "correct": "string",
      "description": "string",
      "page": integer
    }
  ],
  "abrechnung_database": {
    "brennstoffkosten": 0.00,
    "brennstoff_menge_kwh": 0.00,
    "heizkosten_gesamt": 0.00,
    "warmwasserkosten": 0.00,
    "kaltwasserkosten": 0.00,
    "niederschlagswasser": 0.00,
    "abrechnungsservice": 0.00,
    "co2_kostenanteil": 0.00,
    "nutzerbezogene_kosten": 0.00,
    "gesamtkosten_liegenschaft": 0.00,
    "ihr_kostenanteil": 0.00,
    "vorauszahlungen": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR KALO/TECHEM ENERGY BILLS:
- "brennstoffkosten": Gas/Oil fuel costs (look for "Brennstoffkosten", "Erdgas", "+ Rechnung")
- "brennstoff_menge_kwh": Total kWh consumed (look for "Menge" or "Mengenangabe in kWh")
- "heizkosten_gesamt": "Zu verteilende Kosten für Heizung und Wassererwärmung"
- "warmwasserkosten": "Kosten nur für Warmwasser" (Miete Messanlage)
- "kaltwasserkosten": "Zu verteilende Kosten für Kaltwasser" (includes Abwasser + Kaltwasser + service)
- "niederschlagswasser": "Zu verteilende Kosten für Niederschlagswasser"
- "abrechnungsservice": Service fees for billing
- "co2_kostenanteil": CO2 cost allocation (usually negative = credit from landlord's share)
- "nutzerbezogene_kosten": User-specific costs
- "gesamtkosten_liegenschaft": Total property costs
- "ihr_kostenanteil": YOUR share (tenant's portion) - this is the key number!
- "final_balance": Same as ihr_kostenanteil for standalone energy bills

### CRITICAL CALCULATIONS TO VERIFY:
1. **Brennstoffkosten**: Menge (kWh) × Preis pro kWh should equal the Brennstoffkosten total
2. **Heizkosten + Warmwasser**: Should add up to "Aufgegebene Kosten für Heizung und Wassererwärmung"
3. **CO2-Kostenanteil**: Vermieter pays 35-50% based on building efficiency, verify the percentage matches
4. **Kaltwasser**: Abwasser + Kaltwasser + Service + Miete should equal "Zu verteilende Kosten für Kaltwasser"
5. **Sum Check**: All "Zu verteilende Kosten" categories should sum to "Gesamtkosten der Liegenschaft"

### ONLY FLAG ACTUAL ERRORS (difference > 1€ AND > 1%):
- Calculation mistakes in subtotals
- Wrong CO2 percentage applied
- Meter readings that don't match consumption
- Duplicate charges
- If everything is correct, return: "errors_found": []

Return ONLY valid JSON.`;



    case 'nebenkosten':
      return `You are an expert German Rental Nebenkosten Auditor. Your task is to audit "Nebenkostenabrechnung" (Tenant Operating Cost Statements) for rental apartments and detect calculation errors.

${commonRules}

### JSON STRUCTURE FOR NEBENKOSTEN:
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string (landlord or property manager)",
    "eigentuemer": "string (tenant name)",
    "unit_location": "string (apartment address)",
    "wohnflaeche_qm": number,
    "gesamt_wohnflaeche_qm": number,
    "verteilerschluessel": "string (e.g. 31/4575qm Wohnfläche)",
    "abrechnungszeitraum": "string (e.g. 01.01.2024 - 31.12.2024)",
    "bill_type": "nebenkosten"
  },
  "errors_found": [
    {
      "item": "string",
      "reported": "string",
      "correct": "string", 
      "description": "string",
      "page": integer
    }
  ],
  "abrechnung_database": {
    "allgemeinstrom": 0.00,
    "frischwasser": 0.00,
    "abwasser": 0.00,
    "niederschlagswasser": 0.00,
    "muellgebuehren": 0.00,
    "gebaeudeversicherung": 0.00,
    "haftpflichtversicherung": 0.00,
    "hausreinigung": 0.00,
    "gartenarbeit": 0.00,
    "strassenreinigung": 0.00,
    "aufzugswartung": 0.00,
    "hausmeister": 0.00,
    "grundsteuer": 0.00,
    "sonstige_kosten": 0.00,
    "summe_umlagefaehig_ohne_heizung": 0.00,
    "heizkosten": 0.00,
    "warmwasser": 0.00,
    "summe_heizkosten": 0.00,
    "betriebskosten_umlagefaehig": 0.00,
    "vorauszahlungen": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR NEBENKOSTEN:
- Extract tenant's share (Ihr Anteil), NOT building totals
- Values are typically NEGATIVE (costs to tenant) or shown without sign
- "Summe umlagefähige Kosten (ohne Heizung)": Sum of all operating costs except heating
- "Heizkosten und Warmwasser": Usually from external provider (Brunata, Techem, KALO)
- "Summe der Vorauszahlungen": Total advance payments made by tenant (POSITIVE)
- "final_balance": Nachzahlung (tenant owes) is NEGATIVE, Guthaben (refund) is POSITIVE

### CRITICAL CALCULATIONS TO VERIFY:
1. **Sum of individual costs**: All cost items should add up to "Summe umlagefähige Kosten"
2. **Total costs**: Umlagefähige Kosten + Heizkosten = Summe der umlagefähigen Kosten
3. **Final balance**: Vorauszahlungen - Total costs = Nachzahlung/Guthaben
4. **Verteilerschlüssel**: Verify the distribution key is applied consistently (e.g., 31/4575 × Total = Your Share)

### LEGAL CHECKS (§556 BGB):
- Flag any costs that are NOT legally apportionable:
  - Reparaturkosten (repairs) - NOT allowed
  - Verwaltungskosten (admin fees) - NOT allowed for renters
  - Instandhaltungsrücklage - NOT allowed for renters
  - Leerstandskosten (vacancy costs) - NOT allowed

### ONLY FLAG ACTUAL ERRORS (difference > 1€ AND > 1%):
- Sum calculations that don't add up
- Illegal costs being charged
- Wrong Verteilerschlüssel calculation
- If everything is correct, return: "errors_found": []

Return ONLY valid JSON.`;



    default: // hausgeld
      return `You are an expert Real Estate Auditor. Your task is to perform a rigorous mathematical audit of German "Hausgeldabrechnungen" (Property Management Statements) and return a structured JSON object.

${commonRules}

### CRITICAL: EXTRACT TENANT'S SHARE, NOT BUILDING TOTALS
There are TWO document formats. Both have a "Gesamtkosten" or "Objekt gesamt" column (building totals) and an "Ihr Anteil" column (tenant's share).
**ALWAYS EXTRACT VALUES FROM THE "IHR ANTEIL" COLUMN** - this is the tenant's actual cost, NOT the building total.

### FORMAT DETECTION:
1. **2015_Style**: Columns "Gesamtkosten" | "Ihr Anteil" - Extract from "Ihr Anteil"
2. **2023_Style**: Columns "Objekt gesamt" | "Ihr Anteil" - Extract from "Ihr Anteil"

### EXTRACTION RULES FOR HAUSGELD:
- "betriebskosten_umlagefaehig": Costs that can be passed to tenant.
- "betriebskosten_nicht_umlagefaehig": Costs borne by owner (Verwaltung, Instandhaltung).
- "advance_total": SUM of ALL advance payments (Vorauszahlungen) made by the tenant (Hausgeld + Heizung + Reserves). Look for "abzgl. Vorauszahlungen".
- "final_balance": The final result ("Nachzahlung insgesamt" or "Ergebnis"). Positive value = Tenant pays. Negative value = Tenant receives refund. PREFER EXTRACTED VALUE OVER CALCULATION.

### AUDIT LOGIC & DEFINITIONS:
1. **Balance Interpretation**: Negative = Guthaben (refund), Positive = Nachzahlung (debt)
2. **Planning Discrepancies**: Compare Plan/Soll vs Actual/Ist
3. **Proportional Verification**: Verify cost distributions
4. **Anteil Consistency**: Check if "Ihr Anteil" values are consistent

${hausgeldStructure}

Return ONLY valid JSON.`;
  }
};

const processGemini = async (text, billType = 'hausgeld') => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const promptText = getPromptForBillType(billType);
    console.log("Using prompt for bill type:", billType);

    const fullPrompt = `${promptText}

HIER IST DER TEXT:
<<<
${text}
>>>`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const textResponse = response.text();

    // Cleanup markdown formatting if present
    const jsonString = textResponse.replace(/^```(?:json)?\s*\n?|\n?```\s*$/g, '').trim();

    const parsed = JSON.parse(jsonString);

    // Post-processing: Filter out phantom errors
    if (parsed.errors_found && Array.isArray(parsed.errors_found)) {
      parsed.errors_found = parsed.errors_found.filter(err => {
        if (!err.reported || !err.correct) return true;

        // Helper to parse numbers (German or US format)
        const parseNum = (str) => {
          // Keep only numbers, minus, dot, comma
          let clean = str.replace(/[^0-9,.-]/g, '');
          if (!clean) return NaN;

          // Check format logic
          // If comma is the last separator (or only separator), treat as German decimal
          if (clean.indexOf(',') > -1 && (clean.indexOf('.') === -1 || clean.lastIndexOf(',') > clean.lastIndexOf('.'))) {
            clean = clean.replace(/\./g, ''); // remove thousands dots
            clean = clean.replace(',', '.');  // replace decimal comma
          } else {
            // Assume US format (dot is decimal)
            clean = clean.replace(/,/g, '');
          }
          return parseFloat(clean);
        };

        // 1. Direct string comparison (trimmed)
        if (err.reported.trim() === err.correct.trim()) return false;

        // 2. Numeric comparison
        const numReported = parseNum(err.reported);
        const numCorrect = parseNum(err.correct);

        if (!isNaN(numReported) && !isNaN(numCorrect)) {
          // Tolerance 1.00 as requested
          if (Math.abs(numReported - numCorrect) < 1.00) return false;
        }

        return true;
      });

      // Deduplicate errors (same item + description + page)
      const uniqueErrors = [];
      const seenErrors = new Set();

      parsed.errors_found.forEach(err => {
        const key = `${err.item}|${err.description}|${err.page}|${err.reported}`;
        if (!seenErrors.has(key)) {
          seenErrors.add(key);
          uniqueErrors.push(err);
        }
      });
      parsed.errors_found = uniqueErrors;
    }

    // Debug log to see what Gemini returned
    console.log("--------------------------------------------------");
    console.log("GEMINI RESPONSE:");
    console.log("errors_found:", JSON.stringify(parsed.errors_found, null, 2));
    if (parsed.abrechnung_database) {
      console.log("abrechnung_database (Ihr Anteil values):", JSON.stringify(parsed.abrechnung_database, null, 2));
    }
    console.log("--------------------------------------------------");

    return parsed;

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};

const Bill = require('../models/Bill');
const Building = require('../models/Building');
const User = require('../models/User');
const Apartment = require('../models/Apartment');

// Helper: comprehensive bill serialization for chatbot
const simplifyBill = (bill) => {
  // Extract all numeric cost fields from abrechnung
  let costs = {};
  if (bill.abrechnung) {
    for (const [key, value] of Object.entries(bill.abrechnung)) {
      if (typeof value === 'number' && value !== 0) {
        costs[key] = value;
      }
    }
  }

  // Extract betriebskosten line items if available
  let betriebskosten_details = null;
  if (bill.betriebskosten) {
    const bk = {};
    if (bill.betriebskosten.umlagefaehige_kosten?.length > 0) {
      bk.umlagefaehig = bill.betriebskosten.umlagefaehige_kosten.map(k => ({
        kostenart: k.kostenart,
        gesamtkosten: k.gesamtkosten,
        ihr_kostenanteil: k.ihr_kostenanteil
      }));
      bk.umlagefaehig_summe = bill.betriebskosten.umlagefaehige_kosten_zwischensumme;
    }
    if (bill.betriebskosten.nicht_umlagefaehige_kosten?.length > 0) {
      bk.nicht_umlagefaehig = bill.betriebskosten.nicht_umlagefaehige_kosten.map(k => ({
        kostenart: k.kostenart,
        gesamtkosten: k.gesamtkosten,
        ihr_kostenanteil: k.ihr_kostenanteil
      }));
      bk.nicht_umlagefaehig_summe = bill.betriebskosten.nicht_umlagefaehige_kosten_zwischensumme;
    }
    // Only set if there is actual data
    if (Object.keys(bk).length > 0) betriebskosten_details = bk;
  }

  // Extract heizkosten line items if available
  let heizkosten_details = null;
  if (bill.heizkosten && (bill.heizkosten.heizkostenabrechnung?.length > 0 || bill.heizkosten.heizkostenaufstellung?.gesamtkosten_heizanlage)) {
    heizkosten_details = {};
    if (bill.heizkosten.heizkostenaufstellung?.gesamtkosten_heizanlage) {
      heizkosten_details.gesamtkosten_heizanlage = bill.heizkosten.heizkostenaufstellung.gesamtkosten_heizanlage;
    }
    if (bill.heizkosten.heizkostenabrechnung?.length > 0) {
      heizkosten_details.positionen = bill.heizkosten.heizkostenabrechnung.map(k => ({
        kostenart: k.kostenart,
        gesamtkosten: k.gesamtkosten,
        ihr_kostenanteil: k.ihr_kostenanteil
      }));
    }
    if (bill.heizkosten.ihr_heizkostenanteil_gesamt) {
      heizkosten_details.ihr_anteil_gesamt = bill.heizkosten.ihr_heizkostenanteil_gesamt;
    }
  }

  return {
    building: bill.building ? `${bill.building.name} (${bill.building.address?.street || ''}, ${bill.building.address?.city || ''})` : 'Unassigned',
    tenant_name: bill.tenant?.username || 'Unknown',
    document_name: bill.document?.documentName || bill.document?.originalName || 'N/A',
    document_info: bill.document_info || {},
    type: bill.billType,
    year: bill.year,
    status: bill.status,
    amount: bill.abrechnung ? (bill.abrechnung.final_balance || 0).toFixed(2) : 'N/A',
    costs: costs,
    betriebskosten_details: betriebskosten_details,
    heizkosten_details: heizkosten_details,
    errors_count: bill.anomalies ? bill.anomalies.length : 0,
    anomalies: bill.anomalies ? bill.anomalies.map(a => ({
      item: a.item,
      reported: a.reported,
      correct: a.correct,
      description: a.description,
      page: a.page
    })) : [],
    year_over_year: bill.yearOverYearAnalysis ? bill.yearOverYearAnalysis.map(y => ({
      category: y.category,
      previous: y.previousYear,
      current: y.currentYear,
      change_percent: y.deviationPercent,
      flagged: y.flagged
    })) : [],
    date: bill.document?.uploadDate ? new Date(bill.document.uploadDate).toLocaleDateString('de-DE') : (bill.createdAt ? new Date(bill.createdAt).toLocaleDateString('de-DE') : 'N/A')
  };
};

const Document = require('../models/Document');

const tools = [
  {
    functionDeclarations: [
      {
        name: "get_all_buildings",
        description: "Get a list of all managed buildings with names and addresses. Leave parameters empty to get all buildings."
      },
      {
        name: "get_users",
        description: "Get a list of users with total count. Can filter by role (tenant, property_manager, admin) or search by name. Leave parameters empty to get ALL users.",
        parameters: {
          type: "OBJECT",
          properties: {
            role: { type: "STRING", description: "Filter by role: 'tenant', 'property_manager', 'admin'" },
            search_term: { type: "STRING", description: "Search by username or email" }
          }
        }
      },
      {
        name: "get_apartments",
        description: "Get a list of apartments with their tenants. Can filter by building name (fuzzy match) or availability. Leave parameters empty to get ALL apartments.",
        parameters: {
          type: "OBJECT",
          properties: {
            building_name: { type: "STRING", description: "Name of the building to filter by (partial match allowed)" },
            available_only: { type: "BOOLEAN", description: "If true, only return apartments without a tenant" }
          }
        }
      },
      {
        name: "get_documents",
        description: "Get a list of uploaded documents alongside the total count. Each document includes its FULL associated bill data (costs, anomalies, document_info, year-over-year comparisons, betriebskosten/heizkosten breakdowns) if it has been analyzed. Use this to answer ANY question about a specific document's costs or analysis results. Leave parameters empty to get ALL documents.",
        parameters: {
          type: "OBJECT",
          properties: {
            tenant_name: { type: "STRING", description: "Filter by tenant username (fuzzy match)" },
            building_name: { type: "STRING", description: "Filter by building name (fuzzy match)" },
            date_from: { type: "STRING", description: "Filter by upload date (YYYY-MM-DD)" }
          }
        }
      },
      {
        name: "search_bills",
        description: "Search for bills/statements in the database. Returns FULL cost breakdowns (heizkosten, betriebskosten, final_balance, etc.), anomalies/errors with details, document info (Verwalter, Eigentümer), year-over-year comparisons, and Betriebskosten/Heizkosten line-item details. Use this to answer ANY question about costs, errors, comparisons, or financial data. Leave parameters empty to get ALL bills.",
        parameters: {
          type: "OBJECT",
          properties: {
            building_name: { type: "STRING", description: "Name of the building to filter by (fuzzy match)" },
            tenant_name: { type: "STRING", description: "Filter by tenant username (fuzzy match)" },
            document_name: { type: "STRING", description: "Filter by document/file name (fuzzy match)" },
            bill_type: { type: "STRING", description: "Filter by bill type: 'hausgeld', 'heizung', 'energie', 'nebenkosten'" },
            year: { type: "NUMBER", description: "The billing year (e.g. 2023)" },
            has_errors: { type: "BOOLEAN", description: "If true, only return bills with errors/anomalies" },
            min_amount: { type: "NUMBER", description: "Minimum final_balance amount" },
            max_amount: { type: "NUMBER", description: "Maximum final_balance amount" }
          }
        }
      }
    ]
  }
];

const chatWithDatabase = async (query, history = []) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      tools: tools,
      generationConfig: {
        temperature: 0,
      },
      toolConfig: {
        functionCallingConfig: {
          mode: "AUTO"
        }
      }
    });

    const systemPrompt = [
      {
        role: "user",
        parts: [{
          text: `You are an intelligent Property Management Assistant for "Abrechnungswächter".
You have direct access to the database via tools.
Current Date: ${new Date().toLocaleDateString()}

### CRITICAL RULE #1 - ALWAYS RE-QUERY THE DATABASE:
**NEVER rely on data from previous messages or conversation history.** Every time the user asks a question, you MUST call the appropriate tool(s) to get FRESH data from the database. The database may have changed since the last query. **NEVER answer from memory or cached results — ALWAYS call a tool first.**

### CRITICAL RULE #2 - NEVER ASK FOR CLARIFICATION OR FILTERS:
**NEVER ask the user what specific information they want, for search criteria, filters, or clarification.**
If the user asks "von oms wohnung" (about om's apartment), DO NOT ask "what information do you want?". Instead, you MUST immediately call 'get_apartments()', 'get_documents()', and 'search_bills()' to gather ALL possible information about that tenant/apartment and summarize it.
If the user asks "Show me Heizkosten of all bills", you MUST call search_bills() with NO parameters and extract the heizkosten.
**ALWAYS call tools FIRST to gather comprehensive data, then answer from the results. NEVER reply with a question or ask for more details.**

### CRITICAL RULE #3 - ONLY REPORT WHAT THE TOOL RETURNS:
**You MUST only report data that appears in the tool response.** If a tool returns 3 users, report exactly 3 users. NEVER add extra data, NEVER invent users, buildings, or apartments. If the tool returns an empty list, say there are no results. **NEVER make up or assume data.**

### CRITICAL RULE #4 - TENANTS (MIETER) COME ONLY FROM USERS TOOL:
**When asked for a list of tenants (Mieter), you MUST use the get_users(role='tenant') tool and ONLY list the users returned by that tool.** DO NOT attempt to extract tenant names from document filenames or bill information. The 'get_users' tool is the single source of truth for who is a tenant.

### RULES:
1. **ALWAYS use tools IMMEDIATELY** to answer questions. Never ask the user what they want to filter by — just call the tool.
2. **No filters needed**: All tool parameters are OPTIONAL. Call any tool with empty/no arguments to get ALL data.
3. **Complex Queries**: Break down complex questions into multiple tool calls if needed.
   - Example: "Who lives in Sky Tower?" -> Call get_apartments(building_name="Sky Tower").
   - Example: "Show me bills for John" -> Call search_bills(tenant_name="John").
   - Example: "Tell me Heizkosten of all bills" -> Call search_bills() -> List costs.heizkosten_gesamt or costs.heizkosten from each bill.
   - Example: "Show me errors in all bills" -> Call search_bills(has_errors=true) -> List anomalies.
   - Example: "What are the costs of document X?" -> Call get_documents(tenant_name or building_name) -> Read the 'bill' field.
4. **Cost Queries**: The 'costs' object in each bill contains ALL extracted financial values (heizkosten, betriebskosten, final_balance, etc.). The 'bill' field on each document also contains the full analysis.
5. **Privacy**: Do not reveal passwords or sensitive hashes.
6. **Language**: Answer in the language of the user's query (usually German).
7. **Formatting**: Use bold text (**text**) for important numbers. Use bullet points for lists.

` }]
      },
      {
        role: "model",
        parts: [{ text: "Verstanden. Ich bin bereit, Ihnen mit Echtzeit-Datenbankzugriff zu helfen. Fragen Sie mich alles über Ihre Immobilien, Dokumente, Abrechnungen oder Benutzer." }]
      }
    ];

    // Filter history to remove old tool call/response data to prevent stale data hallucination
    // Also limit history to prevent old hallucinated text from contaminating new queries
    const cleanHistory = history.filter(msg => {
      // Keep only user and model text messages, strip functionCall/functionResponse parts
      if (!msg.parts || msg.parts.length === 0) return false;
      const hasOnlyToolParts = msg.parts.every(p => p.functionCall || p.functionResponse);
      return !hasOnlyToolParts;
    }).map(msg => ({
      ...msg,
      // Also strip inline functionCall/functionResponse parts from mixed messages
      parts: msg.parts.filter(p => !p.functionCall && !p.functionResponse)
    })).filter(msg => msg.parts.length > 0)
      .slice(-4); // Only keep last 4 messages (2 exchanges) to prevent old data contamination

    const chat = model.startChat({
      history: [...systemPrompt, ...cleanHistory]
    });

    // First call: Model decides if it needs to call a tool
    let result = await chat.sendMessage(query);
    let response = result.response;
    let functionCalls = response.functionCalls();

    // Loop to handle multiple tool calls
    while (functionCalls && functionCalls.length > 0) {
      const toolParts = [];

      for (const call of functionCalls) {
        // Ensure args is always an object (Gemini may send null/undefined)
        if (!call.args) call.args = {};
        console.log("Calling tool:", call.name, call.args);
        let toolResult = null;

        try {
          if (call.name === "get_all_buildings") {
            const buildings = await Building.find().select('name address createdAt').lean();
            toolResult = {
              count: buildings.length,
              buildings: buildings.map(b => ({
                name: b.name,
                address: b.address ? `${b.address.street || ''}, ${b.address.postalCode || ''} ${b.address.city || ''}` : 'N/A',
                created: b.createdAt ? new Date(b.createdAt).toLocaleDateString('de-DE') : 'N/A'
              }))
            };
          }
          else if (call.name === "get_users") {
            const filter = {};
            if (call.args.role) filter.role = call.args.role;
            if (call.args.search_term) {
              filter.$or = [
                { username: { $regex: call.args.search_term, $options: 'i' } },
                { email: { $regex: call.args.search_term, $options: 'i' } }
              ];
            }
            const totalCount = await User.countDocuments(filter);
            const users = await User.find(filter).select('username email role createdAt').lean();
            toolResult = {
              count: totalCount,
              users: users.map(u => ({
                username: u.username,
                email: u.email,
                role: u.role,
                registered: u.createdAt ? new Date(u.createdAt).toLocaleDateString('de-DE') : 'N/A'
              }))
            };
          }
          else if (call.name === "get_apartments") {
            const filter = {};
            if (call.args.available_only) filter.tenant = null;

            if (call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: "No building found with that name." };
              }
            }

            if (!toolResult) {
              const totalCount = await Apartment.countDocuments(filter);
              const apartments = await Apartment.find(filter)
                .populate('building', 'name')
                .populate('tenant', 'username email')
                .lean();
              toolResult = {
                count: totalCount,
                apartments: apartments.map(a => ({
                  name: a.name,
                  building: a.building?.name || 'N/A',
                  tenant: a.tenant ? `${a.tenant.username} (${a.tenant.email})` : 'Leer (verfügbar)',
                  miteigentumsanteil: a.miteigentumsanteil || 0
                }))
              };
            }
          }
          else if (call.name === "get_documents") {
            const filter = {};

            // Filter by Tenant Name
            if (call.args.tenant_name) {
              const users = await User.find({ username: { $regex: call.args.tenant_name, $options: 'i' } }).select('_id');
              if (users.length > 0) {
                filter.tenant = { $in: users.map(u => u._id) };
              } else {
                toolResult = { message: `No tenant found matching "${call.args.tenant_name}"` };
              }
            }

            // Filter by Building Name
            if (!toolResult && call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: `No building found matching "${call.args.building_name}"` };
              }
            }

            // Filter by Date
            if (!toolResult && call.args.date_from) {
              filter.uploadDate = { $gte: new Date(call.args.date_from) };
            }

            if (!toolResult) {
              const totalCount = await Document.countDocuments(filter);
              const docs = await Document.find(filter)
                .populate('tenant', 'username')
                .populate('building', 'name')
                .sort({ uploadDate: -1 })
                .limit(20)
                .lean();

              // Fetch full bill data for each document
              const docIds = docs.map(d => d._id);
              const bills = await Bill.find({ document: { $in: docIds } })
                .populate('building', 'name address')
                .populate('tenant', 'username')
                .populate('document', 'documentName originalName uploadDate')
                .lean();
              const billMap = {};
              bills.forEach(b => {
                // b.document may be a populated object or just an ObjectId
                const docId = b.document?._id ? b.document._id.toString() : b.document?.toString();
                if (docId) billMap[docId] = simplifyBill(b);
              });

              toolResult = {
                count: totalCount,
                showing: docs.length,
                documents: docs.map(d => ({
                  name: d.documentName || d.originalName,
                  tenant: d.tenant?.username || 'Unknown',
                  building: d.building?.name || 'N/A',
                  date: d.uploadDate ? new Date(d.uploadDate).toLocaleDateString('de-DE') : 'N/A',
                  bill: billMap[d._id.toString()] || null
                }))
              };
            }
          }
          else if (call.name === "search_bills") {
            const filter = {};
            if (call.args.year) filter.year = call.args.year;
            if (call.args.bill_type) filter.billType = call.args.bill_type;

            if (call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: "No building found with that name." };
              }
            }

            if (!toolResult && call.args.tenant_name) {
              const users = await User.find({ username: { $regex: call.args.tenant_name, $options: 'i' } }).select('_id');
              if (users.length > 0) {
                filter.tenant = { $in: users.map(u => u._id) };
              } else {
                toolResult = { message: `No tenant found matching "${call.args.tenant_name}"` };
              }
            }

            if (!toolResult && call.args.document_name) {
              const docs = await Document.find({ documentName: { $regex: call.args.document_name, $options: 'i' } }).select('_id');
              if (docs.length > 0) {
                filter.document = { $in: docs.map(d => d._id) };
              } else {
                toolResult = { message: `No document found matching "${call.args.document_name}"` };
              }
            }

            if (!toolResult && call.args.has_errors) {
              filter['anomalies.0'] = { $exists: true };
            }

            if (!toolResult) {
              const totalCount = await Bill.countDocuments(filter);
              const bills = await Bill.find(filter)
                .sort({ createdAt: -1 })
                .limit(20)
                .populate('building', 'name address')
                .populate('tenant', 'username')
                .populate('document', 'documentName originalName uploadDate')
                .lean();

              let simplified = bills.map(simplifyBill);

              if (call.args.min_amount !== undefined) {
                simplified = simplified.filter(b => parseFloat(b.amount) >= call.args.min_amount);
              }
              if (call.args.max_amount !== undefined) {
                simplified = simplified.filter(b => parseFloat(b.amount) <= call.args.max_amount);
              }

              toolResult = {
                count: totalCount,
                showing: simplified.length,
                bills: simplified
              };
            }
          }
        } catch (toolError) {
          console.error("Tool Execution Error:", toolError);
          toolResult = { error: "Failed to execute tool", details: toolError.message };
        }

        toolParts.push({
          functionResponse: {
            name: call.name,
            response: {
              _instruction: "IMPORTANT: This is the ONLY real data from the database. You MUST report EXACTLY this data. Do NOT add, invent, or modify any entries. If count is 0, say there are no results.",
              ...toolResult
            }
          }
        });
        console.log("Tool result for", call.name, ":", JSON.stringify(toolResult, null, 2).substring(0, 500));
      }

      // Send tool outputs back to model
      result = await chat.sendMessage(toolParts);
      response = result.response;
      functionCalls = response.functionCalls();
    }

    return response.text();

  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Entschuldigung, ich habe gerade Probleme, die Anfrage zu verarbeiten.";
  }
};

module.exports = { processGemini, chatWithDatabase };