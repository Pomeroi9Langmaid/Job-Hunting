/* Public aggregate only. Individual relationships and next actions remain in private Drive. */
(async function renderRelationshipSnapshot() {
  const box = document.getElementById("relationship-snapshot-grid");
  const stamp = document.getElementById("relationship-snapshot-date");
  const footnote = document.getElementById("relationship-snapshot-footnote");
  if (!box || !stamp) return;
  try {
    const response = await fetch("data/relationship-snapshot.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Relationship snapshot unavailable");
    const snapshot = await response.json();
    const allowed = ["HOT", "WARM", "FUTURE", "CLOSED"];
    if (!allowed.every(key => Number.isInteger(snapshot.status_counts?.[key]) && snapshot.status_counts[key] >= 0)) throw new Error("Invalid counts");
    const sum = allowed.reduce((n, key) => n + snapshot.status_counts[key], 0);
    if (sum !== snapshot.records_total) throw new Error("Count mismatch");
    allowed.forEach(key => { const el=box.querySelector('[data-relationship-stage="' + key + '"]'); if (el) el.textContent = String(snapshot.status_counts[key]); });
    const parsedDate = new Date(snapshot.as_of + "T12:00:00Z");
    stamp.textContent = Number.isFinite(parsedDate.getTime()) ? "Reviewed " + parsedDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "Verified snapshot";
    if (footnote) footnote.textContent = "Based on " + snapshot.records_total + " selected, reviewed relationships. Private names, correspondence and follow-up details are kept separately. Not a live count of all applications.";
  } catch (error) {
    stamp.textContent = "Snapshot unavailable";
    if (footnote) footnote.textContent = "Relationship counts could not be loaded. Existing application history remains available below.";
  }
})();
