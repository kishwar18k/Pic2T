const API_URL = "http://127.0.0.1:8000/api/v1/quotes/upload-images";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.type !== "PIC2T_CAPTURE_AREA") {
        return;
    }

    captureAndUpload(message.rect, sender.tab)
        .then((result) => {
            sendResponse(result);

            if (sender.tab?.id) {
                chrome.tabs.sendMessage(sender.tab.id, {
                    type: "PIC2T_UPLOAD_RESULT",
                    success: true
                }).catch(() => {});
            }
        })
        .catch((error) => {
            console.error("Pic2T error:", error);

            sendResponse({
                success: false,
                error: error.message
            });

            if (sender.tab?.id) {
                chrome.tabs.sendMessage(sender.tab.id, {
                    type: "PIC2T_UPLOAD_RESULT",
                    success: false,
                    error: error.message
                }).catch(() => {});
            }
        });

    return true;
});


async function captureAndUpload(rect, tab) {

    if (!tab?.windowId) {
        throw new Error("Could not find the active browser tab.");
    }

    // 1. Capture the visible browser tab
    const screenshot = await chrome.tabs.captureVisibleTab(
        tab.windowId,
        { format: "png" }
    );

    // 2. Convert screenshot into an image bitmap
    const response = await fetch(screenshot);
    const imageBlob = await response.blob();

    const bitmap = await createImageBitmap(imageBlob);

    // 3. Calculate actual screenshot scale
    const scaleX = bitmap.width / rect.viewportWidth;
    const scaleY = bitmap.height / rect.viewportHeight;

    // 4. Calculate crop coordinates
    const x = Math.round(rect.x * scaleX);
    const y = Math.round(rect.y * scaleY);

    const width = Math.round(rect.width * scaleX);
    const height = Math.round(rect.height * scaleY);

    // 5. Create canvas for cropped screenshot
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Could not process screenshot.");
    }

    // 6. Crop selected area
    context.drawImage(
        bitmap,
        x, y, width, height,
        0, 0, width, height
    );

    bitmap.close();

    // 7. Convert cropped image to PNG
    const croppedImage = await canvas.convertToBlob({
        type: "image/png"
    });

    // 8. Prepare upload data
    const formData = new FormData();

    formData.append(
        "file",
        croppedImage,
        "pic2t-selected-quote.png"
    );

    // 9. Send cropped image to FastAPI
    const uploadResponse = await fetch(API_URL, {
        method: "POST",
        body: formData
    });

    const result = await uploadResponse.json();

    if (!uploadResponse.ok) {
        throw new Error(result.detail || "Quote upload failed.");
    }

    return result;
}