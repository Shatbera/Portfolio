document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const trailer = event.target.closest("a[data-trailer]");
    if (trailer) {
        event.preventDefault();
        const frame = document.createElement("iframe");
        frame.className = "trailer-frame";
        frame.src = trailer.dataset.trailer;
        frame.title = trailer.dataset.title;
        frame.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        trailer.replaceWith(frame);
        frame.focus();
        return;
    }

    const anchor = event.target.closest("a[data-gallery-item]");
    if (!anchor || typeof HTMLDialogElement === "undefined") return;
    const group = anchor.closest("[data-gallery]");
    const images = group ? [...group.querySelectorAll("a[data-gallery-item]")] : [anchor];
    event.preventDefault();
    openImageViewer(anchor, images);
});

function openImageViewer(trigger, images) {
    const dialog = document.createElement("dialog");
    dialog.className = "media-dialog";
    dialog.setAttribute("aria-label", "Project image viewer");
    dialog.innerHTML = `
        <div class="dialog-actions">
            <button type="button" data-step="-1">Previous</button>
            <button type="button" data-step="1">Next</button>
            <button type="button" data-close autofocus>Close</button>
        </div>
        <img alt="">
        <p class="dialog-caption" aria-live="polite"></p>
    `;

    const image = dialog.querySelector("img");
    const caption = dialog.querySelector(".dialog-caption");
    const close = dialog.querySelector("[data-close]");
    let index = images.indexOf(trigger);

    function show(next) {
        index = (next + images.length) % images.length;
        const source = images[index];
        const thumbnail = source.querySelector("img");
        image.src = source.href;
        image.alt = thumbnail?.alt ?? "";
        caption.textContent = source.dataset.caption ?? image.alt;
    }

    for (const button of dialog.querySelectorAll("[data-step]")) {
        button.hidden = images.length < 2;
        button.addEventListener("click", () => show(index + Number(button.dataset.step)));
    }
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
        if (event.target !== dialog) return;
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener("keydown", event => {
        if (images.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        show(index + (event.key === "ArrowLeft" ? -1 : 1));
    });
    dialog.addEventListener("close", () => {
        dialog.remove();
        trigger.focus({ preventScroll: true });
    });
    document.body.append(dialog);
    show(index);
    dialog.showModal();
}
