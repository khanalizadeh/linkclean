const fs = require("node:fs");
const { cleanUrl } = require("./clean-url.cjs");

const original = Buffer.from(fs.readFileSync(0, "ascii"), "base64").toString("utf8");
const cleaned = cleanUrl(original);
if (cleaned !== original) process.stdout.write(Buffer.from(cleaned, "utf8").toString("base64"));
