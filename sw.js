// makluman push TrustME
self.addEventListener("push", event => event.waitUntil(
    self.registration.showNotification("TrustME", {
        body: "You have an approval request. If it was not you, do not approve.",
        tag: "trustme", renotify: true, requireInteraction: true
    })
));
self.addEventListener("notificationclick", event => {
    event.notification.close();
    event.waitUntil(clients.openWindow("approve.html"));
});
