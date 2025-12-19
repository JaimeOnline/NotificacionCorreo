console.log("[Notificador] content.js cargado");

function detectPageType() {
    if (document.querySelector('div#TV-main__right__text.itemCountText')) {
        return "correo";
    }
    if (document.querySelector('span.text-nowrap')) {
        return "actividades";
    }
    return null;
}

function getCorreoTotalCount() {
    const div = document.querySelector('div#TV-main__right__text.itemCountText');
    if (!div) return null;
    const match = div.innerText.match(/de\s+(\d+)\s+mensajes/);
    return match ? parseInt(match[1], 10) : null;
}

function getActividadesModificaciones() {
    return Array.from(document.querySelectorAll('span.text-nowrap')).map(s => s.innerText.trim());
}

function notify(title, body) {
    chrome.runtime.sendMessage({ type: "notify", title, body });
}

function saveState(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function loadState(key) {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
}

function checkForChanges() {
    const PAGE_TYPE = detectPageType();

    if (PAGE_TYPE === "correo") {
        const currentTotal = getCorreoTotalCount();
        const lastTotal = loadState("correo_total_count");
        if (lastTotal !== null && currentTotal !== lastTotal) {
            if (currentTotal > lastTotal) {
                notify("Correo", `¡Nuevo correo! Total anterior: ${lastTotal}, actual: ${currentTotal}`);
            } else if (currentTotal < lastTotal) {
                notify("Correo", `¡Correo eliminado! Total anterior: ${lastTotal}, actual: ${currentTotal}`);
            }
        }
        saveState("correo_total_count", currentTotal);
    } else if (PAGE_TYPE === "actividades") {
        const currentList = getActividadesModificaciones();
        const lastList = loadState("actividades_mods");
        if (lastList && JSON.stringify(currentList) !== JSON.stringify(lastList)) {
            notify("Actividades", "¡Se detectó un cambio en la lista de actividades!");
        }
        saveState("actividades_mods", currentList);
    }
}

// Intervalo fijo de monitoreo (por ejemplo, 30 segundos)
setInterval(() => {
    checkForChanges();
    setTimeout(() => {
        window.location.href = window.location.href.split('#')[0];
    }, 2000);
}, 30000);

window.addEventListener("DOMContentLoaded", () => {
    setTimeout(checkForChanges, 4000);
});



