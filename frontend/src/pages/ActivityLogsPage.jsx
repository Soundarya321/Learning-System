import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [limit, setLimit] = useState(50);
  const [query, setQuery] = useState("");
  const [entityType, setEntityType] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadLogs = async (nextLimit = limit) => {
    setLoading(true);
    try {
      const response = await client.get(`/admin/logs?limit=${nextLimit}`);
      setLogs(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load activity logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(limit);
  }, []);

  const entityOptions = [...new Set(logs.map((log) => log.entityType).filter(Boolean))];
  const filteredLogs = logs.filter((log) => {
    const matchesEntity = entityType === "all" || log.entityType === entityType;
    const haystack = [
      log.action,
      log.entityType,
      log.entityId,
      log.actor?.name,
      log.ip,
      log.userAgent,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const matchesQuery = !query.trim() || haystack.includes(query.trim().toLowerCase());

    return matchesEntity && matchesQuery;
  });

  return (
    <section className="panel stack-lg reveal-up">
      <div className="panel-head panel-head-spacious">
        <div>
          <span className="eyebrow">Audit trail</span>
          <h1>Activity Logs</h1>
          <p>Review recent platform actions for audit purposes.</p>
        </div><br></br>
        <div className="quick-links log-filter-bar">
          <label className="inline-field log-filter-search">
            Search
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Action, actor, entity, IP..."
            />
          </label>
          <label className="inline-field">
            Entity
            <select value={entityType} onChange={(event) => setEntityType(event.target.value)}>
              <option value="all">All</option>
              {entityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="inline-field">
            Rows
            <select value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
          <button className="solid" type="button" onClick={() => loadLogs(limit)}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading activity logs..." />
      ) : (
        <>
          <div className="filter-chip-row reveal-up delay-1">
            <span className="filter-chip active-chip">{filteredLogs.length} visible</span>
            <span className="filter-chip">{logs.length} loaded</span>
            <span className="filter-chip">{entityType === "all" ? "All entities" : entityType}</span>
          </div>

          <div className="scroll-list reveal-up delay-1 cascade-grid">
            {filteredLogs.map((log) => (
              <article key={log._id} className="list-row wide-row audit-row">
              <div>
                <div className="audit-title-row">
                  <AcademyIcon name="shield" />
                  <strong>{log.action}</strong>
                </div>
                <p>{log.entityType} · {log.entityId}</p>
              </div>
              <div>
                <span>{log.actor?.name || "System"}</span>
                <p>{new Date(log.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <span>{log.ip || "n/a"}</span>
                <p>{log.userAgent || "No user agent"}</p>
              </div>
            </article>
            ))}
            {!filteredLogs.length && (
              <EmptyState
                icon="shield"
                title="No activity logs match these filters"
                description="Try a broader search term, reset the entity filter, or refresh the current log window."
              />
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default ActivityLogsPage;
