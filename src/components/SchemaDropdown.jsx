import React from "react";

export default function SchemaDropdown({ id, value, options, onChange, onRemove }) {
  return (
    <div className="schema-row">
      <select
        className="input"
        value={value || ""}
        onChange={(e) => onChange(id, e.target.value)}
      >
        <option value="">-- select --</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>

      <button
        title="Remove"
        className="remove-schema"
        onClick={() => onRemove(id)}
      >
      <h1>-</h1>
      </button>
    </div>
  );
}
