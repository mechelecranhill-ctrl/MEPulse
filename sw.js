// makluman push TrustME
const openPages = () => clients.matchAll({ type: "window", includeUncontrolled: true });
self.addEventListener("push", event => event.waitUntil(Promise.all([
    openPages().then(list => list.forEach(c => c.postMessage("trustme"))),
    self.registration.showNotification("TrustME", {
        body: "You have an approval request. If it was not you, do not approve.",
        tag: "trustme", renotify: true, requireInteraction: true
    })
])));
self.addEventListener("notificationclick", event => {
    event.notification.close();
    // app yang sudah terbuka dibawa ke depan (popup muncul di situ); jika tiada, buka approve.html
    event.waitUntil(openPages().then(list => list[0] ? list[0].focus() : clients.openWindow("approve.html")));
});
