// makluman push TrustME
self.addEventListener("push", event => event.waitUntil(
    self.registration.showNotification("TrustME", {
        body: "Ada permintaan kelulusan. Jika bukan anda, jangan lulus.",
        tag: "trustme", renotify: true, requireInteraction: true
    })
));
self.addEventListener("notificationclick", event => {
    event.notification.close();
    event.waitUntil(clients.openWindow("approve.html"));
});
