import { STATUS_COLOURS } from "./statuses.js";

export default function Pill({ status }) {
  return <span className="pill" style={{ "--c": STATUS_COLOURS[status] }}>{status}</span>;
}
