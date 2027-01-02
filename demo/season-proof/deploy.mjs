// Crée le contrat de preuve sur le réseau de test Arbitrum Sepolia. Aucun argent réel.
//
//   node season-proof/deploy.mjs check    lit le solde et le coût estimé, n'envoie rien
//   node season-proof/deploy.mjs deploy   crée le contrat et affiche son adresse
//
// PROOF_KEY est la clé d'un portefeuille de test neuf. Ce portefeuille sera le seul à pouvoir inscrire
// une preuve. Ne pas prendre celui de la démonstration : elle a besoin d'un portefeuille qui n'a jamais servi.
import { pathToFileURL } from "node:url";
import { createPublicClient, createWalletClient, formatEther, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { arbitrumSepolia } from "viem/chains";

import { compile } from "../chain.mjs";

export async function deploy({ key: text, rpc, chain, send }) {
  // MetaMask donne la clé sans « 0x » : les deux formes sont acceptées.
  const key = `0x${text.trim().replace(/^0x/i, "")}`;
  if (!/^0x[0-9a-f]{64}$/i.test(key)) throw new Error("PROOF_KEY n'a pas la forme d'une clé.");
  const account = privateKeyToAccount(key);
  const transport = http(rpc);
  const pub = createPublicClient({ chain, transport });
  if ((await pub.getChainId()) !== chain.id) throw new Error("Ce n'est pas le réseau de test attendu.");
  const { abi, bytecode } = compile().proof;
  const [balance, price, gas] = await Promise.all([
    pub.getBalance({ address: account.address }),
    pub.getGasPrice(),
    pub.estimateGas({ account, data: bytecode }),
  ]);
  const state = { publisher: account.address, balance, wanted: price * gas * 2n };
  if (!send) return state;
  if (balance < state.wanted) throw new Error("Solde trop bas : rien n'a été envoyé.");
  const hash = await createWalletClient({ account, chain, transport }).deployContract({ abi, bytecode });
  const receipt = await pub.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`Création refusée (${hash})`);
  return { ...state, tx: hash, address: receipt.contractAddress };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { PROOF_KEY = "", RPC_ARBITRUM_SEPOLIA } = process.env;
  const send = process.argv[2] === "deploy";
  deploy({ key: PROOF_KEY, rpc: RPC_ARBITRUM_SEPOLIA || undefined, chain: arbitrumSepolia, send })
    .then((s) => {
      console.log(`Portefeuille : ${s.publisher}`);
      console.log(`Solde : ${formatEther(s.balance)} ETH de test. Conseillé : ${formatEther(s.wanted)}.`);
      console.log(s.address ? `Contrat : ${arbitrumSepolia.blockExplorers.default.url}/address/${s.address}` : "Rien n'a été envoyé.");
    })
    .catch((error) => {
      // Message court seulement : l'erreur complète peut contenir l'adresse du nœud.
      console.error(error.shortMessage ?? error.message);
      process.exit(1);
    });
}
