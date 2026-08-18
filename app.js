(() => {
  const cfg = window.THANLQ_CONFIG;
  const subscribeBtn = document.getElementById("subscribeBtn");
  const latestBtn = document.getElementById("latestBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const statusEl = document.getElementById("status");
  const titleEl = document.getElementById("videoTitle");
  const thumbEl = document.getElementById("thumb");

  subscribeBtn.href = cfg.channelUrl;
  let latestUrl = cfg.fallbackVideoUrl;

  latestBtn.addEventListener("click", () => window.open(latestUrl, "_blank", "noopener"));
  refreshBtn.addEventListener("click", loadLatest);

  function getVideoId(entry) {
    const ytVideoId = entry.getElementsByTagName("yt:videoId")[0];
    if (ytVideoId && ytVideoId.textContent) return ytVideoId.textContent.trim();
    const links = Array.from(entry.getElementsByTagName("link"));
    const alt = links.find(x => x.getAttribute("rel") === "alternate");
    if (alt) {
      const href = alt.getAttribute("href") || "";
      const m = href.match(/[?&]v=([^&]+)/);
      if (m) return m[1];
    }
    return null;
  }

  async function loadLatest() {
    refreshBtn.disabled = true;
    statusEl.textContent = "Đang lấy video mới nhất...";
    const feed = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(cfg.channelId)}`;
    const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(feed)}`;

    try {
      const res = await fetch(proxy, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const xmlText = await res.text();
      const xml = new DOMParser().parseFromString(xmlText, "application/xml");
      const entry = xml.getElementsByTagName("entry")[0];
      if (!entry) throw new Error("Không có video trong RSS");

      const titleNode = entry.getElementsByTagName("title")[0];
      const videoId = getVideoId(entry);
      if (!videoId) throw new Error("Không lấy được Video ID");

      const title = titleNode ? titleNode.textContent.trim() : "Video mới nhất";
      latestUrl = `https://www.youtube.com/watch?v=${videoId}`;
      titleEl.textContent = title;
      statusEl.textContent = "Đã cập nhật video mới nhất.";
      thumbEl.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      thumbEl.style.display = "block";
    } catch (err) {
      latestUrl = cfg.fallbackVideoUrl;
      titleEl.textContent = "Không lấy được RSS - dùng video dự phòng";
      statusEl.textContent = "Không lấy được video tự động. Nút xem sẽ mở video dự phòng.";
    } finally {
      refreshBtn.disabled = false;
    }
  }

  loadLatest();
})();
