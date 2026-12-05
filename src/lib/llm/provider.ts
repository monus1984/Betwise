/**
 * Couche LLM : une interface, un fournisseur (Claude) pour l'instant.
 * Tout appel passe par ici, côté serveur uniquement. Le navigateur ne voit jamais de clé.
 */
import Anthropic from "@anthropic-ai/sdk";

export type LlmImage = { mediaType: "image/jpeg" | "image/png" | "image/webp"; base64: string };

export type ExtractCall = {
  system: string;
  user: string;
  images?: LlmImage[];
  /** Schéma JSON de la réponse attendue ; le fournisseur force une sortie conforme. */
  schema: Record<string, unknown>;
  maxTokens?: number;
};

export type ExtractResult = { json: unknown; tokensIn: number; tokensOut: number; model: string };

export type ChatTool = { name: string; description: string; input_schema: Record<string, unknown> };
export type ChatTurn = { role: "user" | "assistant"; text: string };
export type ToolTrace = { name: string; input: unknown; output: unknown; ms: number };
export type ChatCall = {
  system: string;
  history: ChatTurn[];
  tools: ChatTool[];
  /** Exécute un outil côté serveur ; le retour est envoyé tel quel au modèle (JSON). */
  run: (name: string, input: Record<string, unknown>) => Promise<unknown>;
  maxRounds?: number;
  maxTokens?: number;
};
export type ChatResult = { text: string; trace: ToolTrace[]; tokensIn: number; tokensOut: number; model: string };

export interface LlmProvider {
  extract(call: ExtractCall): Promise<ExtractResult>;
  chat(call: ChatCall): Promise<ChatResult>;
}

/** Modèle léger pour l'extraction (lecture de tickets), un plus complet pour les analyses du coach. */
const MODELS = {
  extract: process.env.LLM_MODEL_EXTRACT ?? "claude-haiku-5-5",
  analyze: process.env.LLM_MODEL_ANALYZE ?? "claude-sonnet-5-5",
};

class ClaudeProvider implements LlmProvider {
  private client: Anthropic;
  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async extract(call: ExtractCall): Promise<ExtractResult> {
    const content: Anthropic.ContentBlockParam[] = [];
    for (const img of call.images ?? []) {
      content.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.base64 } });
    }
    content.push({ type: "text", text: call.user });

    // Sortie structurée par appel d'outil : le modèle doit remplir le schéma, rien d'autre.
    const res = await this.client.messages.create({
      model: MODELS.extract,
      max_tokens: call.maxTokens ?? 2048,
      system: call.system,
      messages: [{ role: "user", content }],
      tools: [{ name: "emit", description: "Renvoie l'extraction structurée.", input_schema: call.schema as Anthropic.Tool["input_schema"] }],
      tool_choice: { type: "tool", name: "emit" },
    });
    const tool = res.content.find((c) => c.type === "tool_use");
    if (!tool || tool.type !== "tool_use") throw new Error("Le modèle n'a pas renvoyé de sortie structurée");
    return { json: tool.input, tokensIn: res.usage.input_tokens, tokensOut: res.usage.output_tokens, model: res.model };
  }

  async chat(call: ChatCall): Promise<ChatResult> {
    const messages: Anthropic.MessageParam[] = call.history.map((t) => ({ role: t.role, content: t.text }));
    const trace: ToolTrace[] = [];
    let tokensIn = 0, tokensOut = 0, model: string = MODELS.analyze;
    const rounds = call.maxRounds ?? 6;

    for (let round = 0; round <= rounds; round++) {
      const res = await this.client.messages.create({
        model: MODELS.analyze,
        max_tokens: call.maxTokens ?? 1500,
        system: call.system,
        messages,
        tools: call.tools as Anthropic.Tool[],
        // au dernier tour, plus d'outil : il doit conclure avec ce qu'il a
        tool_choice: round === rounds ? { type: "none" } : { type: "auto" },
      });
      tokensIn += res.usage.input_tokens; tokensOut += res.usage.output_tokens; model = res.model;
      const uses = res.content.filter((c): c is Anthropic.ToolUseBlock => c.type === "tool_use");
      if (res.stop_reason !== "tool_use" || uses.length === 0) {
        let text = res.content.filter((c): c is Anthropic.TextBlock => c.type === "text").map((c) => c.text).join("\n").trim();
        // Réponse vide (budget de sortie épuisé avant le texte, par exemple) : une seconde tentative, sans outil et avec plus de marge
        if (!text) {
          console.warn("llm.chat: réponse sans texte", { stop: res.stop_reason, blocs: res.content.map((c) => c.type), sortie: res.usage.output_tokens, tour: round });
          const again = await this.client.messages.create({
            model: MODELS.analyze, max_tokens: Math.max(3000, (call.maxTokens ?? 1500) * 2), system: call.system, messages,
            tools: call.tools as Anthropic.Tool[], tool_choice: { type: "none" },
          });
          tokensIn += again.usage.input_tokens; tokensOut += again.usage.output_tokens;
          text = again.content.filter((c): c is Anthropic.TextBlock => c.type === "text").map((c) => c.text).join("\n").trim();
        }
        if (!text) text = "Je n’ai pas réussi à formuler la réponse. Repose ta question, en une phrase si possible.";
        return { text, trace, tokensIn, tokensOut, model };
      }
      messages.push({ role: "assistant", content: res.content });
      const results: Anthropic.ToolResultBlockParam[] = [];
      for (const u of uses) {
        const t0 = Date.now();
        let output: unknown, isError = false;
        try { output = await call.run(u.name, (u.input ?? {}) as Record<string, unknown>); }
        catch (e) { output = { erreur: e instanceof Error ? e.message : String(e) }; isError = true; }
        trace.push({ name: u.name, input: u.input, output, ms: Date.now() - t0 });
        results.push({ type: "tool_result", tool_use_id: u.id, content: JSON.stringify(output), is_error: isError });
      }
      messages.push({ role: "user", content: results });
    }
    return { text: "Je n’ai pas pu terminer l’analyse, reformule ta question plus précisément.", trace, tokensIn, tokensOut, model };
  }
}

/**
 * OpenRouter (28/11) : même modèle Claude, facturé sur le crédit OpenRouter. API compatible OpenAI (outils = fonctions).
 */
const OR_MODELS = {
  extract: process.env.OPENROUTER_MODEL_EXTRACT ?? "anthropic/claude-haiku-5.5",
  analyze: process.env.OPENROUTER_MODEL_ANALYZE ?? "anthropic/claude-sonnet-5.5",
};
type OAMsg = { role: "system" | "user" | "assistant" | "tool"; content: unknown; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[]; tool_call_id?: string };
type OARes = { model?: string; error?: { message?: string }; usage?: { prompt_tokens?: number; completion_tokens?: number }; choices?: { message: OAMsg; finish_reason?: string }[] };

/** « … but can only afford 5387 » → 5187 (marge de 200), ou null si le crédit est trop bas pour une réponse utile (moins de 1 500). */
export function plafondPermis(message?: string): number | null {
  const n = Number(/can only afford (\d+)/.exec(message ?? "")?.[1]);
  return Number.isFinite(n) && n - 200 >= 1500 ? n - 200 : null;
}

class OpenRouterProvider implements LlmProvider {
  constructor(private key: string) {}
  private async call(body: Record<string, unknown>): Promise<OARes> {
    const envoyer = async (b: Record<string, unknown>) => {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json", "X-Title": "BETWISE" },
        body: JSON.stringify(b),
      });
      return { res, j: (await res.json()) as OARes };
    };
    let { res, j } = await envoyer(body);
    // Crédit bas (02/12) : OpenRouter refuse une demande dont le plafond de réponse dépasse ce que le crédit peut payer,
    // même si la vraie réponse serait bien plus courte. On redemande une fois avec le plafond qu'il accepte.
    const permis = res.status === 402 ? plafondPermis(j.error?.message) : null;
    if (permis !== null) ({ res, j } = await envoyer({ ...body, max_tokens: permis }));
    if (!res.ok || j.error) throw new Error(`OpenRouter ${res.status} : ${j.error?.message ?? "erreur sans détail"}`);
    return j;
  }

  async extract(call: ExtractCall): Promise<ExtractResult> {
    const content: unknown[] = (call.images ?? []).map((img) => ({ type: "image_url", image_url: { url: `data:${img.mediaType};base64,${img.base64}` } }));
    content.push({ type: "text", text: call.user });
    const j = await this.call({
      model: OR_MODELS.extract, max_tokens: call.maxTokens ?? 2048,
      messages: [{ role: "system", content: call.system }, { role: "user", content }],
      tools: [{ type: "function", function: { name: "emit", description: "Renvoie l'extraction structurée.", parameters: call.schema } }],
      tool_choice: { type: "function", function: { name: "emit" } },
    });
    const tc = j.choices?.[0]?.message.tool_calls?.[0];
    if (!tc) throw new Error("Le modèle n'a pas renvoyé de sortie structurée");
    return { json: JSON.parse(tc.function.arguments || "{}"), tokensIn: j.usage?.prompt_tokens ?? 0, tokensOut: j.usage?.completion_tokens ?? 0, model: j.model ?? OR_MODELS.extract };
  }

  async chat(call: ChatCall): Promise<ChatResult> {
    const messages: OAMsg[] = [{ role: "system", content: call.system }, ...call.history.map((t) => ({ role: t.role, content: t.text }) as OAMsg)];
    const tools = call.tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } }));
    const trace: ToolTrace[] = [];
    let tokensIn = 0, tokensOut = 0, model = OR_MODELS.analyze;
    const rounds = call.maxRounds ?? 6;
    for (let round = 0; round <= rounds; round++) {
      const j = await this.call({ model: OR_MODELS.analyze, max_tokens: call.maxTokens ?? 1500, messages, ...(round === rounds ? {} : { tools, tool_choice: "auto" }) });
      tokensIn += j.usage?.prompt_tokens ?? 0; tokensOut += j.usage?.completion_tokens ?? 0; model = j.model ?? model;
      const msg = j.choices?.[0]?.message;
      const appels = msg?.tool_calls ?? [];
      if (!msg || appels.length === 0) {
        const text = typeof msg?.content === "string" && msg.content.trim() ? msg.content.trim() : "Je n’ai pas réussi à formuler la réponse. Repose ta question, en une phrase si possible.";
        return { text, trace, tokensIn, tokensOut, model };
      }
      messages.push({ role: "assistant", content: msg.content ?? null, tool_calls: appels });
      for (const c of appels) {
        const t0 = Date.now();
        let input: Record<string, unknown> = {}, output: unknown;
        try { input = JSON.parse(c.function.arguments || "{}"); output = await call.run(c.function.name, input); }
        catch (e) { output = { erreur: e instanceof Error ? e.message : String(e) }; }
        trace.push({ name: c.function.name, input, output, ms: Date.now() - t0 });
        messages.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(output) });
      }
    }
    return { text: "Je n’ai pas pu terminer l’analyse, reformule ta question plus précisément.", trace, tokensIn, tokensOut, model };
  }
}

/**
 * Google Gemini, offre gratuite (05/12) : lecture des tickets seulement. La clé est créée par le propriétaire sur Google AI
 * Studio et rangée dans Vercel (GEMINI_API_KEY) ; elle n'apparaît jamais dans le code. En offre gratuite, Google peut
 * utiliser les contenus envoyés pour améliorer ses produits : rien d'autre que la capture du ticket n'est envoyé.
 */
const GEMINI_MODEL = process.env.GEMINI_MODEL_EXTRACT ?? "gemini-2.5-flash";
type GRes = { candidates?: { content?: { parts?: { text?: string }[] } }[]; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number }; modelVersion?: string; error?: { code?: number; message?: string } };
export class GeminiProvider implements LlmProvider {
  constructor(private key: string) {}
  async extract(call: ExtractCall): Promise<ExtractResult> {
    const parts: unknown[] = (call.images ?? []).map((img) => ({ inlineData: { mimeType: img.mediaType, data: img.base64 } }));
    parts.push({ text: call.user });
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": this.key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: call.system }] },
        contents: [{ role: "user", parts }],
        generationConfig: { responseMimeType: "application/json", responseJsonSchema: call.schema, maxOutputTokens: Math.max(call.maxTokens ?? 2048, 8192), temperature: 0 },
      }),
    });
    const j = (await res.json()) as GRes;
    if (!res.ok || j.error) throw new Error(`Gemini ${res.status} : ${j.error?.message ?? "erreur sans détail"}`);
    const texte = (j.candidates?.[0]?.content?.parts ?? []).map((x) => x.text ?? "").join("");
    if (!texte) throw new Error("Gemini n'a pas renvoyé de sortie structurée");
    return { json: JSON.parse(texte), tokensIn: j.usageMetadata?.promptTokenCount ?? 0, tokensOut: j.usageMetadata?.candidatesTokenCount ?? 0, model: j.modelVersion ?? GEMINI_MODEL };
  }
  chat(): Promise<ChatResult> { throw new Error("Gemini ne sert qu'à la lecture des tickets"); }
}

/** Lecture des tickets : Gemini (gratuit) d'abord ; en cas d'échec (quota du jour, panne, réponse illisible), le fournisseur payant prend le relais. */
class LectureGratuiteDabord implements LlmProvider {
  constructor(private gratuit: GeminiProvider, private payant: LlmProvider | null) {}
  async extract(call: ExtractCall) {
    try { return await this.gratuit.extract(call); }
    catch (e) { if (!this.payant) throw e; console.warn(`llm : lecture gratuite impossible (${e instanceof Error ? e.message.slice(0, 120) : "?"}), relais payant`); return this.payant.extract(call); }
  }
  chat(call: ChatCall) { if (!this.payant) throw new Error("Aucun fournisseur d'IA configuré pour la discussion"); return this.payant.chat(call); }
}

/** Anthropic d'abord ; s'il refuse (crédit épuisé, clé absente), OpenRouter prend le relais pour cet appel. */
const creditOuCle = (e: unknown) => /credit balance|billing|authentication|api key|401|402|403/i.test(e instanceof Error ? e.message : String(e));
class AvecRelais implements LlmProvider {
  constructor(private principal: LlmProvider | null, private relais: LlmProvider | null) {}
  private async essai<T>(f: (p: LlmProvider) => Promise<T>): Promise<T> {
    if (this.principal) {
      try { return await f(this.principal); }
      catch (e) { if (!this.relais || !creditOuCle(e)) throw e; console.warn("llm : Anthropic indisponible, relais OpenRouter"); }
    }
    if (!this.relais) throw new Error("Aucun fournisseur d'IA configuré");
    return f(this.relais);
  }
  extract(call: ExtractCall) { return this.essai((p) => p.extract(call)); }
  chat(call: ChatCall) { return this.essai((p) => p.chat(call)); }
}

let cached: LlmProvider | null = null;
export function getLlm(): LlmProvider {
  if (cached) return cached;
  const provider = process.env.LLM_PROVIDER ?? "claude";
  const a = process.env.ANTHROPIC_API_KEY, o = process.env.OPENROUTER_API_KEY;
  const g = process.env.GEMINI_API_KEY;
  let payant: LlmProvider | null;
  if (provider === "openrouter") payant = o ? new OpenRouterProvider(o) : null;
  else if (provider === "claude") payant = a || o ? new AvecRelais(a ? new ClaudeProvider(a) : null, o ? new OpenRouterProvider(o) : null) : null;
  else throw new Error(`LLM_PROVIDER inconnu : ${provider}`);
  if (g) { cached = new LectureGratuiteDabord(new GeminiProvider(g), payant); return cached; }
  if (!payant) throw new Error(provider === "openrouter" ? "OPENROUTER_API_KEY manquant" : "ANTHROPIC_API_KEY manquant");
  cached = payant;
  return cached;
}
