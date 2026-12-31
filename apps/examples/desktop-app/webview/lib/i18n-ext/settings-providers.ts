/**
 * Settings > providers / local models / MCP / channels / connectors /
 * extensions strings. `en` values are the original English copy, so
 * components rendered without a locale provider (unit tests) still see
 * the exact strings the tests assert on.
 */
export const en: Record<string, string> = {
	// --- Voice input -----------------------------------------------------
	"settingsProviders.voice.title": "Voice input",
	"settingsProviders.voice.description":
		"Speak instead of typing: the microphone in chat transcribes your voice with the model chosen here. Text appears as you speak; Stop ends the live session.",
	"settingsProviders.voice.chooseModelAlert":
		"Choose a streaming transcription model to use live voice input.",
	"settingsProviders.voice.retryHint": "Reopen Voice settings to retry.",
	"settingsProviders.voice.loadingProviders": "Loading providers...",
	"settingsProviders.voice.loadFailed": "Failed to load providers: {error}",
	"settingsProviders.voice.emptyConnected":
		"None of your configured providers offer streaming speech-to-text models",
	"settingsProviders.voice.emptyNone":
		"Voice input needs a configured model provider",
	"settingsProviders.voice.emptyHintWithExamples":
		"Connect a provider with streaming transcription models — for example {examples} — and this page unlocks automatically.",
	"settingsProviders.voice.emptyHint":
		"Connect a provider with streaming transcription models and this page unlocks automatically.",
	"settingsProviders.voice.openModelProviders": "Open Model Providers",
	"settingsProviders.voice.enableTitle": "Enable voice input",
	"settingsProviders.voice.enableDesc":
		"Turns on the microphone button in chat. A default model is preselected — adjust it below.",
	"settingsProviders.voice.saveFailed":
		"Failed to save voice input settings: {error}",
	"settingsProviders.voice.providerLabel": "Provider",
	"settingsProviders.voice.modelLabel": "Model",
	"settingsProviders.voice.voiceInputModelAria": "Voice input model",
	"settingsProviders.voice.defaultBadge": "Default",
	"settingsProviders.voice.verifyFailed":
		"Could not verify voice models for {name}.",
	// --- Add provider ----------------------------------------------------
	"settingsProviders.addProvider.heading": "OpenAI-Compatible Provider",
	"settingsProviders.addProvider.providerId": "Provider ID",
	"settingsProviders.addProvider.providerIdHint":
		"Lowercase ID used in provider registry.",
	"settingsProviders.addProvider.duplicateId":
		"This provider ID already exists.",
	"settingsProviders.addProvider.providerName": "Provider Name",
	"settingsProviders.addProvider.providerNamePlaceholder": "My Provider",
	"settingsProviders.addProvider.baseUrl": "Base URL",
	"settingsProviders.addProvider.modelSourceUrl":
		"Model Source URL (Optional)",
	"settingsProviders.addProvider.modelSourceHint":
		"Supported JSON: OpenAI `/models` shape with a `data` array, or a direct model array.",
	"settingsProviders.addProvider.models": "Models",
	"settingsProviders.addProvider.modelsHint":
		"Add at least one model or set a Model Source URL.",
	"settingsProviders.addProvider.defaultModel": "Default Model",
	"settingsProviders.addProvider.apiKeyOptional": "API Key (Optional)",
	"settingsProviders.addProvider.hideApiKey": "Hide API key",
	"settingsProviders.addProvider.showApiKey": "Show API key",
	"settingsProviders.addProvider.copyApiKey": "Copy API key",
	"settingsProviders.addProvider.capabilities": "Capabilities",
	"settingsProviders.addProvider.cap.streaming": "streaming",
	"settingsProviders.addProvider.cap.tools": "tools",
	"settingsProviders.addProvider.cap.reasoning": "reasoning",
	"settingsProviders.addProvider.cap.vision": "vision",
	"settingsProviders.addProvider.cap.promptCache": "prompt cache",
	"settingsProviders.addProvider.advanced": "Advanced Settings",
	"settingsProviders.addProvider.timeoutMs": "Timeout (ms)",
	"settingsProviders.addProvider.customHeaders": "Custom Headers",
	"settingsProviders.addProvider.headerNamePlaceholder": "Header name",
	"settingsProviders.addProvider.valuePlaceholder": "Value",
	"settingsProviders.addProvider.removeHeader": "Remove header",
	"settingsProviders.addProvider.addHeader": "Add Header",
	"settingsProviders.addProvider.cancel": "Cancel",
	"settingsProviders.addProvider.saving": "Saving...",
	"settingsProviders.addProvider.addProvider": "Add Provider",
	"settingsProviders.addProvider.pageDescription":
		"Add an OpenAI-compatible provider and choose its available models.",
	"settingsProviders.addProvider.backToProviders": "Back to providers",
	"settingsProviders.addProvider.providers": "Providers",
	// --- Remote environments ---------------------------------------------
	"settingsProviders.remote.refreshAria": "Refresh remote environments",
	"settingsProviders.remote.title": "Remote Environments",
	"settingsProviders.remote.description":
		"Manage your remote SSH hosts and their configurations.",
	"settingsProviders.remote.errorTitle": "Remote environment error",
	"settingsProviders.remote.sshHosts": "SSH Hosts",
	"settingsProviders.remote.newHost": "New Host",
	"settingsProviders.remote.loadingHosts": "Loading SSH hosts…",
	"settingsProviders.remote.emptyHosts":
		"No SSH hosts yet. Add the address for your first remote environment.",
	"settingsProviders.remote.active": "Active",
	"settingsProviders.remote.addingNewHost": "Adding New Host...",
	"settingsProviders.remote.savedDestinationHint":
		"Create a new host to change the SSH host, user, or port.",
	"settingsProviders.remote.name": "Name",
	"settingsProviders.remote.sshHost": "SSH host",
	"settingsProviders.remote.userOptional": "User (optional)",
	"settingsProviders.remote.port": "Port",
	"settingsProviders.remote.portPlaceholder":
		"22 (from SSH config by default)",
	"settingsProviders.remote.identityFile": "Identity file (optional)",
	"settingsProviders.remote.identityHint":
		"Password sign-in is not supported. The host key must already be trusted in your SSH known_hosts file.",
	"settingsProviders.remote.envStatus": "Environment status",
	"settingsProviders.remote.testConnection": "Test Connection",
	"settingsProviders.remote.statusEnvironment": "Environment",
	"settingsProviders.remote.statusConnection": "Connection",
	"settingsProviders.remote.statusTest": "Connection test",
	"settingsProviders.remote.statusHoplineSetup": "Hopline setup",
	"settingsProviders.remote.remotePrefix": "Remote:",
	"settingsProviders.remote.save": "Save",
	"settingsProviders.remote.add": "Add",
	"settingsProviders.remote.deleteTitle": "Delete SSH host?",
	"settingsProviders.remote.deleteConfirm":
		"Delete “{name}” from remote environments? Projects and Hopline session data remain on the remote host.",
	"settingsProviders.remote.deleteFallback":
		"Delete this SSH host from remote environments?",
	"settingsProviders.remote.cancel": "Cancel",
	"settingsProviders.remote.delete": "Delete",
	"settingsProviders.remote.statusUntested": "Not tested",
	"settingsProviders.remote.statusActive": "Active",
	"settingsProviders.remote.statusInactive": "Inactive",
	"settingsProviders.remote.statusConnected": "Connected",
	"settingsProviders.remote.statusConnecting": "Connecting",
	"settingsProviders.remote.statusDisconnecting": "Disconnecting",
	"settingsProviders.remote.statusTesting": "Testing",
	"settingsProviders.remote.statusInstalling": "Installing",
	"settingsProviders.remote.statusPassed": "Passed",
	"settingsProviders.remote.statusFailed": "Failed",
	"settingsProviders.remote.statusReady": "Ready",
	"settingsProviders.remote.statusError": "Error",
	"settingsProviders.remote.backendNoId":
		"The desktop backend did not return an SSH profile ID.",
	// --- Local model details dialog --------------------------------------
	"settingsProviders.localDetails.description":
		"The settings {runtime} runs this model with. They're read-only for now.",
	"settingsProviders.localDetails.reading": "Reading model details…",
	"settingsProviders.localDetails.sectionModel": "Model",
	"settingsProviders.localDetails.factArchitecture": "Architecture",
	"settingsProviders.localDetails.factParameters": "Parameters",
	"settingsProviders.localDetails.factQuantization": "Quantization",
	"settingsProviders.localDetails.factSizeOnDisk": "Size on disk",
	"settingsProviders.localDetails.factMaxContext": "Max context",
	"settingsProviders.localDetails.factEmbeddingSize": "Embedding size",
	"settingsProviders.localDetails.factLayers": "Layers",
	"settingsProviders.localDetails.factFormat": "Format",
	"settingsProviders.localDetails.tokens": "{count} tokens",
	"settingsProviders.localDetails.on": "On",
	"settingsProviders.localDetails.off": "Off",
	"settingsProviders.localDetails.sectionHowHoplineRuns": "How Hopline runs it",
	"settingsProviders.localDetails.contextWindow": "Context window",
	"settingsProviders.localDetails.contextWindowHint":
		"The model supports up to {count}. Larger windows need more memory.",
	"settingsProviders.localDetails.keepLoaded": "Keep loaded",
	"settingsProviders.localDetails.keepLoadedHintOllama":
		"Set with OLLAMA_KEEP_ALIVE on the Ollama server.",
	"settingsProviders.localDetails.untilUnloaded": "Until unloaded",
	"settingsProviders.localDetails.ollamaDefaultKeep":
		"5 minutes after last use (Ollama default)",
	"settingsProviders.localDetails.lmStudioKeepHint":
		"Models LM Studio loads on its own unload after an hour idle.",
	"settingsProviders.localDetails.lmStudioKeepValue":
		"Until unloaded, when loaded from Hopline",
	"settingsProviders.localDetails.thinking": "Thinking",
	"settingsProviders.localDetails.thinkingFollows":
		"Follows the composer's Thinking level",
	"settingsProviders.localDetails.thinkingNotSupported":
		"Not supported by this model",
	"settingsProviders.localDetails.responseTimeout": "Response timeout",
	"settingsProviders.localDetails.responseTimeoutHint":
		"Includes loading the model, so large models on slow hardware can hit it.",
	"settingsProviders.localDetails.responseTimeoutValue":
		"5 minutes to start responding (default)",
	"settingsProviders.localDetails.sectionLoadSettings": "Load settings",
	"settingsProviders.localDetails.loadSettingsEmpty":
		"Load the model to see the settings LM Studio loads it with.",
	"settingsProviders.localDetails.loadSettingsDefaultsNote":
		"Defaults for sampling and loading are set per model in LM Studio's My Models.",
	"settingsProviders.localDetails.sectionSampling": "Sampling",
	"settingsProviders.localDetails.sectionAdvanced": "Advanced",
	"settingsProviders.localDetails.sampling.temperature": "Temperature",
	"settingsProviders.localDetails.sampling.top_p": "Top P",
	"settingsProviders.localDetails.sampling.top_k": "Top K",
	"settingsProviders.localDetails.sampling.min_p": "Min P",
	"settingsProviders.localDetails.sampling.repeat_penalty":
		"Repeat penalty",
	"settingsProviders.localDetails.sampling.repeat_last_n": "Repeat last N",
	"settingsProviders.localDetails.sampling.num_predict":
		"Max output tokens",
	"settingsProviders.localDetails.sampling.seed": "Seed",
	"settingsProviders.localDetails.fallbackNoLimit": "-1 (no limit)",
	"settingsProviders.localDetails.fallbackRandom": "0 (random)",
	"settingsProviders.localDetails.hintSetByModel": "Set by the model",
	"settingsProviders.localDetails.hintOllamaDefault": "Ollama default",
	"settingsProviders.localDetails.stopSequences": "Stop sequences",
	"settingsProviders.localDetails.promptTemplate": "Prompt template",
	"settingsProviders.localDetails.systemPrompt": "System prompt",
	"settingsProviders.localDetails.modelfile": "Modelfile",
	"settingsProviders.localDetails.license": "License",
	"settingsProviders.localDetails.advancedNoteBefore":
		"To change these, build your own variant of the model from a",
	"settingsProviders.localDetails.advancedNoteAfter":
		"with `ollama create`. It then shows up under Downloaded models.",
	"settingsProviders.localDetails.loadConfig.context_length":
		"Context length",
	"settingsProviders.localDetails.loadConfig.flash_attention":
		"Flash attention",
	"settingsProviders.localDetails.loadConfig.offload_kv_cache_to_gpu":
		"KV cache on GPU",
	"settingsProviders.localDetails.loadConfig.eval_batch_size":
		"Evaluation batch size",
	"settingsProviders.localDetails.loadConfig.parallel":
		"Parallel requests",
	"settingsProviders.localDetails.loadConfig.num_experts": "Active experts",
	"settingsProviders.localDetails.loadConfig.speculative_draft_model":
		"Draft model",
	"settingsProviders.localDetails.capability.completion": "Chat",
	"settingsProviders.localDetails.capability.tools": "Tool use",
	"settingsProviders.localDetails.capability.thinking": "Thinking",
	"settingsProviders.localDetails.capability.vision": "Vision",
	"settingsProviders.localDetails.capability.insert":
		"Fill-in-the-middle",
	"settingsProviders.localDetails.capability.embedding": "Embeddings",
	// --- Provider list / detail ------------------------------------------
	"settingsProviders.providerList.featuredRecommended": "Recommended",
	"settingsProviders.providerList.featuredFree": "Free",
	"settingsProviders.providerList.authKind.signIn": "Sign in",
	"settingsProviders.providerList.authKind.localCli": "Local CLI",
	"settingsProviders.providerList.authKind.apiKey": "API key",
	"settingsProviders.providerList.configured": "Configured",
	"settingsProviders.providerList.bringYourOwnKey": "Bring your own key",
	"settingsProviders.providerList.connectToStart":
		"Connect a provider to start using models.",
	"settingsProviders.providerList.configuredAvailable":
		"{configured} configured · {available} available",
	"settingsProviders.providerList.addProvider": "Add provider",
	"settingsProviders.providerList.searchProvidersAria":
		"Search model providers",
	"settingsProviders.providerList.searchProvidersPlaceholder":
		"Search providers",
	"settingsProviders.providerList.clearSearchAria": "Clear provider search",
	"settingsProviders.providerList.modelProvidersAria": "Model providers",
	"settingsProviders.providerList.noProvidersMatch":
		"No providers match \"{query}\".",
	"settingsProviders.providerList.sectionPopular": "Popular",
	"settingsProviders.providerList.sectionAllProviders": "All providers",
	"settingsProviders.providerList.signInOrKeyHint":
		"Sign in or add an API key to connect.",
	"settingsProviders.providerList.getApiKey": "Get a {name} API key",
	"settingsProviders.providerList.notSet": "Not set",
	"settingsProviders.providerList.hideSecret": "Hide secret",
	"settingsProviders.providerList.showSecret": "Show secret",
	"settingsProviders.providerList.copyField": "Copy {label}",
	"settingsProviders.providerList.signedInViaBrowser": "Signed in via browser",
	"settingsProviders.providerList.oauthNoKeyNeeded":
		"This provider authenticates with your account — no API key needed.",
	"settingsProviders.providerList.configuredWithApiKey":
		"Configured with an API key.",
	"settingsProviders.providerList.signInTo": "Sign in to {name}",
	"settingsProviders.providerList.connectsThroughBrowser":
		"Connects through your browser. No API key needed.",
	"settingsProviders.providerList.waitingForBrowser":
		"Waiting for browser...",
	"settingsProviders.providerList.signInWithBrowser": "Sign in with browser",
	"settingsProviders.providerList.confirmCode":
		"Confirm this code in your browser:",
	"settingsProviders.providerList.useApiKeyInstead": "Use an API key instead",
	"settingsProviders.providerList.usesLocalCli": "Uses your local CLI sign-in",
	"settingsProviders.providerList.localCliHint":
		"Credentials come from the provider's own CLI on this machine — no API key needed.",
	"settingsProviders.providerList.connect": "Connect",
	"settingsProviders.providerList.savingApiKeyHint":
		"Saving an API key configures this provider automatically. Use Connect if it reads credentials from your environment or a local endpoint.",
	"settingsProviders.providerList.backToProviders": "Back to providers",
	"settingsProviders.providerList.notConfigured": "Not configured",
	"settingsProviders.providerList.changesSavedAutomatically":
		"Changes to the fields below are saved automatically.",
	"settingsProviders.providerList.signOut": "Sign out",
	"settingsProviders.providerList.disconnect": "Disconnect",
	"settingsProviders.providerList.models": "Models",
	"settingsProviders.providerList.refreshModelsAria": "Refresh models",
	"settingsProviders.providerList.addModelAria": "Add model",
	"settingsProviders.providerList.newModelIdAria": "New model ID",
	"settingsProviders.providerList.modelIdPlaceholder": "Model ID",
	"settingsProviders.providerList.add": "Add",
	"settingsProviders.providerList.cancel": "Cancel",
	"settingsProviders.providerList.searchModelsAria": "Search models",
	"settingsProviders.providerList.searchModelsPlaceholder":
		"Search models by name or ID",
	"settingsProviders.providerList.modelsAria": "Models",
	"settingsProviders.providerList.fileSupport": "File support",
	"settingsProviders.providerList.imageSupport": "Image support",
	"settingsProviders.providerList.audioSupport": "Audio support",
	"settingsProviders.providerList.reasoningSupport": "Reasoning support",
	"settingsProviders.providerList.copyModelIdTitle": "Copy model ID",
	"settingsProviders.providerList.copyModelIdAria": "Copy model ID {id}",
	"settingsProviders.providerList.copied": "Copied",
	"settingsProviders.providerList.unfavorite": "Unfavorite {name}",
	"settingsProviders.providerList.favorite": "Favorite {name}",
	"settingsProviders.providerList.noModelsMatch":
		"No models match \"{query}\".",
	"settingsProviders.providerList.loadingModels": "Loading models...",
	"settingsProviders.providerList.noModelsAvailable":
		"No models available. Click refresh to load models.",
	// --- Local models ----------------------------------------------------
	"settingsProviders.localModels.fitGreat": "Runs well on this machine",
	"settingsProviders.localModels.fitSlow": "Will run slowly on this machine",
	"settingsProviders.localModels.fitTooLarge": "Too large for this machine",
	"settingsProviders.localModels.capTools": "Tools",
	"settingsProviders.localModels.capThinking": "Thinking",
	"settingsProviders.localModels.capVision": "Vision",
	"settingsProviders.localModels.runtimeBlurbOllama":
		"Lightweight and open source. Runs quietly in the background.",
	"settingsProviders.localModels.runtimeBlurbLmStudio":
		"Desktop app with its own model browser. Runs MLX models for extra speed on Apple Silicon.",
	"settingsProviders.localModels.hardwareUnified":
		"{cpu} · {memory} unified memory",
	"settingsProviders.localModels.hardwareGpu": "{gpus} · {memory} RAM",
	"settingsProviders.localModels.hardwareNoGpu":
		"{cpu} · {memory} RAM · No supported GPU detected",
	"settingsProviders.localModels.loadedPlacement": "Loaded {placement}",
	"settingsProviders.localModels.loaded": "Loaded",
	"settingsProviders.localModels.upTo": "up to {context}",
	"settingsProviders.localModels.runModelsWith": "Run models with",
	"settingsProviders.localModels.localModelRuntimeAria":
		"Local model runtime",
	"settingsProviders.localModels.statusRunning": "Running",
	"settingsProviders.localModels.statusNotRunning": "Not running",
	"settingsProviders.localModels.statusNotInstalled": "Not installed",
	"settingsProviders.localModels.serverLabel": "Server:",
	"settingsProviders.localModels.change": "Change",
	"settingsProviders.localModels.invalidUrl": "{url} isn't a valid URL.",
	"settingsProviders.localModels.serverUrlLabel": "{name} server URL",
	"settingsProviders.localModels.serverUrlPlaceholder":
		"{default} (leave empty for the default)",
	"settingsProviders.localModels.apiKey": "API key",
	"settingsProviders.localModels.apiKeyPlaceholder":
		"Only if the server requires one. Leave empty to keep the saved key.",
	"settingsProviders.localModels.waitForAction":
		"Wait for the current action to finish",
	"settingsProviders.localModels.save": "Save",
	"settingsProviders.localModels.cancel": "Cancel",
	"settingsProviders.localModels.didNotRespond":
		"{name} didn't respond in time. Try opening it yourself.",
	"settingsProviders.localModels.recommendedForYou": "Recommended for you",
	"settingsProviders.localModels.inUse": "In use",
	"settingsProviders.localModels.modelPage": "Model page",
	"settingsProviders.localModels.contextLength": "Context length",
	"settingsProviders.localModels.contextLengthFor":
		"Context length for {name}",
	"settingsProviders.localModels.downloadingOf":
		"Downloading {completed} of {total}",
	"settingsProviders.localModels.downloadingAria": "Downloading {name}",
	"settingsProviders.localModels.download": "Download",
	"settingsProviders.localModels.downloadWithSize": "Download ({size} GB)",
	"settingsProviders.localModels.notEnoughDisk":
		"Not enough disk space ({free} free)",
	"settingsProviders.localModels.applyContextLength": "Apply context length",
	"settingsProviders.localModels.useWithHopline": "Use with Hopline",
	"settingsProviders.localModels.loadingEllipsis": "Loading…",
	"settingsProviders.localModels.load": "Load",
	"settingsProviders.localModels.unload": "Unload",
	"settingsProviders.localModels.details": "Details",
	"settingsProviders.localModels.deleteNotDeletable":
		"Hopline can only delete LM Studio Hub models with one variant, on this computer. Remove this one in {runtime}.",
	"settingsProviders.localModels.delete": "Delete",
	"settingsProviders.localModels.headerDescBefore":
		"Run models on your own machine with Ollama or LM Studio. Download one, then click",
	"settingsProviders.localModels.headerDescAfter":
		"to switch Hopline to it with the right settings.",
	"settingsProviders.localModels.localModelsTitle": "Local Models",
	"settingsProviders.localModels.yourMachine": "Your machine",
	"settingsProviders.localModels.gpuBudget":
		"Models needing up to ~{gb} GB run fully on the GPU.",
	"settingsProviders.localModels.cpuOnlyBudget":
		"Without a supported GPU, models run on the CPU and respond slowly.",
	"settingsProviders.localModels.loadedInMemory": "Loaded in memory",
	"settingsProviders.localModels.memoryOf": "{used} of {total} memory",
	"settingsProviders.localModels.memoryUseAria": "{name} memory use",
	"settingsProviders.localModels.downloadedModels": "Downloaded models",
	"settingsProviders.localModels.countModels": "{count} {unit} · {size}",
	"settingsProviders.localModels.unitModel": "model",
	"settingsProviders.localModels.unitModels": "models",
	"settingsProviders.localModels.recommendedModels": "Recommended models",
	"settingsProviders.localModels.detailsUpTo":
		"{id} · {size} GB download · needs ~{memory} GB memory · {context}",
	"settingsProviders.localModels.downloadAnother": "Download another model",
	"settingsProviders.localModels.modelNameOrLink":
		"Model name or Hugging Face link",
	"settingsProviders.localModels.storageModels": "Models {size}",
	"settingsProviders.localModels.storageOther": "Other files {size}",
	"settingsProviders.localModels.storageFree": "Free {size}",
	"settingsProviders.localModels.ollamaIdleNoteBefore":
		"Models loaded here stay in memory until you unload them. A model Ollama loads on its own, when a message arrives for it, is unloaded after a few minutes idle (configurable with",
	"settingsProviders.localModels.ollamaIdleNoteAfter": ").",
	"settingsProviders.localModels.lmStudioIdleNote":
		"Models loaded here stay in memory until you unload them. A model LM Studio loads on its own, when a message arrives for it, uses LM Studio's default context length and is unloaded after an hour idle.",
	"settingsProviders.localModels.deleteTitle": "Delete {name}?",
	"settingsProviders.localModels.deleteDesc":
		"This frees {size} on your disk. You can download it again anytime.",
	"settingsProviders.localModels.deleteActiveNote":
		"Hopline is set to use this model, so pick another one before your next message.",
	// --- MCP servers -----------------------------------------------------
	"settingsProviders.mcp.transportStdio": "Local · stdio",
	"settingsProviders.mcp.transportSse": "Remote · SSE (legacy)",
	"settingsProviders.mcp.transportStreamableHttp": "Remote · Streamable HTTP",
	"settingsProviders.mcp.errNameRequired": "Server name is required.",
	"settingsProviders.mcp.errCommandRequired":
		"Command is required for local servers.",
	"settingsProviders.mcp.errUrlRequired":
		"Server URL is required for remote servers.",
	"settingsProviders.mcp.enableAria": "Enable {name}",
	"settingsProviders.mcp.editAria": "Edit {name}",
	"settingsProviders.mcp.deleteAria": "Delete {name}",
	"settingsProviders.mcp.labelCommand": "Command:",
	"settingsProviders.mcp.labelArgs": "Args:",
	"settingsProviders.mcp.labelCwd": "CWD:",
	"settingsProviders.mcp.labelUrl": "URL:",
	"settingsProviders.mcp.labelEnv": "Env:",
	"settingsProviders.mcp.labelHeaders": "Headers:",
	"settingsProviders.mcp.marketplace": "Marketplace",
	"settingsProviders.mcp.invalidConfiguration": "Invalid configuration",
	"settingsProviders.mcp.waitingOAuth": "Waiting for OAuth authorization",
	"settingsProviders.mcp.oauthRequired": "OAuth authorization required",
	"settingsProviders.mcp.waitingOAuthHint":
		"Complete sign-in in your browser, or select Cancel to stop waiting.",
	"settingsProviders.mcp.connectOAuthHint":
		"Select Connect to sign in with your browser. The server will remain off until authorization succeeds.",
	"settingsProviders.mcp.cancelOAuthAria": "Cancel OAuth for {name}",
	"settingsProviders.mcp.connectOAuthAria": "Connect {name} with OAuth",
	"settingsProviders.mcp.cancel": "Cancel",
	"settingsProviders.mcp.connect": "Connect",
	"settingsProviders.mcp.connectionFailed": "Connection failed",
	"settingsProviders.mcp.oauthConnected": "OAuth connected",
	"settingsProviders.mcp.addMcpServer": "Add MCP Server",
	"settingsProviders.mcp.headerDescWithFile":
		"Editing this list updates hopline_mcp_settings.json.",
	"settingsProviders.mcp.headerDescNoFile":
		"No MCP settings file found yet. Add a server to create it.",
	"settingsProviders.mcp.title": "MCP Servers",
	"settingsProviders.mcp.fromSettingsFile": "From settings file",
	"settingsProviders.mcp.settingsPathLabel": "MCP settings path:",
	"settingsProviders.mcp.openSettingsFile": "Open settings file",
	"settingsProviders.mcp.dialogEdit": "Edit MCP Server",
	"settingsProviders.mcp.dialogAdd": "Add MCP Server",
	"settingsProviders.mcp.dialogDescEdit":
		"Update the MCP server stored in ",
	"settingsProviders.mcp.dialogDescAdd": "The server is saved to ",
	"settingsProviders.mcp.serverName": "Server name",
	"settingsProviders.mcp.serverType": "Server type",
	"settingsProviders.mcp.local": "Local",
	"settingsProviders.mcp.localDesc":
		"Runs a command on this machine (stdio). Recommended when available.",
	"settingsProviders.mcp.remote": "Remote",
	"settingsProviders.mcp.remoteDesc":
		"Connects to a hosted server over HTTP by URL.",
	"settingsProviders.mcp.command": "Command",
	"settingsProviders.mcp.args": "Args",
	"settingsProviders.mcp.envVars": "Environment variables",
	"settingsProviders.mcp.removeEnvVarAria": "Remove env var {key}",
	"settingsProviders.mcp.serverUrl": "Server URL",
	"settingsProviders.mcp.headers": "Headers",
	"settingsProviders.mcp.transport": "Transport",
	"settingsProviders.mcp.selectTransport": "Select transport",
	"settingsProviders.mcp.streamableHttpRecommended":
		"Streamable HTTP (recommended)",
	"settingsProviders.mcp.sseLegacy": "SSE (legacy)",
	"settingsProviders.mcp.advanced": "Advanced",
	"settingsProviders.mcp.workingDirectory": "Working directory",
	"settingsProviders.mcp.metadataJson": "Metadata JSON",
	"settingsProviders.mcp.enabled": "Enabled",
	"settingsProviders.mcp.enabledDesc":
		"Disable the server without removing it from settings.",
	"settingsProviders.mcp.enableMcpServerAria": "Enable MCP server",
	"settingsProviders.mcp.saving": "Saving...",
	"settingsProviders.mcp.saveChanges": "Save changes",
	"settingsProviders.mcp.addServer": "Add server",
	"settingsProviders.mcp.deleteTitle": "Delete MCP Server",
	"settingsProviders.mcp.deleteConfirm":
		"Delete MCP server \"{name}\" from settings?",
	"settingsProviders.mcp.deleteFallback":
		"Delete this MCP server from settings?",
	"settingsProviders.mcp.delete": "Delete",
	// --- Channels --------------------------------------------------------
	"settingsProviders.channels.title": "Channels",
	"settingsProviders.channels.requiredField": "{label} is required",
	"settingsProviders.channels.requiredToConnect":
		"Required to connect this channel.",
	"settingsProviders.channels.optionalSetting": "Optional channel setting.",
	"settingsProviders.channels.showField": "Show {label}",
	"settingsProviders.channels.hideField": "Hide {label}",
	"settingsProviders.channels.refreshChannels": "Refresh channels",
	"settingsProviders.channels.headerDesc":
		"Connect messaging platforms so you can chat with Hopline anywhere. Click on a channel name to view or edit its configuration.",
	"settingsProviders.channels.loadFailed":
		"Failed to load channels: {error}",
	"settingsProviders.channels.searchChannels": "Search channels",
	"settingsProviders.channels.searchChannelsPlaceholder":
		"Search channels...",
	"settingsProviders.channels.loadingChannels": "Loading channels...",
	"settingsProviders.channels.noChannelsAvailable":
		"No connector channels are available.",
	"settingsProviders.channels.connectionAria": "{name} connection",
	"settingsProviders.channels.active": "Active",
	"settingsProviders.channels.activeConnection": "connection",
	"settingsProviders.channels.activeConnections": "connections",
	"settingsProviders.channels.restrictAccess": "Restrict access",
	"settingsProviders.channels.reset": "Reset",
	"settingsProviders.channels.close": "Close",
	"settingsProviders.channels.save": "Save",
	"settingsProviders.channels.saving": "Saving...",
	"settingsProviders.channels.noChannelsMatch":
		"No channels match \"{query}\".",
	"settingsProviders.channels.resetTitle": "Reset {name}?",
	"settingsProviders.channels.resetDescSingle":
		"This stops the active {name} connector. You will need to save its credentials to connect it again.",
	"settingsProviders.channels.resetDescMany":
		"This stops all {count} active {name} connectors. You will need to save its credentials to connect it again.",
	"settingsProviders.channels.cancel": "Cancel",
	// --- Composio connectors ---------------------------------------------
	"settingsProviders.composio.view": "View",
	"settingsProviders.composio.uninstall": "Uninstall",
	"settingsProviders.composio.cancel": "Cancel",
	"settingsProviders.composio.install": "Install",
	"settingsProviders.composio.loadConnectorsFailed":
		"Failed to load connectors: {error}",
	"settingsProviders.composio.loadingConnectorsAria": "Loading connectors",
	"settingsProviders.composio.notAvailable": "Connectors aren't available.",
	"settingsProviders.composio.loadingCatalogAria":
		"Loading connector catalog",
	"settingsProviders.composio.retry": "Retry",
	"settingsProviders.composio.noConnectorsMatch":
		"No connectors match \"{query}\".",
	"settingsProviders.composio.noConnectorsAvailable":
		"No connectors are available for your account yet.",
	"settingsProviders.composio.showingPreview":
		"Showing the {count} most-used connectors — search to find {hidden} more.",
	"settingsProviders.composio.installedIntro":
		"Connect your accounts to give Hopline tools for your favorite apps. Tools become available in new sessions.",
	"settingsProviders.composio.refreshConnectorsAria": "Refresh connectors",
	"settingsProviders.composio.refreshFailed":
		"Failed to refresh connectors: {error}",
	"settingsProviders.composio.installed": "Installed",
	"settingsProviders.composio.searchInstalled":
		"Search installed connectors",
	"settingsProviders.composio.noInstalledMatch":
		"No installed connectors match \"{query}\".",
	"settingsProviders.composio.noInstalled":
		"No connectors installed. Install a connector below or ask Hopline about it in a task.",
	"settingsProviders.composio.suggested": "Suggested",
	"settingsProviders.composio.suggestedDesc":
		"Connector combinations that work well together. Install the ones you are missing to unlock the workflow.",
	"settingsProviders.composio.browse": "Browse",
	"settingsProviders.composio.searchAll": "Search all connectors",
	"settingsProviders.composio.betaIntro":
		"Connect your accounts to give Hopline tools for your favorite apps. Tools will become available in new sessions.",
	"settingsProviders.composio.searchConnectors": "Search connectors",
	"settingsProviders.composio.loadingAccountAria": "Loading account",
	"settingsProviders.composio.notEnabledTitle":
		"Connectors aren't enabled for your account yet",
	"settingsProviders.composio.notEnabledDesc":
		"Connectors are rolling out in beta. Once your Hopline account has access, Gmail, Slack, GitHub, and hundreds of other apps will show up here with one-click install.",
	"settingsProviders.composio.signInTitle": "Sign in to Hopline to use connectors",
	"settingsProviders.composio.signInDesc":
		"Connectors give Hopline tools for Gmail, Slack, GitHub, and hundreds of other apps with a quick sign-in to each, no API keys. They require a Hopline account.",
	"settingsProviders.composio.checkAgain": "Check again",
	"settingsProviders.composio.waitingForBrowser": "Waiting for browser…",
	"settingsProviders.composio.signIn": "Sign in",
	"settingsProviders.composio.createAccount": "Create account",
	"settingsProviders.composio.confirmCode":
		"Confirm this code in your browser:",
	"settingsProviders.composio.authorizing": "Authorizing…",
	"settingsProviders.composio.toolCountOne": "{count} tool",
	"settingsProviders.composio.toolCountMany": "{count} tools",
	"settingsProviders.composio.openDetailsAria": "Open {name} details",
	"settingsProviders.composio.cancelConnectorAria": "Cancel {name}",
	"settingsProviders.composio.installConnectorAria": "Install {name}",
	"settingsProviders.composio.category": "Category",
	"settingsProviders.composio.connected": "Connected",
	"settingsProviders.composio.toolsLabel": "Tools",
	"settingsProviders.composio.finishAuthorizing":
		"Finish authorizing {name} in your browser…",
	// --- Extensions / customization --------------------------------------
	"settingsProviders.extensions.sectionDesc.rules":
		"Review project and global rule files that shape Hopline behavior.",
	"settingsProviders.extensions.sectionDesc.hooks":
		"Inspect hook configuration and recent execution status.",
	"settingsProviders.extensions.sectionDesc.mcp":
		"Manage installed MCP servers and add new servers from the marketplace.",
	"settingsProviders.extensions.sectionDesc.skills":
		"Manage installed skills and add new skills from the marketplace.",
	"settingsProviders.extensions.sectionDesc.agents":
		"Review configured agents discovered from local settings.",
	"settingsProviders.extensions.sectionDesc.plugins":
		"Manage installed plugins and add new plugins from the marketplace.",
	"settingsProviders.extensions.sectionDesc.tools":
		"Inspect built-in tools and tools contributed by plugins.",
	"settingsProviders.extensions.tab.Rules": "Rules",
	"settingsProviders.extensions.tab.Hooks": "Hooks",
	"settingsProviders.extensions.tab.MCP": "MCP",
	"settingsProviders.extensions.tab.Skills": "Skills",
	"settingsProviders.extensions.tab.Agents": "Agents",
	"settingsProviders.extensions.tab.Plugins": "Plugins",
	"settingsProviders.extensions.tab.Tools": "Tools",
	"settingsProviders.extensions.scopeGlobal": "Global",
	"settingsProviders.extensions.scopeProject": "Project",
	"settingsProviders.extensions.toolNameRequired": "tool name is required",
	"settingsProviders.extensions.uninstalled": "Uninstalled {name}.",
	"settingsProviders.extensions.never": "never",
	"settingsProviders.extensions.uninstalling": "Uninstalling...",
	"settingsProviders.extensions.uninstall": "Uninstall",
	"settingsProviders.extensions.moreActionsAria":
		"More actions for {name}",
	"settingsProviders.extensions.copyPath": "Copy path",
	"settingsProviders.extensions.agentPlugin": "Agent Plugin",
	"settingsProviders.extensions.hoplinePlugin": "Hopline Plugin",
	"settingsProviders.extensions.toggleWorkflowNotSupported":
		"Toggling workflows isn't supported yet",
	"settingsProviders.extensions.togglingRulesNotSupported":
		"Toggling rules isn't supported yet",
	"settingsProviders.extensions.toggleName": "Toggle {name}",
	"settingsProviders.extensions.enablePluginToInspect":
		"Enable this plugin to inspect its dynamic contributions.",
	"settingsProviders.extensions.contributions": "Contributions",
	"settingsProviders.extensions.noPluginContributions":
		"No plugin contributions found.",
	"settingsProviders.extensions.noLaunchCommand":
		"No launch command configured.",
	"settingsProviders.extensions.disabled": "Disabled",
	"settingsProviders.extensions.marketplace": "Marketplace",
	"settingsProviders.extensions.loadListsFailed":
		"Failed to load configuration lists: {error}",
	"settingsProviders.extensions.partialResults": "Partial results",
	"settingsProviders.extensions.installed": "Installed",
	"settingsProviders.extensions.noRulesFound": "No rules found.",
	"settingsProviders.extensions.executionStatusNote":
		"Execution status is based on hook events in session {id}.",
	"settingsProviders.extensions.lastRun": "Last run:",
	"settingsProviders.extensions.executedCount": "{count} executed",
	"settingsProviders.extensions.neverExecuted": "never executed",
	"settingsProviders.extensions.noHooksFound": "No hooks found.",
	"settingsProviders.extensions.skillsIntroBefore":
		"Skills can be invoked in chat with",
	"settingsProviders.extensions.noEnabledSkills":
		"No enabled skills or workflows found.",
	"settingsProviders.extensions.agentsIntro":
		"Configured agents discovered from Documents and settings directories.",
	"settingsProviders.extensions.noAgentsFound": "No configured agents found.",
	"settingsProviders.extensions.pluginsIntro":
		"Hopline and portable Agent Plugins discovered by the shared Hub. Changes apply when a session is rebuilt or started.",
	"settingsProviders.extensions.hoplinePluginsHeading":
		"Hopline Plugins ({count})",
	"settingsProviders.extensions.agentPluginsHeading":
		"Agent Plugins ({count})",
	"settingsProviders.extensions.noHoplinePlugins": "No Hopline Plugins found.",
	"settingsProviders.extensions.noAgentPlugins": "No Agent Plugins found.",
	"settingsProviders.extensions.searchTools": "Search tools",
	"settingsProviders.extensions.builtinTools": "BuiltIn Tools",
	"settingsProviders.extensions.pluginTools": "Plugin Tools",
	"settingsProviders.extensions.disableAllBuiltin":
		"Disable all builtin tools",
	"settingsProviders.extensions.enableAllBuiltin":
		"Enable all builtin tools",
	"settingsProviders.extensions.disableAllPlugin":
		"Disable all plugin tools",
	"settingsProviders.extensions.enableAllPlugin":
		"Enable all plugin tools",
	"settingsProviders.extensions.disableAll": "Disable all",
	"settingsProviders.extensions.enableAll": "Enable all",
	"settingsProviders.extensions.noDescription": "No description available.",
	"settingsProviders.extensions.noBuiltinTools": "No builtin tools found.",
	"settingsProviders.extensions.noPluginTools": "No plugin tools found.",
	"settingsProviders.extensions.noToolsMatch":
		"No tools match your search.",
	"settingsProviders.extensions.typeWorkflow": "workflow",
	"settingsProviders.extensions.typeSkill": "skill",
	"settingsProviders.extensions.groupTools": "Tools",
	"settingsProviders.extensions.groupSkills": "Skills",
	"settingsProviders.extensions.groupRules": "Rules",
	"settingsProviders.extensions.groupHooks": "Hooks",
	"settingsProviders.extensions.groupCommands": "Commands",
	"settingsProviders.extensions.groupMcpServers": "MCP servers",
	"settingsProviders.extensions.groupProviders": "Providers",
	"settingsProviders.extensions.groupCapabilities": "Capabilities",
};
export const zhCN: Record<string, string> = {
	// --- Voice input -----------------------------------------------------
	"settingsProviders.voice.title": "语音输入",
	"settingsProviders.voice.description":
		"不用打字，直接说话：聊天中的麦克风会用此处选择的模型转录你的语音。说话时文本实时出现；点「停止」结束实时会话。",
	"settingsProviders.voice.chooseModelAlert":
		"选择一个流式转录模型以使用实时语音输入。",
	"settingsProviders.voice.retryHint": "重新打开语音设置以重试。",
	"settingsProviders.voice.loadingProviders": "正在加载提供方…",
	"settingsProviders.voice.loadFailed": "加载提供方失败：{error}",
	"settingsProviders.voice.emptyConnected":
		"你配置的提供方均未提供流式语音转文字模型",
	"settingsProviders.voice.emptyNone": "语音输入需要已配置的模型提供方",
	"settingsProviders.voice.emptyHintWithExamples":
		"连接一个提供流式转录模型的提供方，例如 {examples}，此页面将自动解锁。",
	"settingsProviders.voice.emptyHint":
		"连接一个提供流式转录模型的提供方，此页面将自动解锁。",
	"settingsProviders.voice.openModelProviders": "打开模型提供方",
	"settingsProviders.voice.enableTitle": "启用语音输入",
	"settingsProviders.voice.enableDesc":
		"在聊天中启用麦克风按钮。已预选默认模型，可在下方调整。",
	"settingsProviders.voice.saveFailed": "保存语音输入设置失败：{error}",
	"settingsProviders.voice.providerLabel": "提供方",
	"settingsProviders.voice.modelLabel": "模型",
	"settingsProviders.voice.voiceInputModelAria": "语音输入模型",
	"settingsProviders.voice.defaultBadge": "默认",
	"settingsProviders.voice.verifyFailed": "无法验证 {name} 的语音模型。",
	// --- Add provider ----------------------------------------------------
	"settingsProviders.addProvider.heading": "OpenAI 兼容提供方",
	"settingsProviders.addProvider.providerId": "提供方 ID",
	"settingsProviders.addProvider.providerIdHint":
		"在提供方注册表中使用的小写 ID。",
	"settingsProviders.addProvider.duplicateId": "该提供方 ID 已存在。",
	"settingsProviders.addProvider.providerName": "提供方名称",
	"settingsProviders.addProvider.providerNamePlaceholder": "我的提供方",
	"settingsProviders.addProvider.baseUrl": "基础 URL",
	"settingsProviders.addProvider.modelSourceUrl": "模型来源 URL（可选）",
	"settingsProviders.addProvider.modelSourceHint":
		"支持的 JSON：带 `data` 数组的 OpenAI `/models` 格式，或直接的模型数组。",
	"settingsProviders.addProvider.models": "模型",
	"settingsProviders.addProvider.modelsHint":
		"至少添加一个模型，或设置模型来源 URL。",
	"settingsProviders.addProvider.defaultModel": "默认模型",
	"settingsProviders.addProvider.apiKeyOptional": "API 密钥（可选）",
	"settingsProviders.addProvider.hideApiKey": "隐藏 API 密钥",
	"settingsProviders.addProvider.showApiKey": "显示 API 密钥",
	"settingsProviders.addProvider.copyApiKey": "复制 API 密钥",
	"settingsProviders.addProvider.capabilities": "能力",
	"settingsProviders.addProvider.cap.streaming": "流式输出",
	"settingsProviders.addProvider.cap.tools": "工具调用",
	"settingsProviders.addProvider.cap.reasoning": "推理",
	"settingsProviders.addProvider.cap.vision": "视觉",
	"settingsProviders.addProvider.cap.promptCache": "提示词缓存",
	"settingsProviders.addProvider.advanced": "高级设置",
	"settingsProviders.addProvider.timeoutMs": "超时（毫秒）",
	"settingsProviders.addProvider.customHeaders": "自定义请求头",
	"settingsProviders.addProvider.headerNamePlaceholder": "请求头名称",
	"settingsProviders.addProvider.valuePlaceholder": "值",
	"settingsProviders.addProvider.removeHeader": "删除请求头",
	"settingsProviders.addProvider.addHeader": "添加请求头",
	"settingsProviders.addProvider.cancel": "取消",
	"settingsProviders.addProvider.saving": "正在保存…",
	"settingsProviders.addProvider.addProvider": "添加提供方",
	"settingsProviders.addProvider.pageDescription":
		"添加一个 OpenAI 兼容提供方并选择其可用模型。",
	"settingsProviders.addProvider.backToProviders": "返回提供方列表",
	"settingsProviders.addProvider.providers": "提供方",
	// --- Remote environments ---------------------------------------------
	"settingsProviders.remote.refreshAria": "刷新远程环境",
	"settingsProviders.remote.title": "远程环境",
	"settingsProviders.remote.description": "管理你的远程 SSH 主机及其配置。",
	"settingsProviders.remote.errorTitle": "远程环境错误",
	"settingsProviders.remote.sshHosts": "SSH 主机",
	"settingsProviders.remote.newHost": "新主机",
	"settingsProviders.remote.loadingHosts": "正在加载 SSH 主机…",
	"settingsProviders.remote.emptyHosts":
		"暂无 SSH 主机。添加第一个远程环境的地址。",
	"settingsProviders.remote.active": "活动",
	"settingsProviders.remote.addingNewHost": "正在添加新主机…",
	"settingsProviders.remote.savedDestinationHint":
		"如需更改 SSH 主机、用户或端口，请新建一个主机。",
	"settingsProviders.remote.name": "名称",
	"settingsProviders.remote.sshHost": "SSH 主机",
	"settingsProviders.remote.userOptional": "用户（可选）",
	"settingsProviders.remote.port": "端口",
	"settingsProviders.remote.portPlaceholder": "22（默认取自 SSH 配置）",
	"settingsProviders.remote.identityFile": "身份文件（可选）",
	"settingsProviders.remote.identityHint":
		"不支持密码登录。主机密钥必须已在你的 SSH known_hosts 文件中受信任。",
	"settingsProviders.remote.envStatus": "环境状态",
	"settingsProviders.remote.testConnection": "测试连接",
	"settingsProviders.remote.statusEnvironment": "环境",
	"settingsProviders.remote.statusConnection": "连接",
	"settingsProviders.remote.statusTest": "连接测试",
	"settingsProviders.remote.statusHoplineSetup": "Hopline 设置",
	"settingsProviders.remote.remotePrefix": "远程：",
	"settingsProviders.remote.save": "保存",
	"settingsProviders.remote.add": "添加",
	"settingsProviders.remote.deleteTitle": "删除 SSH 主机？",
	"settingsProviders.remote.deleteConfirm":
		"将“{name}”从远程环境中删除？项目和 Hopline 会话数据仍保留在远程主机上。",
	"settingsProviders.remote.deleteFallback":
		"将此 SSH 主机从远程环境中删除？",
	"settingsProviders.remote.cancel": "取消",
	"settingsProviders.remote.delete": "删除",
	"settingsProviders.remote.statusUntested": "未测试",
	"settingsProviders.remote.statusActive": "活动",
	"settingsProviders.remote.statusInactive": "未激活",
	"settingsProviders.remote.statusConnected": "已连接",
	"settingsProviders.remote.statusConnecting": "正在连接",
	"settingsProviders.remote.statusDisconnecting": "正在断开",
	"settingsProviders.remote.statusTesting": "正在测试",
	"settingsProviders.remote.statusInstalling": "正在安装",
	"settingsProviders.remote.statusPassed": "已通过",
	"settingsProviders.remote.statusFailed": "失败",
	"settingsProviders.remote.statusReady": "就绪",
	"settingsProviders.remote.statusError": "错误",
	"settingsProviders.remote.backendNoId": "桌面后端未返回 SSH 配置 ID。",
	// --- Local model details dialog --------------------------------------
	"settingsProviders.localDetails.description":
		"{runtime} 运行此模型时使用的设置。目前为只读。",
	"settingsProviders.localDetails.reading": "正在读取模型详情…",
	"settingsProviders.localDetails.sectionModel": "模型",
	"settingsProviders.localDetails.factArchitecture": "架构",
	"settingsProviders.localDetails.factParameters": "参数量",
	"settingsProviders.localDetails.factQuantization": "量化",
	"settingsProviders.localDetails.factSizeOnDisk": "磁盘占用",
	"settingsProviders.localDetails.factMaxContext": "最大上下文",
	"settingsProviders.localDetails.factEmbeddingSize": "嵌入向量维度",
	"settingsProviders.localDetails.factLayers": "层数",
	"settingsProviders.localDetails.factFormat": "格式",
	"settingsProviders.localDetails.tokens": "{count} 个 token",
	"settingsProviders.localDetails.on": "开启",
	"settingsProviders.localDetails.off": "关闭",
	"settingsProviders.localDetails.sectionHowHoplineRuns": "Hopline 的运行方式",
	"settingsProviders.localDetails.contextWindow": "上下文窗口",
	"settingsProviders.localDetails.contextWindowHint":
		"该模型支持高达 {count}。更大的窗口需要更多内存。",
	"settingsProviders.localDetails.keepLoaded": "保持加载",
	"settingsProviders.localDetails.keepLoadedHintOllama":
		"在 Ollama 服务器上通过 OLLAMA_KEEP_ALIVE 设置。",
	"settingsProviders.localDetails.untilUnloaded": "直到卸载",
	"settingsProviders.localDetails.ollamaDefaultKeep":
		"最后使用后 5 分钟（Ollama 默认）",
	"settingsProviders.localDetails.lmStudioKeepHint":
		"LM Studio 自行加载的模型在空闲一小时后卸载。",
	"settingsProviders.localDetails.lmStudioKeepValue":
		"从 Hopline 加载时，直到卸载",
	"settingsProviders.localDetails.thinking": "思考",
	"settingsProviders.localDetails.thinkingFollows":
		"跟随编辑器的「思考」级别",
	"settingsProviders.localDetails.thinkingNotSupported": "此模型不支持",
	"settingsProviders.localDetails.responseTimeout": "响应超时",
	"settingsProviders.localDetails.responseTimeoutHint":
		"包含模型加载时间，因此慢速硬件上的大型模型可能触发此限制。",
	"settingsProviders.localDetails.responseTimeoutValue":
		"5 分钟内开始响应（默认）",
	"settingsProviders.localDetails.sectionLoadSettings": "加载设置",
	"settingsProviders.localDetails.loadSettingsEmpty":
		"加载模型以查看 LM Studio 加载它时使用的设置。",
	"settingsProviders.localDetails.loadSettingsDefaultsNote":
		"采样和加载的默认值按模型在 LM Studio 的「我的模型」中设置。",
	"settingsProviders.localDetails.sectionSampling": "采样",
	"settingsProviders.localDetails.sectionAdvanced": "高级",
	"settingsProviders.localDetails.sampling.temperature": "温度",
	"settingsProviders.localDetails.sampling.top_p": "Top P",
	"settingsProviders.localDetails.sampling.top_k": "Top K",
	"settingsProviders.localDetails.sampling.min_p": "Min P",
	"settingsProviders.localDetails.sampling.repeat_penalty": "重复惩罚",
	"settingsProviders.localDetails.sampling.repeat_last_n": "重复最近 N",
	"settingsProviders.localDetails.sampling.num_predict": "最大输出 token",
	"settingsProviders.localDetails.sampling.seed": "种子",
	"settingsProviders.localDetails.fallbackNoLimit": "-1（无限制）",
	"settingsProviders.localDetails.fallbackRandom": "0（随机）",
	"settingsProviders.localDetails.hintSetByModel": "由模型设置",
	"settingsProviders.localDetails.hintOllamaDefault": "Ollama 默认值",
	"settingsProviders.localDetails.stopSequences": "停止序列",
	"settingsProviders.localDetails.promptTemplate": "提示词模板",
	"settingsProviders.localDetails.systemPrompt": "系统提示词",
	"settingsProviders.localDetails.modelfile": "Modelfile",
	"settingsProviders.localDetails.license": "许可证",
	"settingsProviders.localDetails.advancedNoteBefore":
		"如需更改这些设置，请从一个",
	"settingsProviders.localDetails.advancedNoteAfter":
		"使用 `ollama create` 构建你自己的模型变体，随后它会出现在「已下载模型」下。",
	"settingsProviders.localDetails.loadConfig.context_length": "上下文长度",
	"settingsProviders.localDetails.loadConfig.flash_attention": "Flash 注意力",
	"settingsProviders.localDetails.loadConfig.offload_kv_cache_to_gpu":
		"GPU 上的 KV 缓存",
	"settingsProviders.localDetails.loadConfig.eval_batch_size": "评估批大小",
	"settingsProviders.localDetails.loadConfig.parallel": "并行请求",
	"settingsProviders.localDetails.loadConfig.num_experts": "激活专家数",
	"settingsProviders.localDetails.loadConfig.speculative_draft_model":
		"草稿模型",
	"settingsProviders.localDetails.capability.completion": "对话",
	"settingsProviders.localDetails.capability.tools": "工具使用",
	"settingsProviders.localDetails.capability.thinking": "思考",
	"settingsProviders.localDetails.capability.vision": "视觉",
	"settingsProviders.localDetails.capability.insert": "填充中间",
	"settingsProviders.localDetails.capability.embedding": "嵌入",
	// --- Provider list / detail ------------------------------------------
	"settingsProviders.providerList.featuredRecommended": "推荐",
	"settingsProviders.providerList.featuredFree": "免费",
	"settingsProviders.providerList.authKind.signIn": "登录",
	"settingsProviders.providerList.authKind.localCli": "本地 CLI",
	"settingsProviders.providerList.authKind.apiKey": "API 密钥",
	"settingsProviders.providerList.configured": "已配置",
	"settingsProviders.providerList.bringYourOwnKey": "自带密钥",
	"settingsProviders.providerList.connectToStart": "连接一个提供方以开始使用模型。",
	"settingsProviders.providerList.configuredAvailable":
		"已配置 {configured} 个 · 共 {available} 个可用",
	"settingsProviders.providerList.addProvider": "添加提供方",
	"settingsProviders.providerList.searchProvidersAria": "搜索模型提供方",
	"settingsProviders.providerList.searchProvidersPlaceholder": "搜索提供方",
	"settingsProviders.providerList.clearSearchAria": "清除提供方搜索",
	"settingsProviders.providerList.modelProvidersAria": "模型提供方",
	"settingsProviders.providerList.noProvidersMatch":
		"没有与「{query}」匹配的提供方。",
	"settingsProviders.providerList.sectionPopular": "热门",
	"settingsProviders.providerList.sectionAllProviders": "所有提供方",
	"settingsProviders.providerList.signInOrKeyHint":
		"登录或添加 API 密钥以连接。",
	"settingsProviders.providerList.getApiKey": "获取 {name} API 密钥",
	"settingsProviders.providerList.notSet": "未设置",
	"settingsProviders.providerList.hideSecret": "隐藏密钥",
	"settingsProviders.providerList.showSecret": "显示密钥",
	"settingsProviders.providerList.copyField": "复制 {label}",
	"settingsProviders.providerList.signedInViaBrowser": "已通过浏览器登录",
	"settingsProviders.providerList.oauthNoKeyNeeded":
		"该提供方使用你的账户进行身份验证——无需 API 密钥。",
	"settingsProviders.providerList.configuredWithApiKey": "已使用 API 密钥配置。",
	"settingsProviders.providerList.signInTo": "登录 {name}",
	"settingsProviders.providerList.connectsThroughBrowser":
		"通过浏览器连接。无需 API 密钥。",
	"settingsProviders.providerList.waitingForBrowser": "正在等待浏览器…",
	"settingsProviders.providerList.signInWithBrowser": "通过浏览器登录",
	"settingsProviders.providerList.confirmCode": "在浏览器中确认此代码：",
	"settingsProviders.providerList.useApiKeyInstead": "改用 API 密钥",
	"settingsProviders.providerList.usesLocalCli": "使用本地 CLI 登录",
	"settingsProviders.providerList.localCliHint":
		"凭据来自此机器上提供方自带的 CLI——无需 API 密钥。",
	"settingsProviders.providerList.connect": "连接",
	"settingsProviders.providerList.savingApiKeyHint":
		"保存 API 密钥将自动配置此提供方。如果它从环境或本地端点读取凭据，请使用「连接」。",
	"settingsProviders.providerList.backToProviders": "返回提供方列表",
	"settingsProviders.providerList.notConfigured": "未配置",
	"settingsProviders.providerList.changesSavedAutomatically":
		"对以下字段的更改会自动保存。",
	"settingsProviders.providerList.signOut": "退出登录",
	"settingsProviders.providerList.disconnect": "断开连接",
	"settingsProviders.providerList.models": "模型",
	"settingsProviders.providerList.refreshModelsAria": "刷新模型",
	"settingsProviders.providerList.addModelAria": "添加模型",
	"settingsProviders.providerList.newModelIdAria": "新模型 ID",
	"settingsProviders.providerList.modelIdPlaceholder": "模型 ID",
	"settingsProviders.providerList.add": "添加",
	"settingsProviders.providerList.cancel": "取消",
	"settingsProviders.providerList.searchModelsAria": "搜索模型",
	"settingsProviders.providerList.searchModelsPlaceholder":
		"按名称或 ID 搜索模型",
	"settingsProviders.providerList.modelsAria": "模型",
	"settingsProviders.providerList.fileSupport": "文件支持",
	"settingsProviders.providerList.imageSupport": "图片支持",
	"settingsProviders.providerList.audioSupport": "音频支持",
	"settingsProviders.providerList.reasoningSupport": "推理支持",
	"settingsProviders.providerList.copyModelIdTitle": "复制模型 ID",
	"settingsProviders.providerList.copyModelIdAria": "复制模型 ID {id}",
	"settingsProviders.providerList.copied": "已复制",
	"settingsProviders.providerList.unfavorite": "取消收藏 {name}",
	"settingsProviders.providerList.favorite": "收藏 {name}",
	"settingsProviders.providerList.noModelsMatch":
		"没有与「{query}」匹配的模型。",
	"settingsProviders.providerList.loadingModels": "正在加载模型…",
	"settingsProviders.providerList.noModelsAvailable":
		"没有可用模型。点击刷新以加载模型。",
	// --- Local models ----------------------------------------------------
	"settingsProviders.localModels.fitGreat": "在此机器上运行良好",
	"settingsProviders.localModels.fitSlow": "在此机器上运行较慢",
	"settingsProviders.localModels.fitTooLarge": "在此机器上过大",
	"settingsProviders.localModels.capTools": "工具",
	"settingsProviders.localModels.capThinking": "思考",
	"settingsProviders.localModels.capVision": "视觉",
	"settingsProviders.localModels.runtimeBlurbOllama":
		"轻量且开源。在后台静默运行。",
	"settingsProviders.localModels.runtimeBlurbLmStudio":
		"带有自带模型浏览器的桌面应用。在 Apple Silicon 上以 MLX 模型获得额外速度。",
	"settingsProviders.localModels.hardwareUnified":
		"{cpu} · {memory} 统一内存",
	"settingsProviders.localModels.hardwareGpu": "{gpus} · {memory} 内存",
	"settingsProviders.localModels.hardwareNoGpu":
		"{cpu} · {memory} 内存 · 未检测到受支持的 GPU",
	"settingsProviders.localModels.loadedPlacement": "已加载 {placement}",
	"settingsProviders.localModels.loaded": "已加载",
	"settingsProviders.localModels.upTo": "高达 {context}",
	"settingsProviders.localModels.runModelsWith": "使用以下方式运行模型",
	"settingsProviders.localModels.localModelRuntimeAria": "本地模型运行时",
	"settingsProviders.localModels.statusRunning": "运行中",
	"settingsProviders.localModels.statusNotRunning": "未运行",
	"settingsProviders.localModels.statusNotInstalled": "未安装",
	"settingsProviders.localModels.serverLabel": "服务器：",
	"settingsProviders.localModels.change": "更改",
	"settingsProviders.localModels.invalidUrl": "{url} 不是有效的 URL。",
	"settingsProviders.localModels.serverUrlLabel": "{name} 服务器 URL",
	"settingsProviders.localModels.serverUrlPlaceholder":
		"{default}（留空使用默认值）",
	"settingsProviders.localModels.apiKey": "API 密钥",
	"settingsProviders.localModels.apiKeyPlaceholder":
		"仅当服务器要求时填写。留空则保留已保存的密钥。",
	"settingsProviders.localModels.waitForAction": "请等待当前操作完成",
	"settingsProviders.localModels.save": "保存",
	"settingsProviders.localModels.cancel": "取消",
	"settingsProviders.localModels.didNotRespond":
		"{name} 未能及时响应。请尝试自行打开它。",
	"settingsProviders.localModels.recommendedForYou": "为你推荐",
	"settingsProviders.localModels.inUse": "使用中",
	"settingsProviders.localModels.modelPage": "模型页面",
	"settingsProviders.localModels.contextLength": "上下文长度",
	"settingsProviders.localModels.contextLengthFor": "{name} 的上下文长度",
	"settingsProviders.localModels.downloadingOf": "正在下载 {completed} / {total}",
	"settingsProviders.localModels.downloadingAria": "正在下载 {name}",
	"settingsProviders.localModels.download": "下载",
	"settingsProviders.localModels.downloadWithSize": "下载（{size} GB）",
	"settingsProviders.localModels.notEnoughDisk":
		"磁盘空间不足（剩余 {free}）",
	"settingsProviders.localModels.applyContextLength": "应用上下文长度",
	"settingsProviders.localModels.useWithHopline": "在 Hopline 中使用",
	"settingsProviders.localModels.loadingEllipsis": "正在加载…",
	"settingsProviders.localModels.load": "加载",
	"settingsProviders.localModels.unload": "卸载",
	"settingsProviders.localModels.details": "详情",
	"settingsProviders.localModels.deleteNotDeletable":
		"Hopline 只能删除此计算机上 LM Studio Hub 的单变体模型。请在 {runtime} 中删除此模型。",
	"settingsProviders.localModels.delete": "删除",
	"settingsProviders.localModels.headerDescBefore":
		"在你自己的机器上使用 Ollama 或 LM Studio 运行模型。下载一个，然后点击",
	"settingsProviders.localModels.headerDescAfter":
		"以正确设置切换 Hopline 使用它。",
	"settingsProviders.localModels.localModelsTitle": "本地模型",
	"settingsProviders.localModels.yourMachine": "你的机器",
	"settingsProviders.localModels.gpuBudget":
		"需要高达约 {gb} GB 的模型可完全在 GPU 上运行。",
	"settingsProviders.localModels.cpuOnlyBudget":
		"没有受支持的 GPU 时，模型在 CPU 上运行且响应较慢。",
	"settingsProviders.localModels.loadedInMemory": "已载入内存",
	"settingsProviders.localModels.memoryOf": "已用 {used} / {total} 内存",
	"settingsProviders.localModels.memoryUseAria": "{name} 的内存占用",
	"settingsProviders.localModels.downloadedModels": "已下载模型",
	"settingsProviders.localModels.countModels": "{count} {unit} · {size}",
	"settingsProviders.localModels.unitModel": "个模型",
	"settingsProviders.localModels.unitModels": "个模型",
	"settingsProviders.localModels.recommendedModels": "推荐模型",
	"settingsProviders.localModels.detailsUpTo":
		"{id} · 下载 {size} GB · 需要约 {memory} GB 内存 · {context}",
	"settingsProviders.localModels.downloadAnother": "下载其他模型",
	"settingsProviders.localModels.modelNameOrLink":
		"模型名称或 Hugging Face 链接",
	"settingsProviders.localModels.storageModels": "模型 {size}",
	"settingsProviders.localModels.storageOther": "其他文件 {size}",
	"settingsProviders.localModels.storageFree": "剩余 {size}",
	"settingsProviders.localModels.ollamaIdleNoteBefore":
		"在此处加载的模型会保留在内存中，直到你卸载它们。Ollama 自行加载的模型（在有消息到达时）会在空闲几分钟后卸载（可通过",
	"settingsProviders.localModels.ollamaIdleNoteAfter": "配置）。",
	"settingsProviders.localModels.lmStudioIdleNote":
		"在此处加载的模型会保留在内存中，直到你卸载它们。LM Studio 自行加载的模型（在有消息到达时）会使用 LM Studio 的默认上下文长度，并在空闲一小时后卸载。",
	"settingsProviders.localModels.deleteTitle": "删除 {name}？",
	"settingsProviders.localModels.deleteDesc":
		"这将在磁盘上释放 {size}。你可随时重新下载。",
	"settingsProviders.localModels.deleteActiveNote":
		"Hopline 已设置为使用此模型，请在下一条消息前选择另一个模型。",
	// --- MCP servers -----------------------------------------------------
	"settingsProviders.mcp.transportStdio": "本地 · stdio",
	"settingsProviders.mcp.transportSse": "远程 · SSE（旧版）",
	"settingsProviders.mcp.transportStreamableHttp": "远程 · Streamable HTTP",
	"settingsProviders.mcp.errNameRequired": "必须填写服务器名称。",
	"settingsProviders.mcp.errCommandRequired": "本地服务器必须填写命令。",
	"settingsProviders.mcp.errUrlRequired": "远程服务器必须填写服务器 URL。",
	"settingsProviders.mcp.enableAria": "启用 {name}",
	"settingsProviders.mcp.editAria": "编辑 {name}",
	"settingsProviders.mcp.deleteAria": "删除 {name}",
	"settingsProviders.mcp.labelCommand": "命令：",
	"settingsProviders.mcp.labelArgs": "参数：",
	"settingsProviders.mcp.labelCwd": "工作目录：",
	"settingsProviders.mcp.labelUrl": "URL：",
	"settingsProviders.mcp.labelEnv": "环境变量：",
	"settingsProviders.mcp.labelHeaders": "请求头：",
	"settingsProviders.mcp.marketplace": "商店",
	"settingsProviders.mcp.invalidConfiguration": "配置无效",
	"settingsProviders.mcp.waitingOAuth": "正在等待 OAuth 授权",
	"settingsProviders.mcp.oauthRequired": "需要 OAuth 授权",
	"settingsProviders.mcp.waitingOAuthHint":
		"在浏览器中完成登录，或选择「取消」停止等待。",
	"settingsProviders.mcp.connectOAuthHint":
		"选择「连接」通过浏览器登录。授权成功前服务器将保持关闭。",
	"settingsProviders.mcp.cancelOAuthAria": "取消 {name} 的 OAuth",
	"settingsProviders.mcp.connectOAuthAria": "使用 OAuth 连接 {name}",
	"settingsProviders.mcp.cancel": "取消",
	"settingsProviders.mcp.connect": "连接",
	"settingsProviders.mcp.connectionFailed": "连接失败",
	"settingsProviders.mcp.oauthConnected": "OAuth 已连接",
	"settingsProviders.mcp.addMcpServer": "添加 MCP 服务器",
	"settingsProviders.mcp.headerDescWithFile":
		"编辑此列表会更新 hopline_mcp_settings.json。",
	"settingsProviders.mcp.headerDescNoFile":
		"尚未找到 MCP 设置文件。添加一个服务器即可创建它。",
	"settingsProviders.mcp.title": "MCP 服务器",
	"settingsProviders.mcp.fromSettingsFile": "来自设置文件",
	"settingsProviders.mcp.settingsPathLabel": "MCP 设置路径：",
	"settingsProviders.mcp.openSettingsFile": "打开设置文件",
	"settingsProviders.mcp.dialogEdit": "编辑 MCP 服务器",
	"settingsProviders.mcp.dialogAdd": "添加 MCP 服务器",
	"settingsProviders.mcp.dialogDescEdit": "更新存储在以下位置的 MCP 服务器：",
	"settingsProviders.mcp.dialogDescAdd": "服务器将保存到",
	"settingsProviders.mcp.serverName": "服务器名称",
	"settingsProviders.mcp.serverType": "服务器类型",
	"settingsProviders.mcp.local": "本地",
	"settingsProviders.mcp.localDesc":
		"在此机器上运行命令（stdio）。可用时推荐使用。",
	"settingsProviders.mcp.remote": "远程",
	"settingsProviders.mcp.remoteDesc": "通过 URL 通过 HTTP 连接到托管服务器。",
	"settingsProviders.mcp.command": "命令",
	"settingsProviders.mcp.args": "参数",
	"settingsProviders.mcp.envVars": "环境变量",
	"settingsProviders.mcp.removeEnvVarAria": "删除环境变量 {key}",
	"settingsProviders.mcp.serverUrl": "服务器 URL",
	"settingsProviders.mcp.headers": "请求头",
	"settingsProviders.mcp.transport": "传输方式",
	"settingsProviders.mcp.selectTransport": "选择传输方式",
	"settingsProviders.mcp.streamableHttpRecommended": "Streamable HTTP（推荐）",
	"settingsProviders.mcp.sseLegacy": "SSE（旧版）",
	"settingsProviders.mcp.advanced": "高级",
	"settingsProviders.mcp.workingDirectory": "工作目录",
	"settingsProviders.mcp.metadataJson": "元数据 JSON",
	"settingsProviders.mcp.enabled": "已启用",
	"settingsProviders.mcp.enabledDesc": "在不从设置中移除的情况下禁用服务器。",
	"settingsProviders.mcp.enableMcpServerAria": "启用 MCP 服务器",
	"settingsProviders.mcp.saving": "正在保存…",
	"settingsProviders.mcp.saveChanges": "保存更改",
	"settingsProviders.mcp.addServer": "添加服务器",
	"settingsProviders.mcp.deleteTitle": "删除 MCP 服务器",
	"settingsProviders.mcp.deleteConfirm": "从设置中删除 MCP 服务器“{name}”？",
	"settingsProviders.mcp.deleteFallback": "从设置中删除此 MCP 服务器？",
	"settingsProviders.mcp.delete": "删除",
	// --- Channels --------------------------------------------------------
	"settingsProviders.channels.title": "频道",
	"settingsProviders.channels.requiredField": "{label}为必填项",
	"settingsProviders.channels.requiredToConnect": "连接此频道时必填。",
	"settingsProviders.channels.optionalSetting": "可选的频道设置。",
	"settingsProviders.channels.showField": "显示 {label}",
	"settingsProviders.channels.hideField": "隐藏 {label}",
	"settingsProviders.channels.refreshChannels": "刷新频道",
	"settingsProviders.channels.headerDesc":
		"连接消息平台，以便在任何地方与 Hopline 聊天。点击频道名称可查看或编辑其配置。",
	"settingsProviders.channels.loadFailed": "加载频道失败：{error}",
	"settingsProviders.channels.searchChannels": "搜索频道",
	"settingsProviders.channels.searchChannelsPlaceholder": "搜索频道…",
	"settingsProviders.channels.loadingChannels": "正在加载频道…",
	"settingsProviders.channels.noChannelsAvailable": "没有可用的连接器频道。",
	"settingsProviders.channels.connectionAria": "{name} 连接",
	"settingsProviders.channels.active": "活动",
	"settingsProviders.channels.activeConnection": "活动连接",
	"settingsProviders.channels.activeConnections": "活动连接",
	"settingsProviders.channels.restrictAccess": "限制访问",
	"settingsProviders.channels.reset": "重置",
	"settingsProviders.channels.close": "关闭",
	"settingsProviders.channels.save": "保存",
	"settingsProviders.channels.saving": "正在保存…",
	"settingsProviders.channels.noChannelsMatch":
		"没有与「{query}」匹配的频道。",
	"settingsProviders.channels.resetTitle": "重置 {name}？",
	"settingsProviders.channels.resetDescSingle":
		"这将停止活动的 {name} 连接器。你需要重新保存其凭据才能再次连接。",
	"settingsProviders.channels.resetDescMany":
		"这将停止全部 {count} 个活动的 {name} 连接器。你需要重新保存其凭据才能再次连接。",
	"settingsProviders.channels.cancel": "取消",
	// --- Composio connectors ---------------------------------------------
	"settingsProviders.composio.view": "查看",
	"settingsProviders.composio.uninstall": "卸载",
	"settingsProviders.composio.cancel": "取消",
	"settingsProviders.composio.install": "安装",
	"settingsProviders.composio.loadConnectorsFailed": "加载连接器失败：{error}",
	"settingsProviders.composio.loadingConnectorsAria": "正在加载连接器…",
	"settingsProviders.composio.notAvailable": "连接器不可用。",
	"settingsProviders.composio.loadingCatalogAria": "正在加载连接器目录…",
	"settingsProviders.composio.retry": "重试",
	"settingsProviders.composio.noConnectorsMatch":
		"没有与「{query}」匹配的连接器。",
	"settingsProviders.composio.noConnectorsAvailable":
		"你账户下暂无可用连接器。",
	"settingsProviders.composio.showingPreview":
		"正在显示使用最多的 {count} 个连接器——搜索以查找另外 {hidden} 个。",
	"settingsProviders.composio.installedIntro":
		"连接你的账户，为 Hopline 提供你常用应用的工具。工具将在新会话中可用。",
	"settingsProviders.composio.refreshConnectorsAria": "刷新连接器",
	"settingsProviders.composio.refreshFailed": "刷新连接器失败：{error}",
	"settingsProviders.composio.installed": "已安装",
	"settingsProviders.composio.searchInstalled": "搜索已安装的连接器",
	"settingsProviders.composio.noInstalledMatch":
		"没有与「{query}」匹配的已安装连接器。",
	"settingsProviders.composio.noInstalled":
		"尚未安装连接器。在下方安装一个连接器，或在任务中向 Hopline 询问。",
	"settingsProviders.composio.suggested": "推荐",
	"settingsProviders.composio.suggestedDesc":
		"搭配使用效果良好的连接器组合。安装缺失的连接器以解锁工作流程。",
	"settingsProviders.composio.browse": "浏览",
	"settingsProviders.composio.searchAll": "搜索所有连接器",
	"settingsProviders.composio.betaIntro":
		"连接你的账户，为 Hopline 提供你常用应用的工具。工具将在新会话中可用。",
	"settingsProviders.composio.searchConnectors": "搜索连接器",
	"settingsProviders.composio.loadingAccountAria": "正在加载账户…",
	"settingsProviders.composio.notEnabledTitle": "你的账户尚未启用连接器",
	"settingsProviders.composio.notEnabledDesc":
		"连接器正在以测试版形式推出。一旦你的 Hopline 账户获得访问权限，Gmail、Slack、GitHub 及数百个其他应用将以一键安装出现于此处。",
	"settingsProviders.composio.signInTitle": "登录 Hopline 以使用连接器",
	"settingsProviders.composio.signInDesc":
		"连接器通过为每个应用快速登录（无需 API 密钥）为 Hopline 提供 Gmail、Slack、GitHub 及数百个其他应用的工具。需要 Hopline 账户。",
	"settingsProviders.composio.checkAgain": "再次检查",
	"settingsProviders.composio.waitingForBrowser": "正在等待浏览器…",
	"settingsProviders.composio.signIn": "登录",
	"settingsProviders.composio.createAccount": "创建账户",
	"settingsProviders.composio.confirmCode": "在浏览器中确认此代码：",
	"settingsProviders.composio.authorizing": "正在授权…",
	"settingsProviders.composio.toolCountOne": "{count} 个工具",
	"settingsProviders.composio.toolCountMany": "{count} 个工具",
	"settingsProviders.composio.openDetailsAria": "打开 {name} 详情",
	"settingsProviders.composio.cancelConnectorAria": "取消 {name}",
	"settingsProviders.composio.installConnectorAria": "安装 {name}",
	"settingsProviders.composio.category": "类别",
	"settingsProviders.composio.connected": "已连接",
	"settingsProviders.composio.toolsLabel": "工具",
	"settingsProviders.composio.finishAuthorizing":
		"在浏览器中完成 {name} 的授权…",
	// --- Extensions / customization --------------------------------------
	"settingsProviders.extensions.sectionDesc.rules":
		"查看塑造 Hopline 行为的项目与全局规则文件。",
	"settingsProviders.extensions.sectionDesc.hooks":
		"检查钩子配置和最近的执行状态。",
	"settingsProviders.extensions.sectionDesc.mcp":
		"管理已安装的 MCP 服务器，并从商店添加新服务器。",
	"settingsProviders.extensions.sectionDesc.skills":
		"管理已安装的技能，并从商店添加新技能。",
	"settingsProviders.extensions.sectionDesc.agents":
		"查看从本地设置发现的已配置智能体。",
	"settingsProviders.extensions.sectionDesc.plugins":
		"管理已安装的插件，并从商店添加新插件。",
	"settingsProviders.extensions.sectionDesc.tools":
		"检查内置工具和插件提供的工具。",
	"settingsProviders.extensions.tab.Rules": "规则",
	"settingsProviders.extensions.tab.Hooks": "钩子",
	"settingsProviders.extensions.tab.MCP": "MCP",
	"settingsProviders.extensions.tab.Skills": "技能",
	"settingsProviders.extensions.tab.Agents": "智能体",
	"settingsProviders.extensions.tab.Plugins": "插件",
	"settingsProviders.extensions.tab.Tools": "工具",
	"settingsProviders.extensions.scopeGlobal": "全局",
	"settingsProviders.extensions.scopeProject": "项目",
	"settingsProviders.extensions.toolNameRequired": "需要填写工具名称",
	"settingsProviders.extensions.uninstalled": "已卸载 {name}。",
	"settingsProviders.extensions.never": "从未",
	"settingsProviders.extensions.uninstalling": "正在卸载…",
	"settingsProviders.extensions.uninstall": "卸载",
	"settingsProviders.extensions.moreActionsAria": "{name} 的更多操作",
	"settingsProviders.extensions.copyPath": "复制路径",
	"settingsProviders.extensions.agentPlugin": "智能体插件",
	"settingsProviders.extensions.hoplinePlugin": "Hopline 插件",
	"settingsProviders.extensions.toggleWorkflowNotSupported":
		"暂不支持切换工作流",
	"settingsProviders.extensions.togglingRulesNotSupported":
		"暂不支持切换规则",
	"settingsProviders.extensions.toggleName": "切换 {name}",
	"settingsProviders.extensions.enablePluginToInspect":
		"启用此插件以检查其动态贡献。",
	"settingsProviders.extensions.contributions": "贡献",
	"settingsProviders.extensions.noPluginContributions": "未找到插件贡献。",
	"settingsProviders.extensions.noLaunchCommand": "未配置启动命令。",
	"settingsProviders.extensions.disabled": "已禁用",
	"settingsProviders.extensions.marketplace": "商店",
	"settingsProviders.extensions.loadListsFailed": "加载配置列表失败：{error}",
	"settingsProviders.extensions.partialResults": "部分结果",
	"settingsProviders.extensions.installed": "已安装",
	"settingsProviders.extensions.noRulesFound": "未找到规则。",
	"settingsProviders.extensions.executionStatusNote":
		"执行状态基于会话 {id} 中的钩子事件。",
	"settingsProviders.extensions.lastRun": "上次运行：",
	"settingsProviders.extensions.executedCount": "已执行 {count} 次",
	"settingsProviders.extensions.neverExecuted": "从未执行",
	"settingsProviders.extensions.noHooksFound": "未找到钩子。",
	"settingsProviders.extensions.skillsIntroBefore":
		"技能可通过以下方式在聊天中调用",
	"settingsProviders.extensions.noEnabledSkills": "未找到已启用的技能或工作流。",
	"settingsProviders.extensions.agentsIntro":
		"从文档和设置目录中发现的已配置智能体。",
	"settingsProviders.extensions.noAgentsFound": "未找到已配置的智能体。",
	"settingsProviders.extensions.pluginsIntro":
		"由共享 Hub 发现的 Hopline 和可移植智能体插件。更改在会话重建或启动时生效。",
	"settingsProviders.extensions.hoplinePluginsHeading": "Hopline 插件（{count}）",
	"settingsProviders.extensions.agentPluginsHeading": "智能体插件（{count}）",
	"settingsProviders.extensions.noHoplinePlugins": "未找到 Hopline 插件。",
	"settingsProviders.extensions.noAgentPlugins": "未找到智能体插件。",
	"settingsProviders.extensions.searchTools": "搜索工具",
	"settingsProviders.extensions.builtinTools": "内置工具",
	"settingsProviders.extensions.pluginTools": "插件工具",
	"settingsProviders.extensions.disableAllBuiltin": "禁用所有内置工具",
	"settingsProviders.extensions.enableAllBuiltin": "启用所有内置工具",
	"settingsProviders.extensions.disableAllPlugin": "禁用所有插件工具",
	"settingsProviders.extensions.enableAllPlugin": "启用所有插件工具",
	"settingsProviders.extensions.disableAll": "禁用全部",
	"settingsProviders.extensions.enableAll": "启用全部",
	"settingsProviders.extensions.noDescription": "没有可用描述。",
	"settingsProviders.extensions.noBuiltinTools": "未找到内置工具。",
	"settingsProviders.extensions.noPluginTools": "未找到插件工具。",
	"settingsProviders.extensions.noToolsMatch": "没有与你的搜索匹配的工具。",
	"settingsProviders.extensions.typeWorkflow": "工作流",
	"settingsProviders.extensions.typeSkill": "技能",
	"settingsProviders.extensions.groupTools": "工具",
	"settingsProviders.extensions.groupSkills": "技能",
	"settingsProviders.extensions.groupRules": "规则",
	"settingsProviders.extensions.groupHooks": "钩子",
	"settingsProviders.extensions.groupCommands": "命令",
	"settingsProviders.extensions.groupMcpServers": "MCP 服务器",
	"settingsProviders.extensions.groupProviders": "提供方",
	"settingsProviders.extensions.groupCapabilities": "能力",
};
