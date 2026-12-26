// Run before pushing: node scripts/check-repo.mjs
// Read-only. Prints file names and reasons, never the secret itself.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
const envFile = (file) => /(^|\/)\.env(\.(?!example$)[^/]*)?$/.test(file);
// only these exact example values are accepted
const placeholder = /^(PASSWORD|<[^>]*>|generate_[a-z_]+|your[_-][a-z_-]+)$/i;

// everything git would upload: tracked files plus new files that are not ignored
const files = [...new Set(git("ls-files", "-z", "--cached", "--others", "--exclude-standard"))];
const problems = new Set();

for (const file of files) {
  if (/(^|\/)(node_modules|backups)\//.test(file)) problems.add(`${file.split("/").slice(0, 2).join("/")}: must not be committed`);
  else if (envFile(file)) problems.add(`${file}: .env file must not be committed`);
  else if (existsSync(file) && !/\.(png|jpe?g|webp|gif|ico|woff2?)$/i.test(file)) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/mongodb(?:\+srv)?:\/\/[^\s"'`:/@]+:([^\s"'`@]+)@/g)) {
      if (!placeholder.test(match[1])) problems.add(`${file}: database connection string with a password`);
    }
    if (/\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}/.test(text)) problems.add(`${file}: password hash`);
    for (const match of text.matchAll(/^\s*(JWT_SECRET|ADMIN_PASSWORD|ADMIN_PASSWORD_HASH)\s*=\s*(\S+)/gm)) {
      if (!placeholder.test(match[2])) problems.add(`${file}: a value for ${match[1]}`);
    }
  }
}

// a .env committed earlier stays in the history even after it is deleted
for (const line of git("log", "--all", "--name-only", "--pretty=format:", "-z")) {
  const file = line.trim();
  if (envFile(file)) problems.add(`${file}: found in old commits. Change those passwords and secrets.`);
}

for (const needed of [".gitignore", "README.md", "backend/.env.example", "backend/package.json", "frontend/package.json"]) {
  if (!files.includes(needed)) problems.add(`${needed}: missing from the repository`);
}

console.log(`Checked ${files.length} files.`);
if (problems.size) {
  console.log([...problems].map((p) => `  PROBLEM  ${p}`).join("\n"));
  process.exit(1);
}
console.log("No problems found.");