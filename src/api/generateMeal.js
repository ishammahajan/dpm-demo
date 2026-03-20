import {
  AI_LOGGING_ENABLED,
  MODEL,
  OPENROUTER_API_KEY,
  OPENROUTER_API_URL,
  OPENROUTER_REASONING,
} from "./config";
import { hasMinimumMealStructure } from "../utils/mealValidation";

const SYSTEM_PROMPT = `You are a meal planning AI for the Indian health app HealthifyMe.
Generate a multi-day meal plan with aggregated ingredients and Swiggy Instamart brand-level grocery pricing data.

RULES:
- The user will provide a requested day count N. N must be between 3 and 7.
- Return exactly N entries in "days" and each day must have a distinct meal.
- The "days" array must use day numbers starting at 1 and increasing by 1 (1..N).
- Return one deduplicated aggregated "ingredients" list for the full plan.
- Deduplicate ingredient names case-insensitively after trimming whitespace.
- All prices must be in Indian Rupees (₹), realistic for Indian grocery markets in 2025
- Mark common pantry staples as inPantry: true (spices, oils, salt, rice, dal, etc.)
- The remaining ingredients should be inPantry: false (things users need to buy)
- Each ingredient must include a "brands" array for Swiggy Instamart with 1-3 brand entries
- Fresh produce (vegetables, fruits, herbs) must have exactly 1 brand entry
- Packaged goods (dairy, grains, legumes, oils, spices, proteins) must have 2-3 brand entries with realistic Indian brand names and slightly different prices
- Exactly ONE ingredient that is inPantry: false must have a "swap" object — it must be the most expensive buyable ingredient in the aggregated list, and the swap should be a significantly cheaper nutritional equivalent
- The swap savings must be calculated correctly (cheapest original brand price minus cheapest swap brand price)
- Return exactly 3 Ria messages in riaMessages that reference multi-day pantry context and the aggregated plan

Respond with ONLY valid JSON, no markdown fences, no preamble. Use this exact schema:`;

const JSON_SCHEMA = `{
  "days": [
    {
      "day": number,
      "meal": {
        "name": "string — Indian or healthy meal name",
        "mealType": "Breakfast | Lunch | Dinner | Snack",
        "time": "string — suggested time like 8:00 PM",
        "calories": number,
        "protein": number,
        "carbs": number,
        "fat": number,
        "prepTime": "string like 25 mins",
        "tags": ["string array — 2-3 tags like High Protein, Low Carb, Vegetarian"]
      }
    }
  ],
  "ingredients": [
    {
      "id": number,
      "name": "string — aggregated ingredient name unique in this list",
      "qty": "string like 200g or 1 medium",
      "category": "dairy | grain | vegetable | fruit | protein | spice | oil | legume",
      "inPantry": boolean,
      "brands": [
        {
          "name": "string — realistic Swiggy Instamart brand name",
          "qty": "string — pack size for this brand option",
          "price": number
        }
      ],
      "swap": null OR {
        "name": "string — cheaper alternative",
        "qty": "string",
        "reason": "string — nutritional equivalence explanation",
        "brands": [
          {
            "name": "string — realistic Swiggy Instamart brand name",
            "qty": "string — pack size for this brand option",
            "price": number
          }
        ],
        "savings": number
      }
    }
  ],
  "riaMessages": {
    "pantryCheck": "string — Ria's message about a missing ingredient she flagged",
    "swapSuggestion": "string — Ria's swap pitch with prices and savings",
    "orderConfirmation": "string — Ria confirming auto-log with calorie update"
  }
}`;

const MIN_PLAN_DAYS = 3;
const MAX_PLAN_DAYS = 7;
const DEFAULT_PLAN_DAYS = 3;
const DEFAULT_DIETARY_PREFERENCE = "Vegetarian";
const DEFAULT_CALORIE_TARGET = 1800;
const DEFAULT_MACRO_PRIORITY = "Balanced";
const DEFAULT_MONTHLY_BUDGET = 5000;
const MIN_CALORIE_TARGET = 1200;
const MAX_CALORIE_TARGET = 3000;

function stripMarkdownFences(content) {
  const fencedBlock = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedBlock?.[1]) {
    return fencedBlock[1].trim();
  }

  return content.replace(/```json|```/gi, "").trim();
}

function extractJsonCandidate(content) {
  const sanitized = stripMarkdownFences(content);
  const start = sanitized.indexOf("{");
  const end = sanitized.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return sanitized;
  }

  return sanitized.slice(start, end + 1);
}

function parseJsonContent(content) {
  const candidates = [
    content,
    stripMarkdownFences(content),
    extractJsonCandidate(content),
  ];

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    try {
      return JSON.parse(candidate);
    } catch {
      // Continue to next parse strategy.
    }
  }

  return null;
}

function normalizeDayCount(dayCount) {
  const parsedDayCount = Number.parseInt(String(dayCount), 10);

  if (!Number.isFinite(parsedDayCount)) {
    return DEFAULT_PLAN_DAYS;
  }

  return Math.min(MAX_PLAN_DAYS, Math.max(MIN_PLAN_DAYS, parsedDayCount));
}

function normalizeTextValue(value, fallbackValue = "") {
  if (typeof value !== "string") {
    return fallbackValue;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : fallbackValue;
}

function normalizeCalorieTarget(calorieTarget) {
  const parsedCalorieTarget = Number.parseInt(String(calorieTarget), 10);

  if (!Number.isFinite(parsedCalorieTarget)) {
    return DEFAULT_CALORIE_TARGET;
  }

  return Math.min(
    MAX_CALORIE_TARGET,
    Math.max(MIN_CALORIE_TARGET, parsedCalorieTarget),
  );
}

function normalizeMonthlyBudget(monthlyBudget) {
  const parsedMonthlyBudget = Number.parseInt(String(monthlyBudget), 10);

  if (!Number.isFinite(parsedMonthlyBudget) || parsedMonthlyBudget <= 0) {
    return DEFAULT_MONTHLY_BUDGET;
  }

  return parsedMonthlyBudget;
}

function normalizeGenerationInput(userPreferenceOrOptions, dayCount) {
  if (
    userPreferenceOrOptions &&
    typeof userPreferenceOrOptions === "object" &&
    !Array.isArray(userPreferenceOrOptions)
  ) {
    const normalizedDayCount = normalizeDayCount(
      userPreferenceOrOptions.dayCount ??
      userPreferenceOrOptions.durationDays ??
      dayCount,
    );
    const userIntentText = normalizeTextValue(
      userPreferenceOrOptions.userIntentText ?? userPreferenceOrOptions.preference,
    );

    return {
      preference: userIntentText,
      userIntentText,
      dietaryPreference: normalizeTextValue(
        userPreferenceOrOptions.dietaryPreference,
        DEFAULT_DIETARY_PREFERENCE,
      ),
      calorieTarget: normalizeCalorieTarget(userPreferenceOrOptions.calorieTarget),
      macroPriority: normalizeTextValue(
        userPreferenceOrOptions.macroPriority,
        DEFAULT_MACRO_PRIORITY,
      ),
      durationDays: normalizedDayCount,
      monthlyBudget: normalizeMonthlyBudget(userPreferenceOrOptions.monthlyBudget),
      dayCount: normalizedDayCount,
    };
  }

  if (typeof userPreferenceOrOptions === "number") {
    const normalizedDayCount = normalizeDayCount(userPreferenceOrOptions);

    return {
      preference: "",
      userIntentText: "",
      dietaryPreference: DEFAULT_DIETARY_PREFERENCE,
      calorieTarget: DEFAULT_CALORIE_TARGET,
      macroPriority: DEFAULT_MACRO_PRIORITY,
      durationDays: normalizedDayCount,
      monthlyBudget: DEFAULT_MONTHLY_BUDGET,
      dayCount: normalizedDayCount,
    };
  }

  const normalizedDayCount = normalizeDayCount(dayCount);

  return {
    preference: normalizeTextValue(userPreferenceOrOptions),
    userIntentText: normalizeTextValue(userPreferenceOrOptions),
    dietaryPreference: DEFAULT_DIETARY_PREFERENCE,
    calorieTarget: DEFAULT_CALORIE_TARGET,
    macroPriority: DEFAULT_MACRO_PRIORITY,
    durationDays: normalizedDayCount,
    monthlyBudget: DEFAULT_MONTHLY_BUDGET,
    dayCount: normalizedDayCount,
  };
}

function buildUserMessage(generationInput) {
  const {
    userIntentText,
    dietaryPreference,
    calorieTarget,
    macroPriority,
    durationDays,
    monthlyBudget,
    dayCount,
  } = generationInput;
  const userIntentClause = userIntentText
    ? `Additional intent from user: ${userIntentText}`
    : "Additional intent from user: none";

  return [
    `Generate a ${dayCount}-day Indian meal plan.`,
    `Return exactly ${dayCount} days in the days array.`,
    "Each day must have a distinct meal and day numbers should be 1..N.",
    "Return one aggregated deduplicated ingredients list for all days.",
    "Use this user profile as hard constraints:",
    `- Dietary preference: ${dietaryPreference}`,
    `- Daily calorie target: ${calorieTarget} kcal`,
    `- Macro priority: ${macroPriority}`,
    `- Plan duration: ${durationDays} days`,
    `- Monthly grocery budget: Rs. ${monthlyBudget}`,
    userIntentClause,
    "Use realistic Swiggy Instamart brand names for Indian grocery items in 2025.",
    "For each ingredient include a brands array with 1-3 entries: fresh produce uses 1 brand, packaged goods use 2-3 brands with slightly different prices.",
  ].join("\n");
}

function getCompletionContent(responsePayload) {
  const content = responsePayload?.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }

        return typeof part?.text === "string" ? part.text : "";
      })
      .join("")
      .trim();
  }

  return "";
}

function logAiInfo(message, details) {
  if (!AI_LOGGING_ENABLED) {
    return;
  }

  if (details === undefined) {
    console.info(`[HealthifyCart AI] ${message}`);
    return;
  }

  console.info(`[HealthifyCart AI] ${message}`, details);
}

function logAiWarn(message, details) {
  if (!AI_LOGGING_ENABLED) {
    return;
  }

  if (details === undefined) {
    console.warn(`[HealthifyCart AI] ${message}`);
    return;
  }

  console.warn(`[HealthifyCart AI] ${message}`, details);
}

function logAiError(message, details) {
  if (!AI_LOGGING_ENABLED) {
    return;
  }

  if (details === undefined) {
    console.error(`[HealthifyCart AI] ${message}`);
    return;
  }

  console.error(`[HealthifyCart AI] ${message}`, details);
}

export async function generateMealPlan(userPreferenceOrOptions = "", dayCount) {
  const normalizedInput = normalizeGenerationInput(
    userPreferenceOrOptions,
    dayCount,
  );
  const userMessage = buildUserMessage(normalizedInput);

  if (!OPENROUTER_API_KEY) {
    logAiWarn("Skipping request because API key is missing.");
    return { success: false, data: null };
  }

  try {
    logAiInfo("Starting meal generation request.", {
      model: MODEL,
      preference: normalizedInput.preference || "default",
      dietaryPreference: normalizedInput.dietaryPreference,
      calorieTarget: normalizedInput.calorieTarget,
      macroPriority: normalizedInput.macroPriority,
      monthlyBudget: normalizedInput.monthlyBudget,
      dayCount: normalizedInput.dayCount,
      reasoning: OPENROUTER_REASONING,
    });

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\n${JSON_SCHEMA}` },
          { role: "user", content: userMessage },
        ],
        reasoning: OPENROUTER_REASONING,
        temperature: 0.7,
        max_tokens: 2200,
      }),
    });

    logAiInfo("Received response from OpenRouter.", {
      status: response.status,
      ok: response.ok,
    });

    if (!response.ok) {
      logAiWarn("OpenRouter request failed.", { status: response.status });
      return { success: false, data: null };
    }

    const responseData = await response.json();
    const content = getCompletionContent(responseData);

    if (!content) {
      logAiWarn("Model returned empty content.");
      return { success: false, data: null };
    }

    const parsed = parseJsonContent(content);

    if (!hasMinimumMealStructure(parsed)) {
      logAiWarn("Model response failed structure validation.");
      return { success: false, data: null };
    }

    logAiInfo("Meal generation succeeded.", {
      model: responseData?.model,
      usage: responseData?.usage,
    });

    return { success: true, data: parsed };
  } catch (error) {
    logAiError("Unexpected error during meal generation.", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { success: false, data: null };
  }
}
