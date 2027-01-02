// Compile les contrats de la démonstration.
import { readFileSync } from "node:fs";
import solc from "solc";

const here = (path) => new URL(path, import.meta.url);
const read = (path) =>
  readFileSync(here(path.startsWith("@") ? `node_modules/${path}` : `contracts/${path.replace("./", "")}`), "utf8");

const SETTINGS = { evmVersion: "paris", optimizer: { enabled: true, runs: 200 } };
export const COMPILER = `v${solc.version().split(".Emscripten")[0]}`;

/** Le fichier à donner à un explorateur pour qu'il montre le code : un contrat, et tout ce qu'il importe. */
export function standardInput(file) {
  const sources = {};
  const add = (path) => (sources[path] = { content: read(path) });
  add(file);
  const input = { language: "Solidity", sources, settings: { ...SETTINGS, outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } } } };
  // Le compilateur demande chaque fichier importé : on les ajoute, pour que le fichier se suffise à lui-même.
  const asked = {};
  solc.compile(JSON.stringify(input), { import: (path) => ({ contents: (asked[path] = { content: read(path) }).content }) });
  return { ...input, sources: { ...sources, ...asked } };
}

export function compile() {
  const files = ["DemoUSD.sol", "MutualDemo.sol", "SeasonProof.sol"];
  const input = {
    language: "Solidity",
    sources: Object.fromEntries(files.map((f) => [f, { content: read(f) }])),
    settings: {
      ...SETTINGS,
      outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
    },
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input), { import: (path) => ({ contents: read(path) }) }));
  const errors = (out.errors ?? []).filter((e) => e.severity === "error");
  if (errors.length) throw new Error(errors.map((e) => e.formattedMessage).join("\n"));
  const pick = (file, name) => {
    const c = out.contracts[file][name];
    return { abi: c.abi, bytecode: `0x${c.evm.bytecode.object}` };
  };
  return { usd: pick("DemoUSD.sol", "DemoUSD"), pool: pick("MutualDemo.sol", "MutualDemo"), proof: pick("SeasonProof.sol", "SeasonProof") };
}
