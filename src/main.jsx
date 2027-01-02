import { createRoot } from "react-dom/client";
import Root from "./Root.jsx";
import "./dropdowns.js";
import "./styles.css";
import { storedLight } from "./theme.js";

// Applied before the first paint so light theme users see no dark flash.
document.documentElement.classList.toggle("light", storedLight());

createRoot(document.getElementById("root")).render(<Root />);
