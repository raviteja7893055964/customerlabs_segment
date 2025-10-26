import React, { useMemo, useState } from "react";
import { ALL_OPTIONS, LABEL_FOR } from "../utils/options";
import SchemaDropdown from "./SchemaDropdown";
import { sendSegmentToWebhook } from "../api/webhook";

let nextId = 1;

export default function SaveSegmentModal({ onClose }) {
  const [segmentName, setSegmentName] = useState("");
  const [mainPick, setMainPick] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedValues = useMemo(() => rows.map(r => r.value).filter(Boolean), [rows]);

  const mainOptions = useMemo(() => {
    return ALL_OPTIONS.filter(o => !selectedValues.includes(o.value));
  }, [selectedValues]);

  function handleAddSchema() {
    setError("");
    if (!mainPick) {
      setError("Please pick a schema to add.");
      return;
    }
    setRows(prev => [...prev, { id: nextId++, value: mainPick }]);
    setMainPick("");
  }

  function handleChangeRow(id, newValue) {
    setRows(prev => prev.map(r => r.id === id ? { ...r, value: newValue } : r));
    setError("");
  }

  function handleRemoveRow(id) {
    setRows(prev => prev.filter(r => r.id !== id));
    setError("");
  }

  function optionsForRow(currentRowId) {
    const otherSelected = rows
      .filter(r => r.id !== currentRowId)
      .map(r => r.value)
      .filter(Boolean);
    return ALL_OPTIONS.filter(o => !otherSelected.includes(o.value));
  }

  async function handleSave() {
    setError("");
    if (!segmentName.trim()) {
      setError("Please enter a segment name.");
      return;
    }
    if (rows.length === 0) {
      setError("Add at least one schema.");
      return;
    }
    if (rows.some(r => !r.value)) {
      setError("All schema rows must have a selected option.");
      return;
    }

    const payload = {
      segment_name: segmentName.trim(),
      schema: rows.map(r => {
        const label = LABEL_FOR(r.value);
        const normalized = label.split(" ").map((w, i) => i===0 ? (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : w.toLowerCase()).join(" ");
        return { [r.value]: normalized };
      })
    };

    setLoading(true);
    try {
      await sendSegmentToWebhook(payload);
      alert("Segment sent successfully to webhook.");
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to send payload.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2 className="my-button">
         <b>&lt;</b> Saving Segment</h2>

        <div className="form-row">
          <label className="small-muted">Enter the Name of the Segment</label>
          <input
            className="input"
            placeholder="e.g. last_10_days_blog_visits"
            value={segmentName}
            onChange={(e) => setSegmentName(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label className="small-muted">To save your segment, you need to add the schemas to build the query</label>
          <select
            className="input"
            value={mainPick}
            onChange={e => setMainPick(e.target.value)}
          >
            <option value="">-- select --</option>
            {mainOptions.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          
        </div>

        <div className="blue-box" aria-live="polite">
          {rows.length === 0 ? (
            <div className="small-muted">No schemas added yet</div>
          ) : (
            rows.map(row => (
              <SchemaDropdown
                className="input"
                key={row.id}
                id={row.id}
                value={row.value}
                options={optionsForRow(row.id)}
                onChange={handleChangeRow}
                onRemove={handleRemoveRow}
              />
            ))
          )}
        </div>
        <div>
          <span
            className="add-link"
            onClick={handleAddSchema}
            role="button"
            tabIndex={0}
          >
            +Add new schema
          </span>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="controls">
          
          <button className="my-button" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save the segment"}
          </button>
          <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
