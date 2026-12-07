"use client";

import { WidgetAPIGuildResponse } from "~/types/widget-api";

export default function useWidgetAPI(_options: { baseURL?: string }) {
  // The local build never asks the widget API, so no server is found.
  async function getGuild(_guild: {
    id: string;
  }): Promise<WidgetAPIGuildResponse> {
    return { error: "guild not found or bot lacks access" };
  }

  return { getGuild };
}
