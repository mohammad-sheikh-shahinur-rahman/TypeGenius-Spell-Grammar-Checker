// import localforage from "localforage";

export class PopupShadowRoot
{
    constructor() {}

    createShadowRoot(elementName,activeElement)
    {
        let shadowElement = document.createElement(elementName);
        shadowElement.attachShadow({mode: 'open'});

        let popupContainerDiv = this.createPopupContainerDiv();
        let popupStyle        = this.createPopupStyle();

        shadowElement.shadowRoot.appendChild(popupStyle);
        shadowElement.shadowRoot.appendChild(popupContainerDiv);

        return shadowElement;
    }
    createPopupContainerDiv()
    {
        let popupContainerDiv = document.createElement('div');

        popupContainerDiv.style.zIndex      = `${-(1<<31)-1}`;
        popupContainerDiv.style.position    = `absolute`;
        popupContainerDiv.style.top         = `0px`;
        popupContainerDiv.style.left        = `0px`;
        popupContainerDiv.style.width       = `100%`;

        let blankDiv = document.createElement('div');

        blankDiv.style.position     = `fixed`;
        blankDiv.style.visibility   = `hidden`;

        popupContainerDiv.appendChild(blankDiv);

        this.popupContainerDiv = popupContainerDiv;

        return popupContainerDiv;
    }
    createPopupStyle()
    {
        let styleElement = document.createElement("style");

        styleElement.innerHTML =
        `.scrollable-popup::-webkit-scrollbar {-webkit-appearance: none; width: 12px;}
         .scrollable-popup::-webkit-scrollbar-thumb {border-radius: 5px; background-color: #bdbdbd ;-webkit-box-shadow: 0 0 1px rgba(255,255,255,.5);}
         .popup-div {animation: simpleAnimate 0.5s;}
         @keyframes simpleAnimate {
            0% {
                transform: translate3d(0,-5px,0);
                opacity: 0;
            }
            100% {
                transform: translate3d(0,0px,0);
                opacity: 1;
            }
        }
        `

        return styleElement;
    }



    // async drawSuggestionPopoverBasedOnUnderline(errorId, errorPopupId, errorPopup,applySuggestionActiveElementRef, applySuggestionFunctionRef,ignoreAllWords,dictionaryWords)
    // {
    //     // console.log("popUpShadowRoot_drawSuggestionBasedOnUnderline");
    //     // draw error popup
    //     const errorTargetWord = errorPopup.errorTargetWord;
    //     const errorSuggestions = errorPopup.suggestions;
    //     const errorStartingIndex = errorPopup.errorStartingIndex;
    //     const eachParagraphNodeIndex = errorPopup.eachParagraphNodeIndex;
    //     const eachParagraphNodeDiv = errorPopup.eachParagraphNodeDiv;

    //     const errorPopupContent3 = document.createElement('div')
    //     errorPopupContent3.id = errorPopupId
    //     errorPopupContent3.classList.add('error-popup')

    //     // let sentenceSuggestionElement = document.createElement('div')
    //     let spellSuggestionElement = document.createElement('div')
    //     let extensionActionElement = document.createElement('div')

    //     ///ERROR_SUGGESTIONS_CARDS
    //     if(errorSuggestions.length <= 0)
    //     {
    //         let suggestionTextElement = document.createElement('div')
    //         suggestionTextElement.classList.add('item-content')
    //         suggestionTextElement.textContent = "সাজেশন নেই"
    //         spellSuggestionElement.appendChild(suggestionTextElement)
    //     }
    //     for (const eachSuggestedWord of errorSuggestions)
    //     {
    //         let suggestionTextElement = document.createElement('div')
    //         suggestionTextElement.classList.add('item-content')

    //         suggestionTextElement.textContent = eachSuggestedWord
    //         suggestionTextElement.addEventListener('click', async (event) =>
    //         {
    //             event.preventDefault();
    //             event.stopPropagation();

    //             await applySuggestionFunctionRef(applySuggestionActiveElementRef, eachParagraphNodeDiv,errorTargetWord, eachSuggestedWord, errorStartingIndex)

    //         }, false)
    //         spellSuggestionElement.appendChild(suggestionTextElement)
    //     }

    //     // generate actions
    //     let addToDictionaryIcon = browser.runtime.getURL('imgs/icons/add-to-dictionary.svg');
    //     let ignoreAllIcon       = browser.runtime.getURL('imgs/icons/ignore-all.svg');
    //     let errorDetailIcon     = browser.runtime.getURL('imgs/icons/error-details.svg');

    //     extensionActionElement.classList.add('action-bottom')

    //     ///ADD_TO_DICTIONARY
    //     let addDictionary = document.createElement('img')
    //     addDictionary.classList.add("action-common");
    //     addDictionary.src = addToDictionaryIcon
    //     addDictionary.alt = 'Add Dictionary'
    //     addDictionary.style.width = '20px'
    //     addDictionary.setAttribute('draggable', 'false');
    //     addDictionary.addEventListener('click',async () =>
    //     {

    //         dictionaryWords.push(errorTargetWord);
    //         let dictionaryObject = await chrome.storage.local.get(null);
    //         console.log("DICT_OBJ: ",dictionaryObject);
    //         let dictionarySize = Object.keys(dictionaryObject).length;
    //         await chrome.storage.local.set({ [dictionarySize]: errorTargetWord});
    //         dictionaryObject = await chrome.storage.local.get(null);
    //         console.log("DICT WORDS:",dictionaryObject);

    //         await applySuggestionFunctionRef(applySuggestionActiveElementRef, eachParagraphNodeDiv,errorTargetWord, errorTargetWord, errorStartingIndex);

    //     }, false)


    //     ///IGNORE_ALL
    //     let ignoreError = document.createElement('img')
    //     ignoreError.classList.add("action-common");
    //     ignoreError.src = ignoreAllIcon
    //     ignoreError.alt = 'Ignore all'
    //     ignoreError.style.width= '20px'
    //     ignoreError.addEventListener('click', async () =>
    //     {
    //         ignoreAllWords.push(errorTargetWord);
    //         await applySuggestionFunctionRef(applySuggestionActiveElementRef, eachParagraphNodeDiv,errorTargetWord, errorTargetWord, errorStartingIndex);
    //         // alert("Ignore all")
    //     }, false)

    //     let detailsButton = document.createElement('img')
    //     detailsButton.src = errorDetailIcon
    //     detailsButton.alt = 'Details'
    //     detailsButton.style.width= '20px'
    //     detailsButton.addEventListener('click', () =>
    //     {
    //         alert("stop")
    //     }, false)

    //     let errorCountButton = document.createElement('div')
    //     const {EXTENSION_VERSION} = await import(chrome.runtime.getURL("js/config.js"));
    //     errorCountButton.innerText = `Shothik\n${EXTENSION_VERSION}`
    //     // errorCountButton.innerText = `Shothik\n1.0.3`

    //     errorCountButton.style.fontSize = '10px'

    //     extensionActionElement.appendChild(errorCountButton)
    //     extensionActionElement.appendChild(ignoreError)
    //     extensionActionElement.appendChild(addDictionary)
    //     extensionActionElement.appendChild(detailsButton)

    //     spellSuggestionElement.classList.add('suggestion-item')

    //     // append layout
    //     // errorPopupContent3.appendChild(sentenceSuggestionElement)
    //     errorPopupContent3.appendChild(spellSuggestionElement)
    //     errorPopupContent3.appendChild(extensionActionElement)
    //     this.popupShadowRootMainContainer.appendChild(errorPopupContent3)
    // }
    getPopupContainerDiv()
    {
        return this.popupContainerDiv;
    }
}
