// Programme 2 de la caisse commune, écrit à part de caisse.py. Règle : REGLE-CAISSE.md. Usage : node caisse.mjs entree.json
// Il tient un compte par entreprise, puis additionne. caisse.py travaille directement sur les totaux.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const MILLE = 1000n
const petit = (a, b) => (a < b ? a : b)
const versLeHaut = (a, b) => (a % b === 0n ? a / b : a / b + 1n)

export function simuler({ reglages, annees, membres }) {
  const [prudence, taux, plafond] = [reglages.prudence, reglages.taux, reglages.plafond_emprunt].map(BigInt)
  const comptes = membres.map((m) => {
    const capital = BigInt(m.capital)
    const frequence = BigInt(m.touchees_avant || 1)
    return { capital, touche: m.touche, du: versLeHaut(capital * frequence * (MILLE + prudence), BigInt(m.annees_avant) * MILLE) }
  })
  const garanti = comptes.reduce((s, c) => s + c.capital, 0n)
  const etat = { caisse: 0n, dette: 0n }
  const lignes = annees.map((annee, t) => {
    let demande = 0n, touches = 0
    for (const c of comptes) {
      etat.caisse += c.du
      if (c.touche.charAt(t) === '1') { demande += c.capital; touches += 1 }
    }
    etat.dette += versLeHaut(etat.dette * taux, MILLE)
    const manque = demande - etat.caisse
    const marge = (garanti * plafond) / MILLE - etat.dette
    const emprunt = manque > 0n && marge > 0n ? petit(manque, marge) : 0n
    etat.dette += emprunt
    const avant = etat.caisse + emprunt
    const aPartager = petit(avant, demande)
    let verse = 0n
    for (const c of comptes) if (c.touche.charAt(t) === '1') verse += (c.capital * aPartager) / demande
    const reste = avant - verse
    const rembourse = petit(reste, etat.dette)
    etat.dette -= rembourse
    etat.caisse = reste - rembourse
    return { annee, touches, demande, verse, emprunt, rembourse, caisse: etat.caisse, dette: etat.dette }
  })
  return { garanti, recettes: comptes.reduce((s, c) => s + c.du, 0n), annees: lignes }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sortie = simuler(JSON.parse(readFileSync(process.argv[2], 'utf8')))
  console.log(JSON.stringify(sortie, (_, v) => (typeof v === 'bigint' ? Number(v) : v)))
}
