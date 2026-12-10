(() => {
  let buttons = [];
  const standalone = matchMedia("(display-mode: standalone)");
  let installPrompt;
  let installed = standalone.matches || navigator.standalone === true;

  function updateButtons() {
    for (const button of buttons) {
      button.hidden = installed;
      button.textContent = installPrompt ? "App telepítése" : "Telepítési segítség";
    }
  }

  function hideInstallButtons() {
    installed = true;
    installPrompt = null;
    updateButtons();
  }

  function showInstructions() {
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (appleMobile) {
      alert("Nyisd meg a Munkabért Safariban. Válaszd a Megosztás → Hozzáadás a Főképernyőhöz lehetőséget.");
    } else {
      alert("Nyisd meg a Munkabért Chrome-ban vagy Edge-ben. A böngésző menüjében keresd az Alkalmazás telepítése vagy a Kezdőképernyőhöz adás lehetőséget.");
    }
  }

  addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    updateButtons();
  });
  addEventListener("appinstalled", hideInstallButtons);
  standalone.addEventListener("change", event => {
    if (event.matches) hideInstallButtons();
  });
  document.addEventListener("DOMContentLoaded", () => {
    buttons = document.querySelectorAll("[data-install-app]");
    updateButtons();
    for (const button of buttons) {
      button.addEventListener("click", async () => {
        if (installed) return;
        if (!installPrompt) return showInstructions();
        const prompt = installPrompt;
        installPrompt = null;
        try {
          await prompt.prompt();
        } catch {
          if (!installed) showInstructions();
        } finally {
          updateButtons();
        }
      });
    }
  });
})();
