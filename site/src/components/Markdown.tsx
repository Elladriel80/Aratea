import type { ReactNode } from "react";

/** **gras**, *italique* et [liens](https://…). */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https:[^)]+\))/).map((s, i) => {
    if (s.startsWith("**")) return <strong key={i}>{s.slice(2, -2)}</strong>;
    if (s.startsWith("*")) return <em key={i}>{s.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\((.+)\)$/.exec(s);
    return link ? <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a> : s;
  });
}

const cells = (row: string) => row.split("|").slice(1, -1).map((c) => c.trim());

function Block({ text }: { text: string }) {
  const lines = text.split("\n");
  if (text.startsWith("|")) {
    const [head, , ...rows] = lines;
    return (
      <div className="table">
        <table>
          <thead><tr>{cells(head).map((c) => <th key={c} scope="col">{inline(c)}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r}>{cells(r).map((c, i) => <td key={i}>{inline(c)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  if (text.startsWith("- ")) return <ul>{lines.map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>;
  if (/^\d+\. /.test(text)) return <ol>{lines.map((l) => <li key={l}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
  return <p>{inline(text)}</p>;
}

/** Affiche un texte écrit dans le dépôt : une introduction, puis une section par titre « ## ». */
export default function Markdown({ text }: { text: string }) {
  const [intro, ...parts] = text.trim().split(/^## /m);
  return (
    <>
      {intro.trim() && <section>{intro.trim().split(/\n\n+/).map((b) => <Block key={b} text={b} />)}</section>}
      {parts.map((part) => {
        const [title, ...blocks] = part.trim().split(/\n\n+/);
        return (
          <section key={title}>
            <h2>{title}</h2>
            {blocks.map((b) => <Block key={b} text={b} />)}
          </section>
        );
      })}
    </>
  );
}
