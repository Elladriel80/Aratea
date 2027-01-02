import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";
import { parseEther } from "viem";
import { hardhat } from "viem/chains";

import { compile } from "./chain.mjs";
import { check, connect, loadClients, play, readKey } from "./robot.mjs";

const rpc = "http://127.0.0.1:8549";
const data = loadClients();
// Clé de test créée pour ce fichier, sans valeur.
const key = `0x${"11".repeat(32)}`;
const net = connect({ key, seed: "une phrase de test sans aucune valeur", rpc, chain: hardhat });
const quiet = { log: () => {} };
const { pool: P } = compile();
let node;

before(async () => {
  node = spawn("npx", ["hardhat", "node", "--port", "8549"], { cwd: new URL(".", import.meta.url), detached: true, stdio: "ignore" });
  for (let i = 0; ; i++) {
    try {
      await net.pub.getBlockNumber();
      break;
    } catch {
      if (i > 100) throw new Error("La blockchain locale ne démarre pas.");
      await new Promise((r) => setTimeout(r, 300));
    }
  }
});
after(() => process.kill(-node.pid));

const read = (address, functionName, args = []) => net.pub.readContract({ address, abi: P.abi, functionName, args });
const refused = (address, functionName, args, account = net.account) =>
  assert.rejects(net.pub.simulateContract({ account, address, abi: P.abi, functionName, args }));

test("refuse une clé ou une phrase mal remplie", () => {
  assert.throws(() => connect({ key: "abc", seed: "x".repeat(30), rpc, chain: hardhat }), /clé/);
  assert.throws(() => connect({ key, seed: "court", rpc, chain: hardhat }), /trop courte/);
});

test("accepte la clé avec ou sans 0x, espaces et retours à la ligne compris", () => {
  const bare = key.slice(2);
  for (const text of [key, bare, ` ${bare}\n`, `\r\n${key} `, `0X${bare}`]) assert.equal(readKey(text), key);
  for (const text of ["", "0x", bare.slice(1), `${bare}1`, `0x0x${bare}`, `${bare.slice(0, 32)} ${bare.slice(32)}`, `g${bare.slice(1)}`]) {
    assert.throws(() => readKey(text), (error) => /clé/.test(error.message) && (text.length < 10 || !error.message.includes(text.trim())));
  }
});

test("signale un solde trop bas", async () => {
  assert.equal((await check(net)).enough, false);
});

test("joue 5 années, puis reprend et finit, avec les comptes de la simulation", async () => {
  await net.pub.request({ method: "hardhat_setBalance", params: [net.account.address, `0x${parseEther("1").toString(16)}`] });
  assert.equal((await check(net)).enough, true);

  const start = await play(net, data, { ...quiet, years: 5 });
  assert.equal(start.checkedYears, 5);
  assert.equal(await read(start.pool, "year"), 2009);
  await refused(start.pool, "payAid", [10n]); // pas d'aide avant la pluie
  await refused(start.pool, "join", [[]]); // inscriptions fermées
  await refused(start.pool, "collectDues", [10n], "0x000000000000000000000000000000000000dEaD"); // inconnu

  // Un arrêt au milieu d'une étape : le robot repart du bon client.
  const { request } = await net.pub.simulateContract({ account: net.account, address: start.pool, abi: P.abi, functionName: "collectDues", args: [40n] });
  await net.pub.waitForTransactionReceipt({ hash: await net.wallet.writeContract(request) });

  const end = await play(net, data, quiet);
  const gas = [...start.journal, ...end.journal].map((j) => Number(j.gas));
  const total = gas.reduce((a, b) => a + b);
  console.log(`Gaz : ${total} en ${gas.length} opérations, la plus grosse ${Math.max(...gas)}.`);
  assert.equal(end.pool, start.pool);
  assert.equal(end.checkedYears, 22);
  assert.equal((await read(end.pool, "totalDues")) - (await read(end.pool, "totalAid")), BigInt(data.expected.at(-1).pool));

  const again = await play(net, data, quiet);
  assert.equal(again.journal.length, 0); // rien à refaire
});

test("refuse un portefeuille qui a déjà servi", async () => {
  await assert.rejects(play(net, data, { ...quiet, firstNonce: 3n }), /./);
});
