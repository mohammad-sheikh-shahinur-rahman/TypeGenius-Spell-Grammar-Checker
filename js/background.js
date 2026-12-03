const DEFAULT_SETTINGS =
{
    dictionaryWords: [],
    addToDictionaryFlag: true,
    ignoreAllFlag: true,
    moreSuggestionFlag: true,
    globalExtensionFlag: true,
    suggestionCounter: 3,
    grammarCheckerFlag: true,
    errorPercentageFlag: true,
    permissionToStoreData: false
};

const MAX_PARALLEL_REQUESTS = 4;
const REQUEST_TIMEOUT_MS = 20000;

chrome.runtime.onInstalled.addListener(() =>
{
    initializePopupFlags().catch(error =>
    {
        console.error("TypeGenius could not initialize extension settings:", error);
    });
})

const initializePopupFlags = async () =>
{
    const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
    await chrome.storage.sync.set(settings);
}
const parallelRequests = async (requestObj) =>
{
    const {textContents, hashMap, ignoreAllWords, _BACKEND_API_URL: API, _EXTENSION_VERSION: VERSION} = requestObj;
    if (!Array.isArray(textContents) || !textContents.every(text => typeof text === "string"))
    {
        throw new TypeError("textContents must be an array of strings");
    }
    if (!Array.isArray(hashMap) || !Array.isArray(ignoreAllWords))
    {
        throw new TypeError("hashMap and ignoreAllWords must be arrays");
    }
    if (typeof API !== "string" || new URL(API).protocol !== "https:" || typeof VERSION !== "string")
    {
        throw new TypeError("A valid HTTPS API URL and extension version are required");
    }

    const preferences = await chrome.storage.sync.get(
    {
        grammarCheckerFlag: DEFAULT_SETTINGS.grammarCheckerFlag,
        dictionaryWords: DEFAULT_SETTINGS.dictionaryWords,
        suggestionCounter: DEFAULT_SETTINGS.suggestionCounter,
        permissionToStoreData: DEFAULT_SETTINGS.permissionToStoreData
    });
    const grammarCheckerFlag = preferences.grammarCheckerFlag !== false;
    const dictionaryWords = Array.isArray(preferences.dictionaryWords) ? preferences.dictionaryWords : [];
    const savedSuggestionCounter = Number(preferences.suggestionCounter);
    const suggestionCounter = Number.isInteger(savedSuggestionCounter) && savedSuggestionCounter >= 2 && savedSuggestionCounter <= 10
        ? savedSuggestionCounter
        : DEFAULT_SETTINGS.suggestionCounter;
    const cachedTexts = new Map(hashMap);
    const paragraphIndexArray = textContents.map(text => cachedTexts.has(text));
    const parallelResponses = [];

    for (let start = 0; start < textContents.length; start += MAX_PARALLEL_REQUESTS)
    {
        const batch = [];
        const end = Math.min(start + MAX_PARALLEL_REQUESTS, textContents.length);

        for (let i = start; i < end; i++)
        {
            if (paragraphIndexArray[i])
            {
                batch.push(Promise.resolve({success: false, error: "Skipped request"}));
                continue;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
            batch.push((async () =>
            {
                try
                {
                    const response = await fetch(API,
                    {
                        method: "POST",
                        headers: {"Content-Type": "application/json"},
                        signal: controller.signal,
                        body: JSON.stringify(
                        {
                            service: grammarCheckerFlag ? "grammar" : "spell",
                            content: textContents[i],
                            maxSuggestionCount: suggestionCounter,
                            permissionToStoreData: preferences.permissionToStoreData === true,
                            client: 8,
                            appVersion: VERSION,
                            apiVersion: "2.0",
                            userStoredData:
                            {
                                addToDictionaryTokens: dictionaryWords,
                                ignoreAllTokens: ignoreAllWords,
                                ignoreOnceTokens: []
                            }
                        })
                    });

                    if (!response.ok)
                    {
                        throw new Error(`Spellcheck API returned HTTP ${response.status}`);
                    }

                    const data = await response.json();
                    if (!data || !Array.isArray(data.tokens))
                    {
                        throw new Error("Spellcheck API returned an invalid response");
                    }
                    return {success: true, data};
                }
                catch (error)
                {
                    const message = error.name === "AbortError"
                        ? `Spellcheck API request timed out after ${REQUEST_TIMEOUT_MS} ms`
                        : error.message;
                    return {success: false, error: message};
                }
                finally
                {
                    clearTimeout(timeoutId);
                }
            })());
        }

        parallelResponses.push(...await Promise.allSettled(batch));
    }

    return [paragraphIndexArray, parallelResponses];
}

chrome.runtime.onMessage.addListener((requestObj, sender, response) =>
{
    if (requestObj.request === "removeElement")
    {
        response(sender.url);
        return true;
    }
    if (requestObj.request === "parallelRequestResponse")
    {
        (async () =>
        {
            try
            {
                response(await parallelRequests(requestObj));
            }
            catch (error)
            {
                console.error("TypeGenius background request failed:", error);
                response({success: false, error: error.message});
            }
        })();
        return true;
    }
})
