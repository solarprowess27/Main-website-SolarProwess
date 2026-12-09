import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();

// Register synchronous TypeScript & @/* alias resolution for Node 24 CLI execution.
module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const basePath = path.join(rootDir, specifier.slice(2));
      const candidates = [
        basePath,
        `${basePath}.ts`,
        `${basePath}.tsx`,
        path.join(basePath, "index.ts"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return {
            url: pathToFileURL(candidate).href,
            shortCircuit: true,
          };
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.join(rootDir, envFile);
  if (fs.existsSync(fullPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(fullPath);
  }
}

const { default: connectToDatabase } = await import("@/server/config/db");
const { default: User } = await import("@/server/models/User");
const { default: SolarLead } = await import("@/server/models/SolarLead");
const { default: UtmCampaign } = await import("@/server/models/UtmCampaign");

async function main() {
  const mongooseInstance = await connectToDatabase();
  const dbName = mongooseInstance.connection.name;
  console.log(`Connected to MongoDB database: ${dbName}`);

  await User.createIndexes();
  await SolarLead.createIndexes();
  await UtmCampaign.createIndexes();

  const [userIndexes, leadIndexes, utmIndexes] = await Promise.all([
    User.collection.indexes(),
    SolarLead.collection.indexes(),
    UtmCampaign.collection.indexes(),
  ]);

  console.log("users indexes:", userIndexes.map((i) => i.name));
  console.log("solar_leads indexes:", leadIndexes.map((i) => i.name));
  console.log("utm_campaigns indexes:", utmIndexes.map((i) => i.name));

  await mongooseInstance.disconnect();
}

main().catch((err) => {
  console.error("Failed to create database indexes:", err instanceof Error ? err.message : err);
  process.exit(1);
});
