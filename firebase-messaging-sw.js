/* ModeLuxe Mart Firebase Messaging Service Worker (Complete Updated Version) */

importScripts(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyBu5BiTQssyHdRBQXi2vmlZRGYby-SuSiQ",
  authDomain: "vaishu-modeluxe-mart.firebaseapp.com",
  databaseURL: "https://vaishu-modeluxe-mart-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vaishu-modeluxe-mart",
  storageBucket: "vaishu-modeluxe-mart.firebasestorage.app",
  messagingSenderId: "467862693441",
  appId: "1:467862693441:web:49998f19ec7bb87ac5c8c0"
});

const messaging = firebase.messaging();

/* Helper: Role ke hisaab se default panel URL तय karna */
function resolveTargetUrl(data) {
  if (data && data.url) {
    return data.url;
  }
  const role = String((data && data.role) || "").toLowerCase();
  if (role === "seller") return "./Seller-Panel.html";
  if (role === "delivery") return "./Delivery-Panel.html";
  if (role === "admin") return "./admin-panel.html";
  if (role === "customer") return "./User-Panel.html";
  return "./";
}

/* Background Push Notification Handler */
messaging.onBackgroundMessage((payload) => {
  const notif = (payload && payload.notification) || {};
  const data = (payload && payload.data) || {};

  // Agar FCM payload mein pehle se 'notification' object hai to browser/FCM khud show karta hai;
  // double notification rokne ke liye sirf data-only ya missing notification par showNotification chalayein.
  if (payload && payload.notification && !data.forceShow) {
    return;
  }

  const orderId = data.orderId || data.order_id || data.id || Date.now();
  const title = notif.title || data.title || "📦 ModeLuxe Mart: New Update!";
  const body = notif.body || data.body || "Aapke paas ek naya update aaya hai.";
  const targetUrl = resolveTargetUrl(data);

  const options = {
    body,
    icon: "./favicon.ico",
    badge: "./favicon.ico",
    tag: "modeluxe-notif-" + String(orderId),
    renotify: true,
    requireInteraction: true,
    vibrate: [300, 100, 300, 100, 300],
    data: {
      url: targetUrl,
      orderId: String(orderId),
      role: String(data.role || "")
    }
  };

  return self.registration.showNotification(title, options);
});

/* Notification Click Handler */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const notifData = (event.notification && event.notification.data) || {};
  const rawUrl = resolveTargetUrl(notifData);
  const resolvedUrl = new URL(rawUrl, self.location.href).href;
  const targetPath = new URL(resolvedUrl).pathname;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        try {
          const clientUrl = new URL(client.url);
          if (clientUrl.origin === self.location.origin && clientUrl.pathname === targetPath && "focus" in client) {
            return client.focus();
          }
        } catch (e) {}
      }

      for (const client of windowClients) {
        if ("focus" in client) {
          client.focus();
          if ("navigate" in client) {
            return client.navigate(resolvedUrl);
          }
          return client;
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(resolvedUrl);
      }
    })
  );
});

/* Service Worker Immediate Activation */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});
