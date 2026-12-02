// Ticks off each password rule as the user types.
export default function PasswordChecklist({ rules, id }) {
  return (
    <ul className="password-rules" id={id} aria-label="Password rules">
      {rules.map((rule) => (
        <li key={rule.id} className={rule.ok ? "is-met" : ""}>
          <span aria-hidden="true">{rule.ok ? "✓" : "○"}</span>
          {rule.label}
          <span className="visually-hidden">{rule.ok ? " (met)" : " (not met yet)"}</span>
        </li>
      ))}
    </ul>
  );
}
