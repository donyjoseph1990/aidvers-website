const APK_MAP = {
  "malayalam-launcher.apk": {
    url: "https://github.com/donyjoseph1990/MalayalamLauncher/releases/download/v1.0.58/MalayalamLauncher-v1.0.58.apk",
    filename: "Malayalam-Launcher.apk"
  },
  "daily-savings.apk": {
    url: "https://github.com/donyjoseph1990/savings-app/releases/download/v1.0.22/app-release.apk",
    filename: "Daily-Savings.apk"
  },
  "dailey-budget.apk": {
    url: "https://github.com/donyjoseph1990/dailey-app/releases/download/v1.0.17/Dailey-v1.0.17.apk",
    filename: "Dailey-Budget.apk"
  },
  "launchpad.apk": {
    url: "https://github.com/donyjoseph1990/launchpad-notepad/releases/download/v1.0.6/app-release.apk",
    filename: "Launchpad.apk"
  }
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/download/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", { status: 405 });
      }

      const key = url.pathname.slice("/download/".length).toLowerCase();
      const entry = APK_MAP[key];
      if (!entry) {
        return new Response("APK not found", { status: 404 });
      }

      const reqHeaders = new Headers({
        "User-Agent": "Aidvers-Download/1.0"
      });
      const range = request.headers.get("Range");
      if (range) reqHeaders.set("Range", range);

      const upstream = await fetch(entry.url, {
        method: request.method,
        headers: reqHeaders,
        redirect: "follow"
      });

      if (!upstream.ok && upstream.status !== 206) {
        return new Response("Download temporarily unavailable", { status: 502 });
      }

      const resHeaders = new Headers();
      resHeaders.set("Content-Type", "application/vnd.android.package-archive");
      resHeaders.set("Content-Disposition", `attachment; filename="${entry.filename}"`);
      resHeaders.set("X-Content-Type-Options", "nosniff");
      resHeaders.set("Cache-Control", "public, max-age=300");

      for (const h of ["content-length", "content-range", "accept-ranges", "etag"]) {
        const val = upstream.headers.get(h);
        if (val) resHeaders.set(h, val);
      }

      return new Response(request.method === "HEAD" ? null : upstream.body, {
        status: upstream.status,
        headers: resHeaders
      });
    }

    return env.ASSETS.fetch(request);
  }
};
