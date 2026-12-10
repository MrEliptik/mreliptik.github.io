/* =========================================================
   MrEliptik — shared site script
   Copy-to-clipboard buttons:
   <button data-copy="text to copy" aria-label="Copy ..." hidden>icons</button>
   (the button stays hidden unless JavaScript is running)
   ========================================================= */

document.querySelectorAll("[data-copy]").forEach((btn) => {
  const defaultLabel = btn.getAttribute("title") || "Copy";
  let resetTimer;

  // Screen-reader announcement ("Copied!")
  const status = document.createElement("span");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  btn.insertAdjacentElement("afterend", status);

  btn.hidden = false;

  async function copyText(text) {
    // Modern API (needs https or localhost)
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    // Fallback for older browsers / file:// previews
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    if (!ok) throw new Error("Copy failed");
  }

  // If copying is blocked, select the visible address so Ctrl+C works
  function selectNearbyText() {
    const target = btn.parentElement.querySelector(".email-address");
    if (!target) return;
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function flash(state, message) {
    clearTimeout(resetTimer);
    btn.classList.remove("is-copied", "is-failed");
    btn.classList.add(state);
    btn.title = message;
    status.textContent = message;

    resetTimer = setTimeout(() => {
      btn.classList.remove("is-copied", "is-failed");
      btn.title = defaultLabel;
      status.textContent = "";
    }, 2000);
  }

  btn.addEventListener("click", async () => {
    try {
      await copyText(btn.dataset.copy);
      flash("is-copied", "Copied!");
    } catch (err) {
      selectNearbyText();
      flash("is-failed", "Press Ctrl+C to copy");
    }
  });
});
