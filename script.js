(() => {
  const button = document.querySelector(".download-button--ready");
  if (!button) return;

  // После создания репозитория APK замените только YOUR_GITHUB_USERNAME
  // на свой логин GitHub. Имя репозитория должно быть: explano-apk.
  const apkBaseUrl = "https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/explano-apk/main/chunks/";
  const parts = [
    `${apkBaseUrl}explano-android.part1`,
    `${apkBaseUrl}explano-android.part2`,
    `${apkBaseUrl}explano-android.part3`,
    `${apkBaseUrl}explano-android.part4`,
    `${apkBaseUrl}explano-android.part5`,
    `${apkBaseUrl}explano-android.part6`
  ];
  const timeoutMs = 120000;
  const title = button.querySelector("b");
  const subtitle = button.querySelector("small");
  const initialTitle = title?.textContent ?? "Android";
  const initialSubtitle = subtitle?.textContent ?? "APK · 1.0.0 · Скачать";

  async function fetchPart(url) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(`Download failed: ${response.status}`);
      return response.arrayBuffer();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function setState(main, detail) {
    if (title) title.textContent = main;
    if (subtitle) subtitle.textContent = detail;
  }

  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    setState("APK 0%", "Загрузка файла");

    try {
      if (apkBaseUrl.includes("YOUR_GITHUB_USERNAME")) {
        throw new Error("APK repository is not configured");
      }
      const chunks = [];
      for (let index = 0; index < parts.length; index += 1) {
        chunks.push(await fetchPart(parts[index]));
        const progress = Math.round(((index + 1) / parts.length) * 100);
        setState(`APK ${progress}%`, `Часть ${index + 1} из ${parts.length}`);
      }

      const blob = new Blob(chunks, { type: "application/vnd.android.package-archive" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "explano-android.apk";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setState(initialTitle, initialSubtitle);
    } catch {
      setState("Повторить", "Не удалось скачать APK");
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
})();
