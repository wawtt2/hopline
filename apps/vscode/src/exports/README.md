# Hopline API

The Hopline extension exposes an API that can be used by other extensions. To use this API in your extension:

1. Copy `src/extension-api/hopline.d.ts` to your extension's source directory.
2. Include `hopline.d.ts` in your extension's compilation.
3. Get access to the API with the following code:

    ```ts
    const hoplineExtension = vscode.extensions.getExtension<HoplineAPI>("wawtt2.hopline")

    if (!hoplineExtension?.isActive) {
    	throw new Error("Hopline extension is not activated")
    }

    const hopline = hoplineExtension.exports

    if (hopline) {
    	// Now you can use the API

    	// Start a new task with an initial message
    	await hopline.startNewTask("Hello, Hopline! Let's make a new project...")

    	// Start a new task with an initial message and images
    	await hopline.startNewTask("Use this design language", ["data:image/webp;base64,..."])

    	// Send a message to the current task
    	await hopline.sendMessage("Can you fix the @problems?")

    	// Simulate pressing the primary button in the chat interface (e.g. 'Save' or 'Proceed While Running')
    	await hopline.pressPrimaryButton()

    	// Simulate pressing the secondary button in the chat interface (e.g. 'Reject')
    	await hopline.pressSecondaryButton()
    } else {
    	console.error("Hopline API is not available")
    }
    ```

    **Note:** To ensure that the `wawtt2.hopline` extension is activated before your extension, add it to the `extensionDependencies` in your `package.json`:

    ```json
    "extensionDependencies": [
        "wawtt2.hopline"
    ]
    ```

For detailed information on the available methods and their usage, refer to the `hopline.d.ts` file.
