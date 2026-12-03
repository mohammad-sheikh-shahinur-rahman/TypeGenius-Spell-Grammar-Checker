let slider                      = document.getElementById("mySlider");
let sliderValue                 = document.getElementById("sliderValue");
let pageIconContainer           = document.getElementById("page-icon-container");

///SETTINGS
let moreSuggestionCheckbox      = document.getElementById("more-suggestion");
let addToDictionaryCheckbox     = document.getElementById("add-to-dictionary");
let ignoreAllCheckbox           = document.getElementById("ignore-all");
let grammarCheckerCheckbox      = document.getElementById("grammar-checker");
let errorPercentageCheckbox     = document.getElementById("error-percentage");
let dataStorageConsentCheckbox  = document.getElementById("data-storage-consent");

///PREFERENCE
let globalExtensionCheckbox     = document.getElementById("global-extension");
let localExtensionCheckbox     =  document.getElementById("local-extension");


const tabs  = await chrome.tabs.query({active: true, lastFocusedWindow: true});
// console.log("Tabs: ",tabs);
const url   = new URL(tabs[0].url);
const banglaDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
// console.log("URL: ",url);

const updateLocalExtensionText = () => document.getElementsByClassName("switch-title")[1].innerHTML = `<b>${url.hostname.replace("www.","")}</b> সাইটে এক্সটেনশন ব্যবহার করুন`

const updateSliderVisibility = () =>
{
    if (moreSuggestionCheckbox.checked)
    {
        slider.style.display = "block";
        sliderValue.style.display = "block";
    }
    else
    {
        slider.style.display = "none";
        sliderValue.style.display = "none";
    }
}
const updateCounterValue = () => sliderValue.textContent = String(slider.value).replace(/\d/g,idx => banglaDigits[idx]);

const initializePopup = async () =>
{
    updateLocalExtensionText();

    let dataStorageConsent = await chrome.storage.sync.get({permissionToStoreData: false});
    dataStorageConsentCheckbox.checked = dataStorageConsent.permissionToStoreData === true;
    dataStorageConsentCheckbox.addEventListener("change", async () =>
    {
        await chrome.storage.sync.set({permissionToStoreData: dataStorageConsentCheckbox.checked});
    });

    let errorPercentageFlag = await chrome.storage.sync.get(["errorPercentageFlag"]);
    errorPercentageFlag = errorPercentageFlag["errorPercentageFlag"];
    errorPercentageCheckbox.checked = errorPercentageFlag;
    errorPercentageCheckbox.addEventListener("change", async () => await chrome.storage.sync.set({["errorPercentageFlag"]: errorPercentageCheckbox.checked}));

    let addToDictionaryFlag = await chrome.storage.sync.get(["addToDictionaryFlag"]);
    addToDictionaryFlag = addToDictionaryFlag["addToDictionaryFlag"];
    addToDictionaryCheckbox.checked = addToDictionaryFlag;
    addToDictionaryCheckbox.addEventListener("change", async () => await chrome.storage.sync.set({["addToDictionaryFlag"]: addToDictionaryCheckbox.checked}));

    let ignoreAllFlag = await chrome.storage.sync.get(["ignoreAllFlag"]);
    ignoreAllFlag = ignoreAllFlag["ignoreAllFlag"];
    ignoreAllCheckbox.checked = ignoreAllFlag;
    ignoreAllCheckbox.addEventListener("change", async () => await chrome.storage.sync.set({["ignoreAllFlag"]: ignoreAllCheckbox.checked}));

    let moreSuggestionFlag  = await chrome.storage.sync.get(["moreSuggestionFlag"]);
    moreSuggestionFlag = moreSuggestionFlag["moreSuggestionFlag"];
    moreSuggestionCheckbox.checked = moreSuggestionFlag;

    updateSliderVisibility();

    moreSuggestionCheckbox.addEventListener("change", async () =>
    {
        updateSliderVisibility();
        await chrome.storage.sync.set({["moreSuggestionFlag"]: moreSuggestionCheckbox.checked});
    });

    let suggestionCounter  = await chrome.storage.sync.get(["suggestionCounter"]);
    suggestionCounter = suggestionCounter["suggestionCounter"];
    slider.value = suggestionCounter;

    updateCounterValue();

    slider.addEventListener("input", async () => {
        updateCounterValue();
        await chrome.storage.sync.set({["suggestionCounter"]: slider.value});
    });


    let globalExtensionFlag = await chrome.storage.sync.get(["globalExtensionFlag"]);
    globalExtensionFlag = globalExtensionFlag["globalExtensionFlag"];
    globalExtensionCheckbox.checked = globalExtensionFlag;
    globalExtensionCheckbox.addEventListener("change",async () => {
        await chrome.storage.sync.set({["globalExtensionFlag"]: globalExtensionCheckbox.checked});
    })

    let localExtensionFlag = await chrome.storage.sync.get([url.hostname]);
    localExtensionFlag = localExtensionFlag[url.hostname];
    if(localExtensionFlag === undefined)localExtensionFlag=true;
    localExtensionCheckbox.checked = localExtensionFlag;

    localExtensionCheckbox.addEventListener("change",async () => {
        await chrome.storage.sync.set({[url.hostname]: localExtensionCheckbox.checked});
    })


    let grammarCheckerFlag = await chrome.storage.sync.get(["grammarCheckerFlag"]);
    grammarCheckerFlag = grammarCheckerFlag["grammarCheckerFlag"];
    grammarCheckerCheckbox.checked = grammarCheckerFlag;
    grammarCheckerCheckbox.addEventListener("change",async () => {
        await chrome.storage.sync.set({["grammarCheckerFlag"]: grammarCheckerCheckbox.checked});
    })

    pageIconContainer.addEventListener("click", function(event) {
        window.open("https://bangla.gov.bd/spell", '_blank');
    });
}
const disableAll =() =>
{
    let inputElements = document.getElementsByTagName("input");
    for(let eachElement of inputElements)
    {
        eachElement.disabled = true;
        let slideElement = eachElement.nextElementSibling;
        if(slideElement)slideElement.style.cursor = "not-allowed";
    }
}

if(url.hostname.includes("spell.bangla.gov.bd")
|| url.hostname.includes("web.sothik.live.revesoft")
|| url.hostname.includes("web.sothik.dev.revesoft")
|| url.hostname.includes("docs.google.com"))
{
    updateLocalExtensionText();
    updateSliderVisibility();
    disableAll();
}
else
{
    initializePopup();
}



// Listen for change event on more-suggestion checkbox

// Listen for change event on add-to-dictionary checkbox
// Listen for change event on ignore-all checkbox

// Function to update counter span text based on slider value

// Listen for input event on slider

// Prevent link navigation if clicking outside the image container
