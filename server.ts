import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

const BIOME_TYPES = ['Mountain', 'Forest', 'Desert', 'Ocean', 'Plains', 'Swamp'];

function generateRegionLoreProcedural(region: any, worldState: any): string {
  const name = region.name || "Unnamed Region";
  const biome = region.biome || "mystic territory";
  const qi = region.qiDensity ? region.qiDensity.toFixed(2) : '1.00';
  const resources = (region.resources || []).length > 0 ? (region.resources || []).join(", ") : "latent spirit energy";
  const era = worldState?.era || "Era of the Golden Core";
  const year = worldState?.year || "0";

  const intros = [
    `According to the ancient celestial scriptures of the ${era}, the province of ${name} has stood for uncounted epochs.`,
    `In the divine records of Year ${year}, ${name} is chronicled as a critical celestial vein-node where the mortal and immortal worlds align.`,
    `Deep within the valleys of ${name}, the natural flow of primordial spirit essence runs thick, carrying the weight of ancient ascendants.`
  ];

  const biomeDescs: Record<string, string[]> = {
    'Mountain': [
      `The sky-piercing peaks of this rugged altitude are perpetually shrouded in divine white mist, where sharp spiritual winds hone the determination of visiting practitioners.`,
      `Here, sheer vertical cliffs rise like jade swords holding up the firmament, whispering with the sword-intent of prehistoric cultivators. Earth-bound fire dragons are said to sleep directly beneath these ancient roots.`
    ],
    'Forest': [
      `Ancient spirit-wood pines tower overhead, their deep root systems absorbing the thick terrestrial energy of the earth meridians.`,
      `The dense whispering canopy filters the celestial starlight, casting pure emerald rays upon the soil where mythical spirit beasts tread silently and unseen.`
    ],
    'Desert': [
      `Endless golden sun-sands heat the air until it distorts. This heat is a sacred crucible, testing the body-tempering foundations of stray ascendants.`,
      `The scorched barren dunes hum with volatile fire-element Qi, concealing the cyclopean ruins of pre-historical grand sects.`
    ],
    'Ocean': [
      `Vibrant azure waves crash with the devastating force of spiritual tides, and the roaring sea-breeze whispers the secret water-element mantras of old ocean-deities.`,
      `Endless deep trenches of the ocean swirl with primordial dark currents, where legendary dragon leviathans are said to hibernate.`
    ],
    'Plains': [
      `Vast grasslands ripple like a calm emerald sea under an open azure sky, a peaceful cradle of terrestrial Qi.`,
      `Gentle slopes of fertile plains roll endlessly, home to wandering rogue practitioners seeking quiet meditation and alignment with the Heavenly Dao.`
    ],
    'Swamp': [
      `Toxic emerald vapors crawl across the ancient miasma mud, hiding dangerous spirit-mire pits and forgotten sinkholes.`,
      `A dark and humid wetland where stagnant water bubbles with toxic essence, concealing rare nocturnal shadow herbs which only bloom in complete darkness.`
    ]
  };

  const selectedBiomeDesc = biomeDescs[biome] ? biomeDescs[biome][Math.floor(Math.random() * biomeDescs[biome].length)] : `An exotic terrain of ${biome} stretching across coordinates (${region.coords?.x || 0}, ${region.coords?.y || 0}).`;

  const qiText = region.isSpiritVein 
    ? `At the heart of this region lies a roaring, crystallizing Spirit Vein, pulsing with a supreme Qi Density of ${qi}. This fountain of life acts as a major font of earthly essence, feeding the surrounding landscape and drawing ambitious sects to stake their territorial claims.` 
    : `The Qi Density here measures around a stable ${qi}. While not a raging geyser of spiritual power, it is a stable, pure flow suited perfectly for serene cultivation and steady gathering of local resources.`;

  const resourceText = `Wandering herb-gatherers and mining disciples frequently discover deposits of ${resources} here, which thrive under the ambient terrestrial radiation. Many major sects watch these grounds greedily, knowing that holding secure access to such items ensures their legacy for centuries.`;

  const concludingMusing = `To this day, high-level cultivators keep a close eye on ${name}. Whether it remains a tranquil sanctuary or triggers the next war of the gods is a matter dictated only by the inexorable threads of fate.`;

  return `${intros[Math.floor(Math.random() * intros.length)]}\n\n${selectedBiomeDesc}\n\n${qiText}\n\n${resourceText}\n\n${concludingMusing}`;
}

function generateEventLoreProcedural(event: any, worldState: any): string {
  const type = event.type || "Historical Encounter";
  const year = event.year || "0";
  const description = event.description || "An occurrence shook the cultivation world.";
  const scale = event.scale || "Normal";
  const era = worldState?.era || "Current Era";

  const involvedNames = (event.involvedEntities || []).map((id: string) => {
    const char = (worldState?.characters || []).find((c: any) => c.id === id);
    if (char) return `${char.name} (${char.race})`;
    const faction = (worldState?.factions || []).find((f: any) => f.id === id);
    if (faction) return `${faction.name} (Faction)`;
    return null;
  }).filter(Boolean).join(" and ") || "wandering cultivators and ancient spirits";

  const introText = `As penned in the Eternal Chronicles of the ${era}, Year ${year} witnessed a monumental pivot classified under the annals of "${type}". On this day, the gears of the cosmic wheel ground heavily against the mortal realm.`;

  const detailedBody = `The historical records describe the occurrence as follows: "${description}". The scale of this phenomenon was recorded as ${scale}, sending immediate psychic ripples through the ley lines of the earth. Cultivators across many provinces reported sudden fluctuations in their dantians, as if the world-veins themselves were shivering in response.`;

  const actorRoleText = involvedNames 
    ? `The principal figures of destiny at the center of this storm were none other than ${involvedNames}. Their actions on this day have carved deep scars into the local history, ensuring their names remain feared or revered in equal measure.` 
    : `Though many participants chose to remain veiled behind celestial illusions, the shockwaves of their clashes could be felt across kingdoms.`;

  const worldInfluence = `In the immediate aftermath, grandmaster elders from neighbor sects locked themselves in strict seclusion to calculate the heavenly secrets. Most agree that the karmic threads have been knotted in ways that will trigger future encounters for generations to come.`;

  const conclusion = `Such is the price of seeking immortality in a world where the heavens are indifferent and destiny is forged only by the sword.`;

  return `${introText}\n\n${detailedBody}\n\n${actorRoleText}\n\n${worldInfluence}\n\n${conclusion}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.post('/api/lore/region', async (req, res) => {
    const { region, worldState } = req.body;

    if (!genAI) {
      console.log("Gemini API key not configured. Using high-quality procedural generator.");
      const text = generateRegionLoreProcedural(region, worldState);
      return res.json({ text });
    }

    try {
      const prompt = `Generate a detailed and atmospheric lore entry for a specific region in a high-fantasy xianxia (cultivation) world simulation.
      
Region Details:
- Name: ${region.name}
- Biome: ${region.biome}
- Qi Density: ${region.qiDensity?.toFixed(2) || '1.0'}
- Key Resources: ${(region.resources || []).join(", ")}
- Location: (${region.coords?.x || 0}, ${region.coords?.y || 0})
- Is Spirit Vein: ${region.isSpiritVein ? "YES" : "No"}

World Context:
- Current Era: ${worldState.era}
- Year: ${worldState.year}
- Factions present in this world: ${(worldState.factions || []).map((f: any) => f.name).join(", ")}

Task:
Write a 300-500 word chronicle entry describing the hidden history, local myths, or some legendary event that occurred in this region. 
Include sensory details about the landscape and how the high qi density (or lack thereof) affects the environment. 
If this is a Spirit Vein, emphasize its importance as a font of spiritual energy and how it shapes the surrounding landscape.
Reference some of the factions or general world state where appropriate to make it feel connected.
Art style/Tone: Epic, mystical, and ancient. Use terms like "heavenly essence", "meridians of the earth", or "forbidden zones" if they fit.`;

      const response = await genAI.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ text: response.text || generateRegionLoreProcedural(region, worldState) });
    } catch (error) {
      console.error("Error generating region lore via Gemini API (falling back to procedural):", error);
      const text = generateRegionLoreProcedural(region, worldState);
      res.json({ text });
    }
  });

  app.post('/api/lore/event', async (req, res) => {
    const { event, worldState } = req.body;

    if (!genAI) {
      console.log("Gemini API key not configured. Using high-quality procedural generator.");
      const text = generateEventLoreProcedural(event, worldState);
      return res.json({ text });
    }

    try {
      const involvedNames = (event.involvedEntities || []).map((id: string) => {
        const char = (worldState.characters || []).find((c: any) => c.id === id);
        if (char) return `${char.name} (${char.race})`;
        const faction = (worldState.factions || []).find((f: any) => f.id === id);
        if (faction) return `${faction.name} (Faction)`;
        return "Unknown Entity";
      }).join(", ");

      const prompt = `Generate a detailed and immersive historical chronicle entry for an event in a xianxia (cultivation) world simulation.

Event Details:
- Year: ${event.year}
- Type: ${event.type}
- Scale: ${event.scale}
- Description: ${event.description}
- Involved Entities: ${involvedNames}
- Tags: ${(event.tags || []).join(", ")}

World Context:
- Era: ${worldState.era}
- Year: ${worldState.year}

Task:
Expand this event into a rich historical narrative of 300-500 words. 
Describe the atmosphere, the high-level dialogue (if it was a duel or diplomacy), the ripples it sent through the world, and any lasting legacy it might have left.
Speak like a grand historian of the heavens. Use evocative language that emphasizes the weight of destiny and the struggle of cultivators against the heavens.`;

      const response = await genAI.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ text: response.text || generateEventLoreProcedural(event, worldState) });
    } catch (error) {
      console.error("Error generating event lore via Gemini API (falling back to procedural):", error);
      const text = generateEventLoreProcedural(event, worldState);
      res.json({ text });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
