const captureBtn = document.getElementById("captureBtn");
const statusText = document.getElementById("status");

captureBtn.addEventListener("click", async () => {
    try {
        captureBtn.disabled = true;
        statusText.textContent = "Preparing selection...";

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab.id || !tab.url?.startsWith("https://www.instagram.com/")) {
            throw new Error("Please open Instagram first.");
        }

        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: startAreaSelection
        });

        // The popup can close when the user clicks the Instagram page.

    } catch (error) {
        statusText.textContent = error.message;
        captureBtn.disabled = false;
    }
});


function startAreaSelection() {

    // Prevent multiple selection overlays
    if (document.getElementById("pic2t-overlay")) {
        return;
    }

    const overlay = document.createElement("div");
    overlay.id = "pic2t-overlay";

    Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        zIndex: "2147483647",
        background: "rgba(0, 0, 0, 0.25)",
        cursor: "crosshair",
        userSelect: "none"
    });

    const selection = document.createElement("div");

    Object.assign(selection.style, {
        position: "absolute",
        border: "2px solid #7c3aed",
        background: "rgba(124, 58, 237, 0.15)",
        display: "none",
        pointerEvents: "none"
    });

    const instruction = document.createElement("div");

    instruction.textContent = "Drag to select the quote | ESC to cancel";

    Object.assign(instruction.style, {
        position: "absolute",
        top: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#111827",
        color: "white",
        padding: "12px 18px",
        borderRadius: "8px",
        fontSize: "14px",
        fontFamily: "Arial, sans-serif"
    });

    overlay.appendChild(selection);
    overlay.appendChild(instruction);
    document.body.appendChild(overlay);

    let startX = 0;
    let startY = 0;
    let isSelecting = false;

    function cancelSelection() {
        overlay.remove();
        document.removeEventListener("keydown", handleKeydown, true);
        chrome.runtime.onMessage.removeListener(handleResult);
    }

    function handleKeydown(event) {
        if (event.key === "Escape") {
            cancelSelection();
        }
    }

    function handleResult(message) {
        if (message.type !== "PIC2T_UPLOAD_RESULT") return;

        const toast = document.createElement("div");

        toast.textContent = message.success
            ? "Pic2T: Quote saved successfully!"
            : `Pic2T: ${message.error || "Upload failed."}`;

        Object.assign(toast.style, {
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: "2147483647",
            background: message.success ? "#15803d" : "#b91c1c",
            color: "white",
            padding: "14px 20px",
            borderRadius: "8px",
            fontSize: "14px",
            fontFamily: "Arial, sans-serif"
        });

        document.body.appendChild(toast);

        setTimeout(() => toast.remove(), 4000);

        chrome.runtime.onMessage.removeListener(handleResult);
    }

    chrome.runtime.onMessage.addListener(handleResult);
    document.addEventListener("keydown", handleKeydown, true);

    overlay.addEventListener("mousedown", (event) => {
        if (event.button !== 0) return;

        isSelecting = true;

        startX = event.clientX;
        startY = event.clientY;

        selection.style.display = "block";

        event.preventDefault();
    });

    overlay.addEventListener("mousemove", (event) => {
        if (!isSelecting) return;

        const currentX = event.clientX;
        const currentY = event.clientY;

        const left = Math.min(startX, currentX);
        const top = Math.min(startY, currentY);

        const width = Math.abs(currentX - startX);
        const height = Math.abs(currentY - startY);

        Object.assign(selection.style, {
            left: `${left}px`,
            top: `${top}px`,
            width: `${width}px`,
            height: `${height}px`
        });
    });

    overlay.addEventListener("mouseup", (event) => {
        if (!isSelecting) return;

        isSelecting = false;

        const endX = event.clientX;
        const endY = event.clientY;

        const left = Math.min(startX, endX);
        const top = Math.min(startY, endY);

        const width = Math.abs(endX - startX);
        const height = Math.abs(endY - startY);

        if (width < 10 || height < 10) {
            selection.style.display = "none";
            return;
        }

        const rect = {
            x: left,
            y: top,
            width: width,
            height: height,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight
        };

        cancelSelection();

        // Let the browser remove the overlay before capturing.
        requestAnimationFrame(() => {
            setTimeout(() => {
                chrome.runtime.sendMessage({
                    type: "PIC2T_CAPTURE_AREA",
                    rect
                });
            }, 100);
        });
    });
}