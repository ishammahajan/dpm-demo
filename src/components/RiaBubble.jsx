import { Bot } from "lucide-react";
import { theme } from "../styles/theme";

export function RiaBubble({
  title = "Ria",
  message = "Ria guidance placeholder.",
  timestamp,
  className = "",
}) {
  const mergedClassName = ["ria-bubble", className].filter(Boolean).join(" ");

  return (
    <article
      className={mergedClassName}
      style={{
        borderLeftColor: theme.colors.primaryGreen,
        backgroundColor: theme.colors.riaBubble,
      }}
    >
      <span className="ria-avatar" aria-hidden="true">
        <Bot size={14} />
      </span>
      <div>
        <p className="ria-title">{title}</p>
        <p className="ria-message">{message}</p>
        {timestamp ? (
          <small className="ria-timestamp">{timestamp}</small>
        ) : null}
      </div>
    </article>
  );
}
