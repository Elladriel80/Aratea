// Compile les contrats de la démonstration.
import { readFileSync } from "node:fs";
import solc from "solc";

const here = (path) => new URL(path, import.meta.url);
const read = (path) =>
  readFileSync(here(path.startsWith("@") ? `node_modules/${path}` : `contracts/${path.replace("./", "")}`), "utf8");

export function compile() {
  const files = ["DemoUSD.sol", "MutualDemo.sol", "SeasonProof.sol"];
  const input = {
    language: "Solidity",
    sources: Object.fromEntries(files.map((f) => [f, { content: read(f) }])),
    settings: {
      evmVersion: "paris",
      optimizer: { enabled: true, runs: 200 },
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
