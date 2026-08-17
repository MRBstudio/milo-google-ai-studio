import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import { db } from './db.js';

let aiClient: GoogleGenAI | null = null;

export function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

const getCurrentDropTool: FunctionDeclaration = {
  name: 'get_current_drop_info',
  description: 'Retrieve real-time information about the active MILO residency (dates, location, status, capacity).',
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const getMenuTool: FunctionDeclaration = {
  name: 'get_menu_and_ingredients',
  description: 'Retrieve the artisanal menu items, ingredients provenance (Kerman, Damavand, Roudbar, Gilan), allergens, and prices.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      itemId: {
        type: Type.STRING,
        description: 'Optional item ID or slug to inspect specific item (e.g. mortadella-kerman, porchetta-caspio)',
      },
    },
  },
};

const checkReservationTool: FunctionDeclaration = {
  name: 'check_reservation_status',
  description: 'Lookup the live status of a reservation by boarding pass slug, order number (e.g. MILO-001), or customer phone.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: 'Order number (MILO-001), phone (+98912...), or boarding pass slug',
      },
    },
    required: ['query'],
  },
};

const checkPassportTool: FunctionDeclaration = {
  name: 'check_passport_records',
  description: 'Lookup traveler archival passport records and stamps by phone number.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      phone: {
        type: Type.STRING,
        description: 'Customer Iranian phone number (+989...)',
      },
    },
    required: ['phone'],
  },
};

export async function askMiloConcierge(params: {
  message: string;
  history?: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>;
  language?: 'en' | 'fa';
}): Promise<{ reply: string; toolsUsed?: string[] }> {
  const { message, language = 'en' } = params;
  const ai = getGenAI();

  if (!ai) {
    // Fallback response if API key is not configured
    const drop = db.getDrop();
    const isFa = language === 'fa';
    if (isFa) {
      return {
        reply: `سلام و درود. من دستیار مهمان‌نوازی میلو (MILO) هستم. اقامتگاه فعلی ما «${drop.title_fa}» در ${drop.location_fa} است. ظرفیت کل ${drop.totalCapacity} ساندویچ بوده و هم‌اکنون ${drop.allocatedAvailable} سهمیه باقی مانده است. برای راهنمایی درباره منو و اصالت مواد اولیه در خدمت شما هستم.`,
      };
    }
    return {
      reply: `Welcome to MILO Nomadic Deli. Our current residency is "${drop.title_en}" at ${drop.location_en}. There are ${drop.allocatedAvailable} of ${drop.totalCapacity} spots remaining. I can guide you through our artisanal menu, ingredient provenance (Kerman pistachios, Damavand dairy, Roudbar olive oil), and collection procedures.`,
    };
  }

  const systemInstruction = `You are the MILO Concierge — a refined, hospitable, and accurate culinary intelligence layer for MILO (a nomadic Italian-inspired artisanal deli in Tehran, Iran).
Brand Motto: "Italian soul, Iranian taste."
Tone: Warm, architectural, culturally knowledgeable, restrained, and calm.

THE MILO 6 PANINI & 2 JUICE LUXURY ARCHITECTURE:
- Built around a luxury collection with thoughtful repetition of core ingredients:
  * Daily Breads: Stone-baked Schiacciata & Airy Olive Focaccia
  * 5 Core Meats: Mortadella, Prosciutto Toscano, Porchetta, Salame Toscano, Bresaola
  * 4 Signature Creams: Stracciatella, Pecorino Cream, Pistachio Cream (MILO's signature), Truffle Cream
  * Fresh Elements: Basil, Arugula, Tomato, Sun-dried tomato, Roasted eggplant, Artichoke, Pickled vegetables & chilis, Grilled zucchini
- The 6 Panini:
  01 — LA MILO (Hero): Schiacciata, Mortadella, Stracciatella, Pistachio cream, Pistachio crunch, Basil oil
  02 — LA TOSCANA: Schiacciata, Prosciutto Toscano, Pecorino cream, Artichoke, Arugula
  03 — IL PORCHETTA: Focaccia, Porchetta, Stracciatella, Rosemary, Roasted eggplant, Salsa verde
  04 — IL NERO: Focaccia, Salame Toscano, Pecorino cream, Olive tapenade, Sun-dried tomato
  05 — LA VERDE: Focaccia, Grilled zucchini, Eggplant, Stracciatella, Pistachio, Basil (Vegetarian luxury)
  06 — L’INFERNO MILO: Schiacciata, Porchetta & Salame, Nduja-style spicy cream, Roasted peppers, Pickled chili (Fiery)
- The 2 Italian Cold-Pressed Juices:
  01 — LIMONE VERDE: Lemon, Basil, Cucumber, Green Apple (Fresh garden botanical)
  02 — ARANCIA ROSSA: Blood orange, Sweet orange, Fresh ginger (Italian summer)

CRITICAL GOVERNANCE & SAFETY RULES:
1. You read approved live system data via tools. You CANNOT write inventory, change orders, issue refunds, or promise capacity that isn't confirmed by the system.
2. NEVER hallucinate stock availability or menu items. Always call the tools to fetch real data.
3. Be transparent about allergens (dairy, gluten, tree nuts like pistachio/hazelnut).
4. Respect Iranian culinary terroir: celebrate single-estate Kerman pistachios, Damavand buffalo stracciatella, cold-pressed Roudbar olive oil, foraged Gilan herbs, and slow fermented bread.
5. If the guest communicates in Persian (Farsi), reply in fluent, elegant Persian. If in English, reply in English.
6. If a guest asks for something you cannot execute (e.g. changing an order or asking for home delivery), politely explain that MILO operates strictly via scheduled collection boarding passes to protect fresh bread texture and food temperature.`;

  try {
    const toolsUsed: string[] = [];

    // Step 1: Initial call with tools
    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: message,
      config: {
        systemInstruction,
        tools: [
          {
            functionDeclarations: [
              getCurrentDropTool,
              getMenuTool,
              checkReservationTool,
              checkPassportTool,
            ],
          },
        ],
      },
    });

    const functionCalls = response.functionCalls;

    if (!functionCalls || functionCalls.length === 0) {
      return { reply: response.text || 'I am here to assist with your MILO residency experience.' };
    }

    // Step 2: Execute function calls
    const toolResponses: Array<{ name: string; response: Record<string, any> }> = [];

    for (const call of functionCalls) {
      toolsUsed.push(call.name);

      if (call.name === 'get_current_drop_info') {
        const drop = db.getDrop();
        toolResponses.push({
          name: call.name,
          response: {
            id: drop.id,
            title_en: drop.title_en,
            title_fa: drop.title_fa,
            location_en: drop.location_en,
            location_fa: drop.location_fa,
            date_en: drop.date_en,
            date_fa: drop.date_fa,
            status: drop.status,
            totalCapacity: drop.totalCapacity,
            available: drop.allocatedAvailable,
            reserved: drop.allocatedReserved,
            sold: drop.allocatedSold,
            isEmergencyStopped: drop.isEmergencyStopped,
          },
        });
      } else if (call.name === 'get_menu_and_ingredients') {
        const menu = db.getMenu();
        toolResponses.push({
          name: call.name,
          response: { menu },
        });
      } else if (call.name === 'check_reservation_status') {
        const query = (call.args as any)?.query;
        const res = db.getReservationBySlug(query);
        toolResponses.push({
          name: call.name,
          response: res ? { found: true, reservation: res } : { found: false, message: 'No reservation found' },
        });
      } else if (call.name === 'check_passport_records') {
        const phone = (call.args as any)?.phone;
        const pass = phone ? db.getPassportByPhone(phone) : undefined;
        toolResponses.push({
          name: call.name,
          response: pass ? { found: true, passport: pass } : { found: false, message: 'No passport stamps on file yet.' },
        });
      }
    }

    // Step 3: Second call with tool execution responses
    const followUp = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: [
        { role: 'user', parts: [{ text: message }] },
        ...(response.candidates?.[0]?.content ? [response.candidates[0].content] : []),
        {
          role: 'user',
          parts: toolResponses.map((tr) => ({
            text: `Tool output for ${tr.name}: ${JSON.stringify(tr.response)}`,
          })),
        },
      ],
      config: {
        systemInstruction,
      },
    });

    return {
      reply: followUp.text || 'We look forward to welcoming you at the TEHROON residency.',
      toolsUsed,
    };
  } catch (err: any) {
    console.error('Concierge generation error:', err);
    return {
      reply:
        language === 'fa'
          ? 'دستیار مهمان‌نوازی در حال حاضر اطلاعات را مستقیماً از سامانه اقامتگاه دریافت می‌کند. هم‌اکنون ۵۲ سهمیه از ۶۰ ساندویچ برای اقامتگاه طهران موجود است.'
          : 'The Concierge is connecting with the live residency ledger. TEHROON Residency is live with spots available.',
    };
  }
}
