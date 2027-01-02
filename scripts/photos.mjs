// Switches on the store for order pictures (README, "Order photos"), and says whether it works.
// Part of `npm run deploy`, so that it is never forgotten; it also runs alone: npm run photos-on
// It never stops a deploy: without the store the website still works, the customer then sends
// the pictures by hand.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const project = JSON.parse(readFileSync(new URL("../.firebaserc", import.meta.url), "utf8")).projects.default;
const line = "-".repeat(64);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** What a visitor's browser gets: a ready store says that this picture does not exist. */
const works = async () => {
  try {
    const answer = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/orders/none/pictures/0`);
    return answer.status === 404 && /^Document /.test((await answer.json()).error?.message || "");
  } catch { return false; }
};
const firebase = (...words) => spawnSync("firebase", [...words, "--project", project], { stdio: "inherit", shell: process.platform === "win32" }).status === 0;

const before = await works();
// The rules go up every time, the database is made the first time (place and name are in firebase.json).
const done = firebase("deploy", "--only", "firestore");
let now = before;
for (let i = 0; i < 8 && !now; i += 1) { now = await works(); if (!now && done) await wait(8000); else if (!done) break; }

console.log(`\n${line}`);
if (now) {
  console.log("ORDER PHOTOS: ON. Every WhatsApp and email order now carries a link to its pictures.");
} else {
  console.log(`ORDER PHOTOS: STILL OFF. The website is fine, but customers must send photos by hand.

Do this once in your browser, then run:  npm run photos-on
  1. Open  https://console.firebase.google.com/project/${project}/firestore
  2. Press "Create database", keep the name (default), choose "me-central1 (Doha)".
  3. Choose "production mode" and press Create.
The page opens in your browser now.`);
  // On the owner's own computer the browser is signed in to Google already.
  const page = `https://console.firebase.google.com/project/${project}/firestore`;
  if (process.platform === "win32" && !process.env.CI) spawnSync("cmd", ["/c", "start", "", page], { stdio: "ignore" });
}
console.log(line);
