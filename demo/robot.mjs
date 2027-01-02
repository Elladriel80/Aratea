// Robot de la démonstration : il signe pour des clients simulés et joue les années, sur un réseau de test.
//
//   node robot.mjs check   lit le tarif du réseau et le solde, n'envoie rien
//   node robot.mjs play    crée la caisse si besoin, puis joue toutes les années restantes
//   node robot.mjs play-unpaid   la même chose dans une caisse neuve, avec des membres qui ne paient pas
//
// Le robot peut être relancé : il reprend là où la caisse en est sur la blockchain.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  createPublicClient,
  createWalletClient,
  encodeAbiParameters,
  encodePacked,
  formatEther,
  getContractAddress,
  http,
  keccak256,
  parseEventLogs,
  parseSignature,
  toHex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { arbitrumSepolia, hardhat } from "viem/chains";

import { COMPILER, compile, standardInput } from "./chain.mjs";
import { drawUnpaid, simulate, TRIAL } from "./unpaid.mjs";

const FOREVER = 2n ** 256n - 1n;
const GAS_NEEDED = 103_000_000n; // mesuré à 98,6 millions avec 100 clients
const GAS_NEEDED_UNPAID = 137_000_000n; // mesuré à 131,5 millions : chaque départ et chaque retour est une opération
const LOT = 25; // clients par opération, pour rester loin de la limite d'un bloc
export const loadClients = () => JSON.parse(readFileSync(new URL("data/clients-100.json", import.meta.url), "utf8"));
const STEPS = ["collectDues", "postRain", "payAid"];
const field = ([name, type]) => ({ name, type });
const AGREEMENT = {
  Agreement: [
    ["id", "uint256"], ["wallet", "address"], ["kind", "uint8"],
    ["normal", "uint32"], ["cover", "uint64"], ["dues", "uint64"],
  ].map(field),
};
const PERMIT = {
  Permit: [
    ["owner", "address"], ["spender", "address"], ["value", "uint256"], ["nonce", "uint256"], ["deadline", "uint256"],
  ].map(field),
};

/** Une clé par client simulé, tirée de la phrase secrète. */
export const clientKey = (seed, i) => keccak256(encodePacked(["bytes32", "uint256"], [keccak256(toHex(seed)), BigInt(i)]));

/** MetaMask donne la clé sans « 0x » : on accepte les deux formes, et les espaces ou retours à la ligne autour. */
export function readKey(text) {
  const key = `0x${text.trim().replace(/^0x/i, "")}`;
  if (!/^0x[0-9a-f]{64}$/i.test(key)) throw new Error("La clé du portefeuille de démonstration n'a pas la bonne forme.");
  return key;
}

export function connect({ key, seed, rpc, chain }) {
  if (seed.trim().length < 20) throw new Error("La phrase des clients simulés est trop courte : 20 caractères au moins.");
  const transport = http(rpc, { timeout: 60_000 });
  const account = privateKeyToAccount(readKey(key));
  return {
    account,
    seed: seed.trim(),
    chain,
    pub: createPublicClient({ chain, transport, pollingInterval: chain.id === hardhat.id ? 20 : 1_000 }),
    wallet: createWalletClient({ chain, transport, account }),
  };
}

export async function check({ pub, account }, gas = GAS_NEEDED) {
  const [price, balance] = await Promise.all([pub.getGasPrice(), pub.getBalance({ address: account.address })]);
  // Le double de la mesure, pour couvrir les hausses et les frais d'envoi des données.
  const wanted = price * gas * 2n;
  return { address: account.address, gasPriceGwei: Number(price) / 1e9, balance, wanted, enough: balance >= wanted };
}

export async function play(net, data, { firstNonce = 0n, years = Infinity, log = console.log, unpaid } = {}) {
  const { pub, wallet, account, seed, chain } = net;
  if ((await pub.getChainId()) !== chain.id) throw new Error("Ce n'est pas le réseau de test attendu.");
  const { usd: U, pool: P } = compile();
  const journal = [];
  const expected = unpaid ? simulate(data, unpaid) : data.expected;
  const at = (nonce) => getContractAddress({ from: account.address, nonce });
  const usd = at(firstNonce);
  const pool = at(firstNonce + 1n);
  const exists = async (address) => Boolean(await pub.getCode({ address }));
  const read = (functionName, args = [], address = pool, abi = P.abi) =>
    pub.readContract({ address, abi, functionName, args });

  async function done(hash, label) {
    const receipt = await pub.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error(`Opération refusée : ${label} (${hash})`);
    const events = parseEventLogs({ abi: P.abi, logs: receipt.logs.filter((l) => l.address.toLowerCase() === pool.toLowerCase()) });
    journal.push({ label, tx: hash, block: receipt.blockNumber, gas: receipt.gasUsed, events: events.map((e) => ({ name: e.eventName, ...e.args })) });
    log(`${label} : ${hash}`);
  }
  async function send(functionName, args, label, address = pool, abi = P.abi) {
    const { request } = await pub.simulateContract({ account, address, abi, functionName, args });
    await done(await wallet.writeContract(request), label);
  }

  // 1. Les deux contrats. Leur adresse dépend du portefeuille : on les retrouve sans rien noter ailleurs.
  const params = [
    [usd, U, [account.address], "Faux dollar créé"],
    [pool, P, [usd, account.address, data.firstYear, data.lastYear], "Caisse créée"],
  ];
  for (const [k, [address, c, args, label]] of params.entries()) {
    if (await exists(address)) continue;
    const nonce = await pub.getTransactionCount({ address: account.address });
    if (BigInt(nonce) !== firstNonce + BigInt(k)) {
      throw new Error("Ce portefeuille a déjà servi à autre chose. Il en faut un neuf, réservé à la démonstration.");
    }
    await done(await wallet.deployContract({ ...c, args }), label);
  }

  // 2. Les clients simulés signent leur contrat et l'autorisation de prélever les cotisations.
  const { clients } = data;
  const seasons = BigInt(data.lastYear - data.firstYear + 1);
  const people = clients.map((_, i) => privateKeyToAccount(clientKey(seed, i)));
  async function permit(i, value, nonce) {
    const { r, s, v } = parseSignature(await people[i].signTypedData({
      domain: { version: "1", chainId: chain.id, name: "Aratea Demo Dollar", verifyingContract: usd },
      types: PERMIT, primaryType: "Permit",
      message: { owner: people[i].address, spender: pool, value, nonce, deadline: FOREVER },
    }));
    return { v: Number(v), r, s };
  }
  /** Essai : un client qui ne paie pas signe le retrait de son autorisation. Il en signe une neuve quand il revient. */
  async function setUnpaid(year) {
    const out = new Set(unpaid[year]);
    for (const [i, c] of clients.entries()) {
      const owner = people[i].address;
      const allowed = (await read("allowance", [owner, pool], usd, U.abi)) >= BigInt(c.dues);
      if (allowed !== out.has(i)) continue;
      const value = allowed ? 0n : BigInt(c.dues) * BigInt(data.lastYear - year + 1);
      const { v, r, s } = await permit(i, value, await read("nonces", [owner], usd, U.abi));
      await send("permit", [owner, pool, value, FOREVER, v, r, s], `${year}, client ${i + 1} ${allowed ? "ne paie pas" : "revient"}`, usd, U.abi);
    }
  }
  if (!(await read("closed"))) {
    for (let from = 0; from < clients.length; from += LOT) {
      if (await read("balanceOf", [people[from].address], usd, U.abi)) continue;
      const lot = clients.slice(from, from + LOT);
      const amounts = lot.map((c) => BigInt(c.dues) * seasons);
      await send("mintBatch", [people.slice(from, from + LOT).map((p) => p.address), amounts], `Faux dollars distribués, clients ${from + 1} à ${from + lot.length}`, usd, U.abi);
    }
    for (let from = Number(await read("memberCount")); from < clients.length; from += LOT) {
      const domain = { version: "1", chainId: chain.id };
      const list = await Promise.all(
        clients.slice(from, from + LOT).map(async (c, k) => {
          const i = from + k;
          const m = { wallet: people[i].address, kind: c.kind, normal: c.normal, cover: BigInt(c.cover), dues: BigInt(c.dues) };
          const agreement = await people[i].signTypedData({
            domain: { ...domain, name: "Aratea Mutual Demo", verifyingContract: pool },
            types: AGREEMENT, primaryType: "Agreement", message: { id: BigInt(i), ...m },
          });
          return { m, agreement, ...(await permit(i, m.dues * seasons, 0n)) };
        }),
      );
      await send("join", [list], `Contrats signés, clients ${from + 1} à ${from + list.length}`);
    }
    await send("close", [], "Inscriptions fermées");
  }

  // 3. Les années, dans l'ordre : cotisations, pluie, aides. Le contrat dit où il en est.
  let played = 0;
  while (played < years) {
    const year = Number(await read("year"));
    if (year > data.lastYear) break;
    let from = Number(await read("cursor"));
    if (unpaid && from === 0 && Number(await read("step")) === 0) await setUnpaid(year);
    for (let step = Number(await read("step")); step < 3; step++, from = 0) {
      for (; from < clients.length; from += LOT) {
        const lot = clients.slice(from, from + LOT);
        const args = step === 1 ? [lot.map((c) => c.rain[year - data.firstYear])] : [BigInt(lot.length)];
        await send(STEPS[step], args, `${year}, ${["cotisations", "pluie", "aides"][step]}, clients ${from + 1} à ${from + lot.length}`);
      }
    }
    played++;
  }

  // 4. Les comptes de la blockchain doivent être ceux de la simulation, au centime près.
  const closed = await pub.getContractEvents({ address: pool, abi: P.abi, eventName: "YearClosed", fromBlock: await firstBlock(pub, journal, pool) });
  for (const { args } of closed) {
    const x = expected.find((e) => e.year === args.year);
    if (Number(args.demand) !== x.need || Number(args.paid) !== x.paid || Number(args.pool) !== x.pool) {
      throw new Error(`Écart avec la simulation en ${args.year}.`);
    }
  }
  return { chainId: chain.id, usd, pool, wallets: people.map((p) => p.address), checkedYears: closed.length, journal };
}

/** De quoi montrer le code des deux contrats sur l'explorateur : à envoyer à la main, sans clé. */
export function writeSources({ usd, pool }, robot, { firstYear, lastYear }) {
  mkdirSync("explorer", { recursive: true });
  const args = { DemoUSD: [robot], MutualDemo: [usd, robot, firstYear, lastYear] };
  const { usd: U, pool: P } = compile();
  const notes = [`Page : ${arbitrumSepolia.blockExplorers.default.url}/verifyContract`, `Type : Solidity (Standard-Json-Input), compilateur ${COMPILER}, licence Apache-2.0`];
  for (const [name, address, { abi }] of [["DemoUSD", usd, U], ["MutualDemo", pool, P]]) {
    writeFileSync(`explorer/${name}.json`, JSON.stringify(standardInput(`${name}.sol`)));
    const inputs = abi.find((x) => x.type === "constructor").inputs;
    notes.push("", `${name} : ${address}`, `Fichier : ${name}.json`, `Arguments : ${encodeAbiParameters(inputs, args[name]).slice(2)}`);
  }
  writeFileSync("explorer/A-LIRE.txt", `${notes.join("\n")}\n`);
}

/** Bloc de création de la caisse, par dichotomie, pour relire ses opérations après une reprise. */
async function firstBlock(pub, journal, pool) {
  const mine = journal.find((j) => j.label === "Caisse créée");
  if (mine) return mine.block;
  let [low, high] = [0n, await pub.getBlockNumber()];
  while (low < high) {
    const mid = (low + high) / 2n;
    if (await pub.getCode({ address: pool, blockNumber: mid })) high = mid;
    else low = mid + 1n;
  }
  return low;
}

async function main() {
  const { DEMO_ROBOT_KEY: key = "", DEMO_CLIENTS_SEED: seed = "", RPC_ARBITRUM_SEPOLIA: rpc } = process.env;
  const net = connect({ key, seed, rpc: rpc || undefined, chain: arbitrumSepolia });
  const action = process.argv[2];
  const trial = action === "play-unpaid";
  const state = await check(net, trial ? GAS_NEEDED_UNPAID : GAS_NEEDED);
  console.log(`Portefeuille de démonstration : ${state.address}`);
  console.log(`Tarif du réseau : ${state.gasPriceGwei} gwei`);
  console.log(`Solde : ${formatEther(state.balance)} ETH de test. Conseillé pour 100 clients : ${formatEther(state.wanted)}.`);
  if (action !== "play" && !trial) return console.log(state.enough ? "Tout est prêt. Rien n'a été envoyé." : "Solde trop bas. Rien n'a été envoyé.");
  // Une démonstration déjà commencée a besoin de moins : on la laisse finir.
  const firstNonce = trial ? TRIAL.firstNonce : 0n;
  const started = await net.pub.getCode({ address: getContractAddress({ from: state.address, nonce: firstNonce + 1n }) });
  if (!state.enough && !started) throw new Error("Solde trop bas : rien n'a été envoyé.");
  const data = loadClients();
  const result = await play(net, data, { firstNonce, unpaid: trial ? drawUnpaid(data, TRIAL.share, TRIAL.seed) : undefined });
  // Rien envoyé : la caisse est celle d'un passage précédent, et son code a pu changer depuis.
  if (result.journal.length) writeSources(result, state.address, data);
  writeFileSync("journal.json", JSON.stringify(result, (_, v) => (typeof v === "bigint" ? v.toString() : v)));
  console.log(`Fini. ${result.checkedYears} années, comptes identiques à la simulation.`);
  console.log(`Caisse : ${arbitrumSepolia.blockExplorers.default.url}/address/${result.pool}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    // Message court seulement : l'erreur complète peut contenir l'adresse du nœud.
    console.error(error.shortMessage ?? error.message);
    process.exit(1);
  });
}
