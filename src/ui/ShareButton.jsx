import { useEffect, useRef, useState } from "react";
import { BASE } from "../base.js";
import { focusName, shareUrl } from "../expedition/focusParam.js";

const RESET_MS = 4000;

// Older browsers and non-secure pages have no async clipboard.
function copyWithSelection(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or not focused: try the selection route.
    }
  }
  return copyWithSelection(text);
}

export default function ShareButton({ focus }) {
  const [message, setMessage] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function share() {
    const url = shareUrl(window.location.origin, focus, BASE);
    const name = focusName(focus);
    const copied = await copyText(url);
    setMessage(copied ? `Link${name ? ` to ${name}` : ""} copied.` : `Copy this link: ${url}`);
    clearTimeout(timer.current);
    if (copied) timer.current = setTimeout(() => setMessage(""), RESET_MS);
  }

  return (
    <div className="everest-share">
      <button type="button" className="everest-button everest-share__button" onClick={share}>
        Copy link
      </button>
      <p className="everest-share__status" role="status">
        {message && <span>{message}</span>}
      </p>
    </div>
  );
}
