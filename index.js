Hooks.on("ready", () => {
    document.addEventListener("contextmenu", async (event) => {
        document.querySelector("#super-right-click")?.remove();
        const img = event.target.closest("img");
        if (!img) return;

        const buttons = BUTTONS.filter((b) => !b.condition || b.condition({ img }))
        const content = await renderTemplate("/modules/super-right-click/tooltip.hbs", { BUTTONS });
        const tooltip = createHTMLElement(content);
        tooltip.style.left = `${event.x + 2}px`;
        tooltip.style.top = `${event.y + 2}px`;

        tooltip.addEventListener("click", (event) => {
            document.querySelector("#super-right-click")?.remove();
            const action = event.target.closest("[data-action]")?.dataset.action;
            const data = BUTTONS.find((b) => b.action === action);
            data?.onClick(img, event);
        });

        document.body.appendChild(tooltip);
    });

    document.addEventListener("click", (event) => {
        const tooltip = event.target.closest("#super-right-click");
        if (!tooltip) document.querySelector("#super-right-click")?.remove();
    })
});

function createHTMLElement(content) {
    const element = document.createElement("div");
    element.innerHTML = content;
    return element.firstElementChild;
}

const BUTTONS = [
    {
        action: "copy-path",
        label: "Copy Image Path",
        icon: "fa-solid fa-clipboard",
        onClick: (target) => {
            const img = target.closest("img");
            if (img) {
                const path = img.getAttribute("src");
                game.clipboard.copyPlainText(path);
                ui.notifications.info(`Image path ${img.getAttribute("src")} copied to clipboard`);
            }
        },
    },
    {
        action: "open-window",
        label: "Open Image in New Window",
        icon: "fa-solid fa-window-restore",
        onClick: (target) => {
            const img = target.closest("img");
            if (img) window.open(img.src, "_blank");
        },
    },
    {
        action: "set-tile",
        label: "Overwrite Tile Image",
        icon: "fa-solid fa-image",
        onClick: (target) => {
            const img = target.closest("img");
            const tile = canvas.tiles.controlled?.[0]?.document ?? canvas.scene.tiles.find((t) => t.flags["super-right-click"]?.isTotm);
            if (!tile) {
                ui.notifications.warn("No Tile Selected");
                return;
            }

            const imageAspectRatio = img.width / img.height;
            const tileRatio = tile.width / tile.height;
            const scaleX = imageAspectRatio < tileRatio ? imageAspectRatio / tileRatio : 1;
            const scaleY = imageAspectRatio > tileRatio ? tileRatio / imageAspectRatio : 1;
            tile.update({ texture: { src: img.getAttribute("src"), scaleX, scaleY }, "flags.super-right-click.isTotm": true });
        }
    },
    {
        action: "show",
        label: "Show Players",
        icon: "fa-solid fa-eye",
        onClick: (target) => {
            const img = target.closest("img");
            if (!img) return;
            
            const src = img.src;
            if (!img.closest(".image-popout")) {
                new foundry.applications.apps.ImagePopout({ src }).render({ force: true });
            }
            Journal.showImage(src, { title: "" });
        },
    },
]