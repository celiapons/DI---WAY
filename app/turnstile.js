/ DI-WAY — comprobación de seguridad para nuevas sesiones anónimas.
// Pega aquí solamente la Site key pública de Cloudflare.
const SITE_KEY = "0x4AAAAAAG4uvX-BcUUX4mEj";

let scriptPromise;
let loadAttempt = 0;

// Cloudflare indica cuándo está lista la API mediante su callback onload.
// No usar turnstile.ready() con scripts async/defer.
function loadTurnstile() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const callbackName = "diwayTurnstileLoaded" + (++loadAttempt);
      let settled = false;
      const timer = setTimeout(fail, 15000);

      function fail() {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete window[callbackName];
        script.remove();
        reject(new Error("Could not load the security check. Please try again."));
      }

      window[callbackName] = () => {
        if (settled) return;
        if (typeof window.turnstile?.render !== "function") return fail();
        settled = true;
        clearTimeout(timer);
        delete window[callbackName];
        resolve(window.turnstile);
      };

      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=" + callbackName;
      script.async = true;
      script.onerror = fail;
      document.head.append(script);
    }).catch(error => {
      scriptPromise = null;
      throw error;
    });
  }
  return scriptPromise;
}

export async function getCaptchaToken() {
  if (SITE_KEY === "PEGA_AQUI_TU_SITE_KEY" || !SITE_KEY) {
    throw new Error("The security check is not configured.");
  }

  const api = await loadTurnstile();

  return new Promise((resolve, reject) => {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Publication security check");
    dialog.style.cssText = "position:fixed;inset:0;margin:auto;width:min(380px,calc(100% - 32px));max-width:calc(100% - 32px);max-height:calc(100% - 32px);height:auto;box-sizing:border-box;padding:24px;border:1px solid #222;background:#fff;color:#222;text-align:left;overflow:auto;";

    const heading = document.createElement("h2");
    heading.textContent = "Security check";
    heading.style.cssText = "font:inherit;font-weight:700;font-size:18px;margin:0 0 12px;";

    const message = document.createElement("p");
    message.textContent = "Please complete the verification to publish your artwork.";
    message.style.cssText = "font:inherit;font-size:14px;margin:0 0 16px;";

    const container = document.createElement("div");
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    cancel.style.cssText = "font:inherit;margin-top:16px;padding:8px 14px;border:1px solid #222;background:#fff;color:#222;cursor:pointer;";

    dialog.append(heading, message, container, cancel);
    document.body.append(dialog);

    let widgetId;
    let finished = false;
    let timer;

    const finish = (error, token) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      queueMicrotask(() => {
        if (widgetId !== undefined) {
          try { api.remove(widgetId); } catch {}
        }
        if (dialog.open) dialog.close();
        dialog.remove();
        if (error) reject(error);
        else resolve(token);
      });
    };

    const cancelCheck = () => finish(new Error("Publication cancelled."));
    cancel.addEventListener("click", cancelCheck);
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      cancelCheck();
    });
    dialog.addEventListener("close", cancelCheck);

    try {
      dialog.showModal();
      timer = setTimeout(() => finish(new Error("Security check timed out. Please try again.")), 180000);
      widgetId = api.render(container, {
        sitekey: SITE_KEY,
        theme: "light",
        size: "flexible",
        callback: token => finish(null, token),
        "error-callback": () => {
          finish(new Error("Security check failed. Please try again."));
          return true;
        },
        "expired-callback": () => finish(new Error("Security check expired. Please try again.")),
        "timeout-callback": () => finish(new Error("Security check timed out. Please try again."))
      });
    } catch (error) {
      finish(error);
    }
  });
}