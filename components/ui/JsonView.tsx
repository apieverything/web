import { tokenizeJson } from "@/lib/json";

/** Syntax-highlighted JSON rendered as React nodes (no innerHTML). */
export function JsonView({ value }: { value: unknown }) {
  const tokens = tokenizeJson(value);
  return (
    <>
      {tokens.map((t, i) =>
        t.kind === "plain" ? (
          t.text
        ) : (
          <span key={i} className={`tok-${t.kind}`}>
            {t.text}
          </span>
        ),
      )}
    </>
  );
}

/** Highlight `$ command` lines and `# comment` lines. */
export function ShellView({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => {
        const nl = i < lines.length - 1 ? "\n" : "";
        if (line.trimStart().startsWith("#")) {
          return (
            <span key={i} className="tok-dim">
              {line}
              {nl}
            </span>
          );
        }
        const m = /^(\s*)(\$\s?)(.*)$/.exec(line);
        if (m) {
          return (
            <span key={i}>
              {m[1]}
              <span className="tok-key">{m[2]}</span>
              <span className="tok-str">{m[3]}</span>
              {nl}
            </span>
          );
        }
        return line + nl;
      })}
    </>
  );
}
