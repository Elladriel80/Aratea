import { afterEach, describe, it, expect, vi } from "vitest";
import { createVerify, generateKeyPairSync } from "node:crypto";

import {
  AlreadyRegisteredError,
  appJwt,
  buildWalletsRow,
  insertWalletsRow,
  isRegistered,
  openRegistrationPr,
} from "./registry";

describe("buildWalletsRow", () => {
  it("produit le format de ligne EXACT du registre", () => {
    expect(
      buildWalletsRow({ login: "octocat", address: "0xAbC", date: "2026-06-17", signature: "0xsig" }),
    ).toBe("| @octocat | 0xAbC | 2026-06-17 | sig: `0xsig` |");
  });
});

describe("insertWalletsRow", () => {
  const md = [
    "# WALLETS",
    "",
    "## Registry",
    "",
    "| GitHub handle | Ethereum address | Registration date | Notes |",
    "|---|---|---|---|",
    "| @alice | 0x1 | 2026-01-01 | x |",
    "",
    "## Address change",
    "blah",
  ].join("\n");

  it("insère la ligne à la fin de la table sous ## Registry", () => {
    const row = "| @bob | 0x2 | 2026-02-02 | sig: `0x` |";
    const out = insertWalletsRow(md, row);
    const lines = out.split("\n");
    const idxAlice = lines.indexOf("| @alice | 0x1 | 2026-01-01 | x |");
    const idxRow = lines.indexOf(row);
    const idxAddr = lines.indexOf("## Address change");
    expect(idxRow).toBe(idxAlice + 1); // juste après la dernière ligne de table
    expect(idxAddr).toBeGreaterThan(idxRow); // la section suivante reste après
  });

  it("filet de sécurité : append en fin si pas de section Registry", () => {
    const out = insertWalletsRow("# Empty\n", "| @x | 0x | d | sig: `0x` |");
    expect(out.trimEnd().endsWith("| @x | 0x | d | sig: `0x` |")).toBe(true);
  });
});

describe("appJwt", () => {
  it("produit un JWT RS256 signé et vérifiable", () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }) as string;

    const jwt = appJwt({ appId: "12345", privateKey: pem, now: 1_700_000_000_000 });
    const [h, p, s] = jwt.split(".");
    expect(jwt.split(".")).toHaveLength(3);

    const header = JSON.parse(Buffer.from(h, "base64url").toString("utf8"));
    expect(header).toEqual({ alg: "RS256", typ: "JWT" });

    const payload = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
    expect(payload.iss).toBe("12345");
    expect(payload.exp - payload.iat).toBe(600);

    const verified = createVerify("RSA-SHA256")
      .update(`${h}.${p}`)
      .verify(publicKey, Buffer.from(s, "base64url"));
    expect(verified).toBe(true);
  });
});

describe("isRegistered", () => {
  const md = "## Registry\n\n| Handle | Address |\n|---|---|\n| @Alice | 0xAB | 2026-01-01 | x |";

  it("reconnaît le même compte avec la même adresse, sans tenir compte des majuscules", () => {
    expect(isRegistered(md, "alice", "0xab")).toBe(true);
  });

  it("laisse passer une autre adresse ou un autre compte", () => {
    expect(isRegistered(md, "alice", "0xcd")).toBe(false);
    expect(isRegistered(md, "ali", "0xab")).toBe(false);
  });
});

/** Faux GitHub : branches et PR ouvertes gardées en mémoire. */
function fakeGithub(registry: string) {
  const branches = new Set<string>();
  const prs = new Map<string, string>();
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(init.body as string) : null;
    if (url.includes("/access_tokens")) return reply({ token: "t" });
    if (url.includes("/pulls?")) {
      const head = new URL(url).searchParams.get("head")!.split(":")[1];
      return reply(prs.has(head) ? [{ html_url: prs.get(head) }] : []);
    }
    if (url.endsWith("/git/refs")) {
      if (branches.has(body.ref)) return reply({}, 422);
      branches.add(body.ref);
      return reply({}, 201);
    }
    if (url.includes("/git/ref/heads/")) return reply({ object: { sha: "s" } });
    if (url.includes("/contents/")) {
      return reply(init?.method === "PUT" ? {} : { content: Buffer.from(registry).toString("base64"), sha: "f" });
    }
    if (url.endsWith("/pulls")) {
      prs.set(body.head, `https://github.test/pr/${prs.size + 1}`);
      return reply({ html_url: prs.get(body.head) }, 201);
    }
    return reply({ default_branch: "main" });
  });
  return { branches, prs };
}

describe("openRegistrationPr", () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const demand = { login: "octocat", address: "0xAbC", date: "2026-06-17", signature: "0xsig", message: "m" };

  function configure() {
    vi.stubEnv("GH_APP_ID", "1");
    vi.stubEnv("GH_APP_INSTALLATION_ID", "2");
    vi.stubEnv("GH_APP_PRIVATE_KEY", privateKey.export({ type: "pkcs8", format: "pem" }) as string);
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("n'ouvre qu'une PR quand la même demande est envoyée deux fois", async () => {
    configure();
    const github = fakeGithub("## Registry\n");
    const first = await openRegistrationPr(demand);
    expect(await openRegistrationPr(demand)).toEqual(first);
    expect(github.prs.size).toBe(1);
    expect(github.branches.size).toBe(1);
  });

  it("ne recrée rien sans fin avec la même signature après des demandes fermées", async () => {
    configure();
    const github = fakeGithub("## Registry\n");
    await openRegistrationPr(demand);
    github.prs.clear();
    await openRegistrationPr(demand);
    github.prs.clear();
    await expect(openRegistrationPr(demand)).rejects.toThrow("create branch");
    expect(github.branches.size).toBe(2);
  });

  it("refuse un compte déjà inscrit avec cette adresse", async () => {
    configure();
    const github = fakeGithub("## Registry\n\n| @octocat | 0xabc | 2026-01-01 | x |\n");
    await expect(openRegistrationPr(demand)).rejects.toBeInstanceOf(AlreadyRegisteredError);
    expect(github.branches.size).toBe(0);
  });
});
