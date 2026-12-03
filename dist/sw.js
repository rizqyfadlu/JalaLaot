self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "JalaLaot — Peringatan Dini Cuaca Laut",
    body: "Ada pembaruan kondisi cuaca atau peringatan maritim di perairan Aceh.",
    url: "/",
    urgent: true,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = {
        title: parsed.title || payload.title,
        body: parsed.body || payload.body,
        url: parsed.url || payload.url,
        urgent: parsed.urgent !== undefined ? !!parsed.urgent : true,
      };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: "https://raw.githubusercontent.com/rizqyfadlu/JalaLaot/main/Logo-JalaLaot.png",
    badge:
      "https://raw.githubusercontent.com/rizqyfadlu/JalaLaot/main/Logo-JalaLaot.png",
    vibrate: payload.urgent
      ? [800, 200, 800, 200, 800, 200, 1000]
      : [400, 150, 400],
    tag: "jalalaot-peringatan-cuaca",
    renotify: true,
    requireInteraction: payload.urgent,
    data: { url: payload.url },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ("focus" in client) {
            client.navigate(targetUrl).catch(() => {});
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      }),
  );
});
