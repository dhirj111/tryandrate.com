import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import argon2 from "argon2";

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const password = process.argv[2] ?? (await rl.question("Enter admin password: "));
    if (!password || password.length < 10) {
      console.error("Password must be at least 10 characters.");
      process.exit(1);
    }
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
    console.log("\nAdd this to your .env.local or Voroa environment variables:\n");
    console.log(`ADMIN_PASSWORD_HASH='${hash}'`);
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
