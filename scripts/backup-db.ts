import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

/**
 * Weekly MongoDB JSON export script for Atlas M0 (which has no automatic backups).
 * Usage:
 *   MONGODB_URI="mongodb+srv://..." node scripts/backup-db.ts
 *
 * Restoring:
 *   Use `mongoimport` per collection JSON file or a Node script calling `insertMany`.
 */
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is required.");
    process.exit(1);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outDir = path.resolve("./backups", stamp);
  await fs.mkdir(outDir, { recursive: true });

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database connection unavailable");

  const collections = await db.listCollections().toArray();
  const skip = new Set(["apicaches", "ratelimits"]);

  for (const col of collections) {
    if (skip.has(col.name)) continue;
    const docs = await db.collection(col.name).find({}).toArray();
    const outPath = path.join(outDir, `${col.name}.json`);
    await fs.writeFile(outPath, JSON.stringify(docs, null, 2), "utf8");
    console.log(`Exported ${docs.length} docs -> ${outPath}`);
  }

  await mongoose.disconnect();
  console.log(`Backup complete: ${outDir}`);
}

main().catch((err) => {
  console.error("Backup failed:", err);
  process.exit(1);
});
