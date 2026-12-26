import readline from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import { passwordError } from "../src/validators/password.js";

let muted = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!muted) process.stdout.write(chunk, encoding);
    done();
  },
});
const rl = readline.createInterface({ input: process.stdin, output, terminal: true });

function ask(question) {
  return new Promise((resolve) => {
    muted = false;
    rl.question(question, (answer) => {
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true; // hide what is typed
  });
}

const password = await ask("New admin password: ");
const again = await ask("Type it again: ");
rl.close();

if (password !== again) {
  console.error("Passwords do not match.");
  process.exit(1);
}
const problem = passwordError(password);
if (problem) {
  console.error(problem);
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH=${await bcrypt.hash(password, 12)}`);