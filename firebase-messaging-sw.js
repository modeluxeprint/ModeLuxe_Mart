/* ModeLuxe Mart Firebase Messaging Service Worker */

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

/* Background Push Notification */
messaging.onBackgroundMessage((payload) => {
  const notif = payload.notification || {};
  const data = payload.data || {};

  const orderId = data.orderId || data.order_id || Date.now();

  const title =
    notif.title || "📦 ModeLuxe Mart: New Order!";

  const options = {
    body:
      notif.body || "Aapke paas ek naya order aaya hai.",

    icon: "/favicon.ico",
    badge: "/favicon.ico",

    // हर ऑर्डर की अलग notification पहचान
    tag: "modeluxe-order-" + orderId,

    renotify: true,
    requireInteraction: true,
    vibrate: [300, 100, 300, 100, 300],

    data: {
      url: data.url || "./Seller-Panel.html",
      orderId: String(orderId)
    }
  };

  return self.registration.showNotification(title, options);
});

/* Notification Click */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl =
    event.notification.data?.url || "./Seller-Panel.html";

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {

      for (const client of windowClients) {
        if (
          client.url.includes("Seller-Panel") &&
          "focus" in client
        ) {
          return client.focus();
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(
          new URL(targetUrl, self.location.origin).href
        );
      }
    })
  );
});
