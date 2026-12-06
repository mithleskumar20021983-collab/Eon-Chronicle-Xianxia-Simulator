import { WorldState, Region, WorldEvent } from "../types";

export async function generateLoreForRegion(region: Region, worldState: WorldState): Promise<string | null> {
  try {
    const res = await fetch('/api/lore/region', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ region, worldState }),
    });

    if (!res.ok) {
      console.warn("API error:", res.status);
      return null;
    }

    const data = await res.json();
    return data.text || null;
  } catch (error) {
    console.error("Error generating region lore:", error);
    return null;
  }
}

export async function generateLoreForEvent(event: WorldEvent, worldState: WorldState): Promise<string | null> {
  try {
    const res = await fetch('/api/lore/event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ event, worldState }),
    });

    if (!res.ok) {
      console.warn("API error:", res.status);
      return null;
    }

    const data = await res.json();
    return data.text || null;
  } catch (error) {
    console.error("Error generating event lore:", error);
    return null;
  }
}

