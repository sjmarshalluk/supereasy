import { config } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

config({ path: ".env.local" });
config({ path: ".env" });

const { runPipeline } = await import("./pipeline.ts");

interface CLIArgs {
  client?: string;
  skipPlaces?: boolean;
  skipVision?: boolean;
  help?: boolean;
}

function parseArgs(argv: string[]): CLIArgs {
  const args: CLIArgs = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--client" || a === "-c") {
      args.client = argv[++i];
    } else if (a === "--skip-places") {
      args.skipPlaces = true;
    } else if (a === "--skip-vision") {
      args.skipVision = true;
    } else if (a === "--help" || a === "-h") {
      args.help = true;
    } else if (!a.startsWith("--") && !args.client) {
      args.client = a;
    }
  }
  return args;
}

function printHelp(): void {
  console.log(`shmmm-designer

Usage:
  npm run generate -- --client <client-id> [--skip-places]

Options:
  --client, -c    Folder name under clients/ to generate concepts for (required)
  --skip-places   Skip the Google Places lookup; useful for testing without an API key
  --skip-vision   Skip the AI vision pass that captions images (faster, cheaper, but
                  the AI will only know images by filename)
  --help, -h      Show this message

Setup:
  1. Copy .env.example to .env and fill in ANTHROPIC_API_KEY (and GOOGLE_PLACES_API_KEY).
  2. Create clients/<id>/input.json with name, location, sections, styleKits (3 of:
     warm-editorial, modern-local, craft-rustic, premium-minimal, playful-friendly, bold-poster).
  3. Drop logos and photos together into clients/<id>/assets/ — logos are auto-detected
     by file extension (.svg) or filename keyword (logo, mark, etc.).
  4. Run: npm run generate -- --client <id>
  5. Open: output/<id>/concept-1-<kit>/index.html
     All three concepts share output/<id>/assets/ so you only manage one image folder.
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.client) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const here = fileURLToPath(import.meta.url);
  const rootDir = path.resolve(path.dirname(here), "..");

  await runPipeline({
    clientId: args.client!,
    rootDir,
    skipPlaces: args.skipPlaces,
    skipVision: args.skipVision,
  });
}

main().catch((err) => {
  console.error("\n✗ Pipeline failed:");
  console.error(err instanceof Error ? err.stack ?? err.message : err);
  process.exit(1);
});
