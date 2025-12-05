/**
 * Safely renders content into a target DOM element without using innerHTML.
 * This prevents XSS attacks by ensuring all content is treated as text nodes
 * or explicitly created safe elements.
 * * @param {HTMLElement} targetElement - The container to render into
 * @param {string} inputData - The raw string data to display
 */
export function safeDisplay(targetElement, inputData) {
    // 1. Clear existing content safely
    while (targetElement.firstChild) {
        targetElement.removeChild(targetElement.firstChild);
    }

    if (!inputData) return;

    // 2. Create a container wrapper
    const wrapper = document.createElement('div');
    wrapper.style.fontFamily = 'monospace';
    wrapper.style.whiteSpace = 'pre-wrap'; // Preserve formatting

    // 3. Check if input is potentially valid code or just text
    // (Here we just render text safely, but you can add syntax highlighting logic here 
    // using strictly document.createElement spans if needed)
    
    const textNode = document.createTextNode(inputData);
    wrapper.appendChild(textNode);

    // 4. Append to target
    targetElement.appendChild(wrapper);

    // Log for debugging (optional)
    console.log("Safe render complete. Length:", inputData.length);
}