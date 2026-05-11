import { tool } from "ai";
import { z } from "zod";

type TavilyResult = {
  title: string;
  url: string;
  content: string;
  score?: number;
};

type TavilyResponse = {
  answer?: string;
  results: TavilyResult[];
};

export const webSearch = tool({
  description:
    "Search the web for current, real-time, or recent information. Use this when the user asks about events, prices, statistics, or anything that may have changed recently.",
  parameters: z.object({
    query: z
      .string()
      .min(1)
      .max(400)
      .describe("The search query, phrased like a question or keywords."),
    maxResults: z
      .number()
      .int()
      .min(1)
      .max(10)
      .default(5)
      .describe("How many results to return (1-10)."),
  }),
  async execute({ query, maxResults }) {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      throw new Error(
        "Web search is not configured: TAVILY_API_KEY env var is missing.",
      );
    }

    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: maxResults,
        search_depth: "basic",
        include_answer: true,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Tavily search failed (${res.status}): ${body.slice(0, 200)}`);
    }

    const data = (await res.json()) as TavilyResponse;
    return {
      answer: data.answer ?? null,
      results: data.results.map((r) => ({
        title: r.title,
        url: r.url,
        snippet: r.content,
      })),
    };
  },
});
