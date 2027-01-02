export default function Toast({ message, visible }) {
  return <div role="status" className={visible ? "toast show" : "toast"}>{message}</div>;
}
