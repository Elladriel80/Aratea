import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createPublicClient, createTestClient, createWalletClient, http, keccak256, parseEther, toHex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { hardhat } from "viem/chains";

import { compile } from "../chain.mjs";
import { deploy } from "./deploy.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const example = join(here, "exemple-aube-2026");
const python = (...args) => spawnSync("python3", [join(here, "preuve.py"), ...args], { encoding: "utf8" });

// ---- Le dossier, vérifié par n'importe quel membre

test("l'exemple se vérifie avec Python seul", () => {
  const r = python("verifier", example);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Tout est identique/);
  assert.match(r.stdout, /117\.495 mm, 46\.40 %/);
});

test("un seul chiffre changé se voit : pluie, réglage ou résultat", () => {
  const change = (file, from, to) => {
    const dir = mkdtempSync(join(tmpdir(), "preuve-"));
    try {
      cpSync(example, dir, { recursive: true });
      const text = readFileSync(join(dir, file), "utf8");
      assert.equal(text.split(from).length, 2, `« ${from} » doit être là une seule fois`);
      writeFileSync(join(dir, file), text.replace(from, to));
      return python("verifier", dir);
    } finally {
      rmSync(dir, { recursive: true });
    }
  };
  for (const [args, seen] of [
    [["pluie.csv", "44.759982", "44.759983"], /Différent.*donnees/],
    [["reglages.json", '"seuil_pour_cent": 70', '"seuil_pour_cent": 71'], /Différent.*reglages/],
    [["preuve.json", '"aide": true', '"aide": false'], /Différent.*résultat écrit/],
  ]) {
    const r = change(...args);
    assert.equal(r.status, 1);
    assert.match(r.stdout, seen);
  }
});

test("on ne fige pas deux fois, et on ne conclut pas avec des réglages changés", () => {
  const dir = mkdtempSync(join(tmpdir(), "preuve-"));
  try {
    cpSync(example, dir, { recursive: true });
    rmSync(join(dir, "preuve.json"));
    assert.notEqual(python("conclure", dir).status, 0);
    assert.equal(python("figer", dir).status, 0);
    assert.notEqual(python("figer", dir).status, 0);
    const settings = join(dir, "reglages.json");
    const before = readFileSync(settings, "utf8");
    writeFileSync(settings, before.replace('"annee": 2026', '"annee": 2025'));
    assert.match(python("conclure", dir).stderr, /ont changé/);
    writeFileSync(settings, before);
    assert.equal(python("conclure", dir).status, 0);
    assert.deepEqual(JSON.parse(readFileSync(join(dir, "preuve.json"), "utf8")), P);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

// ---- Le contrat, sur une blockchain locale

const P = JSON.parse(readFileSync(join(example, "preuve.json"), "utf8"));
const rpc = "http://127.0.0.1:8550";
const { abi } = compile().proof;
// Clés de test créées pour ce fichier, sans valeur.
const key = `0x${"22".repeat(32)}`;
const other = privateKeyToAccount(`0x${"33".repeat(32)}`);
const base = { chain: hardhat, transport: http(rpc), pollingInterval: 20 };
const pub = createPublicClient(base);
const wallet = createWalletClient({ ...base, account: privateKeyToAccount(key) });
const clock = createTestClient({ ...base, mode: "hardhat" });
let node;

before(async () => {
  node = spawn("npx", ["hardhat", "node", "--port", "8550"], { cwd: join(here, ".."), detached: true, stdio: "ignore" });
  for (let i = 0; ; i++) {
    try {
      await pub.getBlockNumber();
      break;
    } catch {
      if (i > 100) throw new Error("La blockchain locale ne démarre pas.");
      await new Promise((r) => setTimeout(r, 300));
    }
  }
});
after(() => process.kill(-node.pid));

test("figé avant la saison, inscrit après, puis plus rien ne change", async () => {
  await assert.rejects(deploy({ key: "abc", rpc, chain: hardhat, send: true }), /PROOF_KEY/);
  const dry = await deploy({ key: ` ${key.slice(2)}\n`, rpc, chain: hardhat, send: false });
  assert.equal(dry.address, undefined);
  await assert.rejects(deploy({ key, rpc, chain: hardhat, send: true }), /Solde trop bas/);
  await clock.setBalance({ address: dry.publisher, value: parseEther("1") });
  assert.equal(await pub.getTransactionCount({ address: dry.publisher }), 0);
  const { address } = await deploy({ key, rpc, chain: hardhat, send: true });

  const at = (day) => BigInt(Date.parse(day) / 1000);
  const goTo = async (day) => {
    await clock.setNextBlockTimestamp({ timestamp: at(day) });
    await clock.mine({ blocks: 1 });
  };
  const write = async (functionName, args) => {
    const { request } = await pub.simulateContract({ account: wallet.account, address, abi, functionName, args });
    await pub.waitForTransactionReceipt({ hash: await wallet.writeContract(request) });
  };
  const refused = (error, functionName, args, account = wallet.account) =>
    assert.rejects(pub.simulateContract({ account, address, abi, functionName, args }), new RegExp(error));

  const year = new Date().getUTCFullYear() + 1; // toujours dans le futur de la blockchain locale
  const [first, last] = [at(`${year}-04-01`), at(`${year}-08-01`) - 1n]; // le 31 juillet compte en entier
  const id = (name) => keccak256(toHex(name));
  const season = id(`AUBE-${year}`);
  const settings = { threshold: 70, dues: 232, loanRate: 500, checkDays: 14, maxCover: 10_000_000n, regions: `0x${P.avant.regions}` };
  const freeze = [season, first, last, `0x${P.avant.regle}`, settings];
  const settle = [season, `0x${P.apres.donnees}`, `0x${P.apres.resultat}`];
  const empty = `0x${"0".repeat(64)}`;

  await goTo(`${year}-02-20`);
  await refused("NotPublisher", "freeze", freeze, other);
  await refused("Empty", "freeze", [season, first, last, empty, settings]);
  await refused("TooLate", "freeze", [season, last, first, freeze[3], settings]);
  await refused("TooEarly", "settle", settle);
  await write("freeze", freeze);
  await refused("AlreadyDone", "freeze", freeze);

  await goTo(`${year}-04-02`);
  await refused("TooLate", "freeze", [id("TROP-TARD"), ...freeze.slice(1)]);
  await refused("TooEarly", "settle", settle);

  await goTo(`${year}-09-10`);
  await refused("NotPublisher", "settle", settle, other);
  await refused("Empty", "settle", [season, empty, settle[2]]);
  assert.equal(await pub.readContract({ address, abi, functionName: "payableFrom", args: [season] }), 0n);
  await write("settle", settle);
  await refused("AlreadyDone", "settle", settle);
  await refused("AlreadyDone", "freeze", freeze);

  const p = await pub.readContract({ address, abi, functionName: "proof", args: [season] });
  assert.deepEqual([p.rule, p.data, p.result], [freeze[3], settle[1], settle[2]]);
  assert.deepEqual(p.settings, settings);
  assert.ok(p.frozenAt < first && p.settledAt > last);
  const from = await pub.readContract({ address, abi, functionName: "payableFrom", args: [season] });
  assert.equal(from, p.settledAt + 14n * 86_400n);
});
