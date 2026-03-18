import { MODEL, OPENROUTER_API_KEY, OPENROUTER_API_URL } from './config'
import { hasMinimumMealStructure } from '../utils/mealValidation'

const SYSTEM_PROMPT = `You are a meal planning AI for the Indian health app HealthifyMe.
Generate a single meal plan with ingredients and grocery pricing data.

RULES:
- All prices must be in Indian Rupees (₹), realistic for Indian grocery markets in 2025
- Include 6-10 ingredients total
- Mark 3-5 common pantry staples as inPantry: true (spices, oils, salt, rice, dal, etc.)
- The remaining ingredients should be inPantry: false (things users need to buy)
- Prices must vary slightly across platforms (Blinkit, Zepto, Swiggy) — never identical
- Exactly ONE ingredient that is inPantry: false must have a "swap" object — this should be the most expensive buyable ingredient, and the swap should be a significantly cheaper nutritional equivalent
- The swap savings must be calculated correctly (cheapest platform price of original minus cheapest platform price of swap)
- Ria messages should be specific to the meal and ingredients generated

Respond with ONLY valid JSON, no markdown fences, no preamble. Use this exact schema:`

const JSON_SCHEMA = `{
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
  },
  "ingredients": [
    {
      "id": number,
      "name": "string",
      "qty": "string like 200g or 1 medium",
      "category": "dairy | grain | vegetable | fruit | protein | spice | oil | legume",
      "inPantry": boolean,
      "prices": { "blinkit": number, "zepto": number, "swiggy": number },
      "swap": null OR {
        "name": "string — cheaper alternative",
        "qty": "string",
        "reason": "string — nutritional equivalence explanation",
        "prices": { "blinkit": number, "zepto": number, "swiggy": number },
        "savings": number
      }
    }
  ],
  "riaMessages": {
    "pantryCheck": "string — Ria's message about a missing ingredient she flagged",
    "swapSuggestion": "string — Ria's swap pitch with prices and savings",
    "orderConfirmation": "string — Ria confirming auto-log with calorie update"
  }
}`

function stripMarkdownFences(content) {
  const fencedBlock = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (fencedBlock?.[1]) {
    return fencedBlock[1].trim()
  }

  return content.replace(/```json|```/gi, '').trim()
}

function extractJsonCandidate(content) {
  const sanitized = stripMarkdownFences(content)
  const start = sanitized.indexOf('{')
  const end = sanitized.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    return sanitized
  }

  return sanitized.slice(start, end + 1)
}

function parseJsonContent(content) {
  const candidates = [content, stripMarkdownFences(content), extractJsonCandidate(content)]

  for (const candidate of candidates) {
    if (!candidate) {
      continue
    }

    try {
      return JSON.parse(candidate)
    } catch {
      // Continue to next parse strategy.
    }
  }

  return null
}

function getCompletionContent(responsePayload) {
  const content = responsePayload?.choices?.[0]?.message?.content

  if (typeof content === 'string') {
    return content.trim()
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') {
          return part
        }

        return typeof part?.text === 'string' ? part.text : ''
      })
      .join('')
      .trim()
  }

  return ''
}

export async function generateMealPlan(userPreference = '') {
  const userMessage = userPreference
    ? `Generate a meal plan for: ${userPreference}`
    : 'Generate a healthy Indian dinner meal plan'

  if (!OPENROUTER_API_KEY) {
    return { success: false, data: null }
  }

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: `${SYSTEM_PROMPT}\n${JSON_SCHEMA}` },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    })

    if (!response.ok) {
      return { success: false, data: null }
    }

    const responseData = await response.json()
    const content = getCompletionContent(responseData)

    if (!content) {
      return { success: false, data: null }
    }

    const parsed = parseJsonContent(content)

    if (!hasMinimumMealStructure(parsed)) {
      return { success: false, data: null }
    }

    return { success: true, data: parsed }
  } catch {
    return { success: false, data: null }
  }
}
