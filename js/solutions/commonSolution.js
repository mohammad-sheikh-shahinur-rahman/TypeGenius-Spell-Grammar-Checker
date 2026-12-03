// 'use strict';
let iconShadowRoot                  = null;
let underlineShadowRoot             = null;
let popupShadowRoot                 = null;
let mirrorShadowRoot                = null;

let method_utility                  = null;

let _getErrorInformationList        = null;
let _getElementTextNodes            = null;
let _getSelectionRangeTargetWord    = null;
let _getSelectTargetWord            = null;

let _errorDetailObjectArray       = null;

let _BACKEND_API_URL                = null;
let _EXTENSION_VERSION              = null;

let currentUserActiveElement        = null; /// CURRENT ACTIVE ELEMENT (GLOBAL)
let currentActiveElementName        = null; /// CURRENT ACTIVE ELEMENT TAG NAME (GLOBAL)

let currentlyHoveredErrorWord           = null; /// CURRENT ERRORWORD ON WHICH MOUSE POINTER EXISTS
// let currentlyHoveredErrorWordRectangle  = null; /// CURRENT ERRORWORD RECTANGLE MEASUREMENT

let currentUIPopupRectangle           = {top: -1, left: -1, bottom: -1, right: -1, width: 0, height: 0};

let mouseMoveOverErrorTimeout       = null; /// IF THERE WILL BE DRAW OF A POPUP OR NOT
let APIRequestTimeout               = null; /// IF THERE WILL BE A API CALL OR NOT
let applySuggestionActiveElement    = null; /// store last active element otherwise it will be lost after click event

const banglaDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];

let errorObjectArray                = [];
let eachTypeOfError                 = Array(14).fill(0);

let ignoreAllWords                  = [];   /// WORDS THAT WILL BE IGNORED ALWAYS FOR NEXT API CALL'
let _dictionaryWords                = [];   /// WORDS THAT ARE ADDED TO DICTIONARY

let popUpClicked                    = false;  ///IF I CLICK ANYTHING OF THE POPUP, document.focus EVENT MUSTN'T BE CALLED
let noAjaxCall                      = false;  ///IF AJAX CALL SHOULD NEVER BE MADE
let activeElementEventListnerFlag   = false;
let popupAboveErrorWord             = false;  /// IF ERROR POPUP IS ABOVE THE ERRORWORD

let scrollFlag                      = false; /// IF DOCUMENT IS SCROLL (BASICALLY USED FOR EVENT THROTTLING)
let prevScrollValue                 = 0;
let curScrollValue                  = 0;
let documentScrollValue             = 0;

let activeIconGreen                 = null;
let activeIconRed                   = null;
let inactiveIconImg                 = null;

let SolaimanLipiWoffFont            = null;
let SolaimanLipiWoffFont2           = null;

let previous_px_ratio               = null;

let hashMap                         = new Map();
let errorWordToOccurrenceMap        = new Map();  /// HOW MANY TIMES A SINGLE ERRORWORD IS OCCURED

const GOOGLE_TRANSLATE              = "translate.google.com";
const TWITTER                       = "twitter.com";
const GMAIL                         = "mail.google.com";
const YOUTUBE                       = "www.youtube.com";

let previousTextAreaValue           = "";

chrome.storage.onChanged.addListener( async (changes) =>
{
    for (let [key, {oldValue, newValue}] of Object.entries(changes))
    {
        if(key === "grammarCheckerFlag")hashMap.clear();
        else if (key === "globalExtensionFlag")
        {
            if(newValue)shothikGeneric();
            else
            {
                removeRelativeShadowrootsAndObservers();
                removeGlobalShadowroots();
                removeGlobalEventListeners();
                removeLocalEventListeners();

                initializeActiveElementVars();
            }
        }
        else if(key === "dictionaryWords"){}
        else if(key === "addToDictionaryFlag"){}
        else if(key === "ignoreAllFlag"){}
        else if(key === "moreSuggestionFlag"){}
        else if(key === "suggestionCounter"){}
        else if(key === "errorPercentageFlag"){}
        else
        {
            if(!newValue)
            {
                chrome.runtime.sendMessage({request: "removeElement", keyURL: key},(websiteURL) =>
                {
                    if(websiteURL.includes(key))
                    {
                        console.log("REMOVE document shadowroots and eventlisteners");

                        removeRelativeShadowrootsAndObservers();
                        removeGlobalShadowroots();
                        removeGlobalEventListeners();
                        removeLocalEventListeners();

                        initializeActiveElementVars();
                    }
                })
            }
            else shothikGeneric();
        }


      //console.log(`Storage key "${key}" in namespace changed.`,
        //`          Old value was "${oldValue}", new value is "${newValue}".`
      //);
    }
});
chrome.runtime.onMessage.addListener((requestObj) =>
{
    if(requestObj.request === "removeAllElement")
    {
        // console.log("🛑 REMOVING ALL");

        removeRelativeShadowrootsAndObservers();
        removeGlobalShadowroots();
        removeGlobalEventListeners();
        removeLocalEventListeners();

        initializeActiveElementVars();
    }
})

const adjustUnderlinePoisitons = () =>
{
    setTimeout(() =>
    {
        removeUnderlines();
        for(let eachErrorObject of errorObjectArray)
        {
            let {errorWord,eachTextNode,errorStartingIndex} = eachErrorObject;

            let range = _getSelectionRangeTargetWord(eachTextNode, errorStartingIndex, errorStartingIndex + errorWord.length);
            let rects = range.getBoundingClientRect();

            let errorPos =
            {
                top:    rects.top,
                left:   rects.left,
                height: rects.height,
                width:  rects.width
            }
            eachErrorObject.errorPos = errorPos;
        }
        if(currentUserActiveElement.tagName === "DIV")generateUnderlineAndErrorPopup(0,0);
        else
        {
            let mirr_textareaDiv = mirrorShadowRoot.getMirrorShadowRootDiv();

            let textElementPos = getPoisitionOfElement(mirr_textareaDiv);
            let actElementPos  = getPoisitionOfElement(currentUserActiveElement);

            generateUnderlineAndErrorPopup(actElementPos.top - textElementPos.top, actElementPos.left - textElementPos.left);
        }
    }, 50);
}


////_____________________________________________________________________________________________RESIZEOBSERVER
const resizeObserver = new ResizeObserver((entries) =>
{
    // console.log("RESIZED & OBSERVED: ",entries);
    for(let entry of entries)
    {
        let icon_overlappedDiv           = iconShadowRoot.getIconShadowRootDiv();
        icon_overlappedDiv.style.width   = `${entry.target.offsetWidth}px`;     /// WIDTH  + PADDING + BORDER
        icon_overlappedDiv.style.height  = `${entry.target.offsetHeight}px`;    /// HEIGHT + PADDING + BORDER

        let undr_overlappedDiv           = underlineShadowRoot.getunderlineShadowRootDiv();
        undr_overlappedDiv.style.width   = `${entry.target.offsetWidth}px`;     /// WIDTH  + PADDING + BORDER
        undr_overlappedDiv.style.height  = `${entry.target.offsetHeight}px`;    /// HEIGHT + PADDING + BORDER

        let icon_positionedDiv           = icon_overlappedDiv.firstElementChild;
        icon_positionedDiv.style.width   = `${entry.target.offsetWidth}px`;     /// WIDTH  + PADDING + BORDER
        icon_positionedDiv.style.height  = `${entry.target.offsetHeight}px`;    /// HEIGHT + PADDING + BORDER

        let undr_positionedDiv           = undr_overlappedDiv.firstElementChild;
        undr_positionedDiv.style.width   = `${entry.target.offsetWidth}px`;     /// WIDTH  + PADDING + BORDER
        undr_positionedDiv.style.height  = `${entry.target.offsetHeight}px`;    /// HEIGHT + PADDING + BORDER

        let iconDiv                      = icon_positionedDiv.firstElementChild;
        iconDiv.style.top                = `${Math.max(0,entry.target.offsetHeight - 25)}px`;
        iconDiv.style.left               = `${Math.max(0,entry.target.offsetWidth  - 25)}px`;

        let underlineDiv                 = undr_positionedDiv.firstElementChild.firstElementChild;
        underlineDiv.style.width         = `${Math.max(entry.target.offsetWidth  * 3,1000)}px`;
        underlineDiv.style.height        = `${Math.max(entry.target.offsetHeight * 3,1000)}px`;

        let icon_overlappedDivRect       = getPoisitionOfElement(icon_overlappedDiv);
        let targetElementRect            = getPoisitionOfElement(entry.target);

        icon_positionedDiv.style.top     = `${targetElementRect.top - icon_overlappedDivRect.top}px`;
        icon_positionedDiv.style.left    = `${targetElementRect.left - icon_overlappedDivRect.left}px`;
        undr_positionedDiv.style.top     = `${targetElementRect.top - icon_overlappedDivRect.top}px`; /// BRO, WHATT??
        undr_positionedDiv.style.left    = `${targetElementRect.left - icon_overlappedDivRect.left}px`; /// BRO, WHATT??

        let mirr_textareaDiv             = mirrorShadowRoot.getMirrorShadowRootDiv();
        let activeElementStyles          = getComputedStyle(entry.target);

        if(mirr_textareaDiv)
        {
            mirr_textareaDiv.style.width     = `${entry.target.clientWidth  - parseFloat(activeElementStyles.paddingLeft) - parseFloat(activeElementStyles.paddingRight)}px`;
            mirr_textareaDiv.style.height    = `${entry.target.clientHeight - parseFloat(activeElementStyles.paddingTop)  - parseFloat(activeElementStyles.paddingBottom)}px`;

            if(previousTextAreaValue === entry.target.value)
            {
                adjustUnderlinePoisitons();
            }
        }
    }
    let current_px_ratio = window.devicePixelRatio || window.screen.availWidth / document.documentElement.clientWidth;

    if(previous_px_ratio !== current_px_ratio)
    {
        adjustUnderlinePoisitons();
    }
    previous_px_ratio = current_px_ratio;
});

//// _____________________________________________________________________________________________MUTATIONOBSERVER STARTS
const mutationObserver = new MutationObserver(() =>
{
    if(currentUserActiveElement.tagName === "DIV")callAjax()
    else
    {
        console.log("HAPPEND!");

        setTimeout(() =>
        {
            // console.log("OBSERVED A MUTATION ",);
            // console.log("PV: ", previousTextAreaValue);
            // console.log("CUR: ",currentUserActiveElement.value);

            // if(currentUserActiveElement.tagName !== "DIV")
            // {
                // console.log("PREV: ",previousTextAreaValue);
                // console.log("CUR: ",currentUserActiveElement.value);

                if(previousTextAreaValue !== currentUserActiveElement.value)callAjax();

                previousTextAreaValue = currentUserActiveElement.value;
            // }
        },250)
    }

});
//// _____________________________________________________________________________________________MUTATIONOBSERVER ENDS


/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////
//////////////////////////// ALL IMPORTS ////////////////////////////
/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////

const importShadowRootObjects = async () =>
{
    const mirror_shadow_root        =  chrome.runtime.getURL("js/common/mirror-shadow-root.js");
    const popup_shadow_root         =  chrome.runtime.getURL("js/common/popup-shadow-root.js");
    const underline_shadow_root     =  chrome.runtime.getURL("js/common/underline-shadow-root.js");
    const icon_shadow_root          =  chrome.runtime.getURL("js/common/icon-shadow-root.js");

    const {MirrorShadowRoot}        = await import(mirror_shadow_root);
    const {PopupShadowRoot}         = await import(popup_shadow_root);
    const {UnderlineShadowRoot}     = await import(underline_shadow_root);
    const {IconShadowRoot}          = await import(icon_shadow_root);

    mirrorShadowRoot                = new MirrorShadowRoot();
    popupShadowRoot                 = new PopupShadowRoot();
    underlineShadowRoot             = new UnderlineShadowRoot();
    iconShadowRoot                  = new IconShadowRoot();
}
const importUtilityFiles = async () =>
{
    const utility                   = chrome.runtime.getURL("js/common/method-utility.js");
    const {MethodUtility}           = await import (utility);

    method_utility = new MethodUtility();

    const {getErrorInformationList,errorDetailObjectArray} = await import(chrome.runtime.getURL("js/common/color-utility.js"));

    _getErrorInformationList        = getErrorInformationList;
    _errorDetailObjectArray         = errorDetailObjectArray;

    const {getElementTextNodes,
           getSelectionRangeTargetWord,
           getSelectTargetWord}     = await import(chrome.runtime.getURL("js/common/cursor-utility.js"));

    _getElementTextNodes            = getElementTextNodes;
    _getSelectionRangeTargetWord    = getSelectionRangeTargetWord;
    _getSelectTargetWord            = getSelectTargetWord;
}
const importConstants = async () =>
{
    const {BACKEND_API_URL,
        EXTENSION_VERSION}       = await import(chrome.runtime.getURL("js/config.js"));

    _BACKEND_API_URL             = BACKEND_API_URL;
    _EXTENSION_VERSION           = EXTENSION_VERSION;
}
const importDictionaryWords = async () =>
{
    _dictionaryWords = await chrome.storage.sync.get(["dictionaryWords"]);
    _dictionaryWords = _dictionaryWords["dictionaryWords"];
    // console.log("DICTIONARY_WORDS: ",_dictionaryWords);
}
const importImages = async () =>
{
    activeIconGreen     = chrome.runtime.getURL("imgs/icons/typegenius-active-green.svg");
    activeIconRed       = chrome.runtime.getURL("imgs/icons/typegenius-active-red.svg");
    inactiveIconImg     = chrome.runtime.getURL("imgs/icons/typegenius-inactive.svg");
}
const importFonts = async () =>
{
    SolaimanLipiWoffFont     = chrome.runtime.getURL("fonts/SolaimanLipiThin.woff");
    SolaimanLipiWoffFont2    = chrome.runtime.getURL("fonts/SolaimanLipiThin.woff2");
}
const initializeFonts = () =>
{
    const fontFace = `
    @font-face {
        font-family: 'SolaimanLipi';
        src: url(${SolaimanLipiWoffFont2}) format('woff2'),
            url(${SolaimanLipiWoffFont}) format('woff');
        font-weight: normal;
        font-style: normal;
    }
    `
    const styleElement = document.createElement('style');
    styleElement.setAttribute("id","extension-font");
    styleElement.textContent = fontFace;
    document.head.appendChild(styleElement);
}
const autoFocusEditableActiveElement = () =>
{
    if(method_utility.getEditableElementType(document.activeElement))
    {
        currentUserActiveElement = document.activeElement;
        // console.log("🔄 Re-firing focus event on:", currentUserActiveElement);

        currentUserActiveElement.dispatchEvent(new Event("focusin",{bubbles: true}));
    }
}
const addGlobalEventListners = () =>
{
    // if(document.readyState === 'complete') /// IF DOCUMENT IS LOADED AND ANY EDITABLE CONTAINER HAS CURSOR (IS ACTIVE)
    // {
    //     setTimeout(() => initExtensionScope(),100);
    // }
    document.addEventListener('focusin', handleFocusin);
    autoFocusEditableActiveElement();
    document.addEventListener("mousemove",bindMouseMove,false);
    document.addEventListener("scroll", deColorizeCurrentlyHoveredWord,true);
}

/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////
//////////////////////// FINISH IMPORTS //////////////////////////
/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////




/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////
//////////////////////// DETOXIFYING ////////////////////////////////
/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////

const removeRelativeShadowrootsAndObservers = () =>
{
    if(currentUserActiveElement)
    {
        resizeObserver.unobserve(currentUserActiveElement);

        if(currentUserActiveElement.tagName === "DIV")mutationObserver.disconnect(currentUserActiveElement);
        else                                          mutationObserver.disconnect(currentUserActiveElement.parentElement);
    }
    document.getElementsByTagName('shothik-extension-icon')[0]?.remove();
    document.getElementsByTagName('shothik-extension-underline')[0]?.remove();
}
const removeGlobalShadowroots = () =>
{
    document.getElementsByTagName('shothik-extension-popup')[0]?.remove();
    document.getElementsByTagName('shothik-extension-mirror')[0]?.remove();
}
const removeGlobalEventListeners = () =>
{
    document.removeEventListener('focus',       handleFocusin);
    document.removeEventListener("mousemove",   bindMouseMove);
    document.removeEventListener("scroll",      deColorizeCurrentlyHoveredWord);
}
const removeLocalEventListeners = () =>
{
    if(currentActiveElementName)
    {
        currentUserActiveElement.removeEventListener('scroll',bindScroll);
        if(currentUserActiveElement.tagName !== "DIV")
        {
            currentUserActiveElement.removeEventListener('input',inputInTextarea);
            currentUserActiveElement.removeEventListener('keyup',keyupInTextarea);
        }
    }
}
const initializeActiveElementVars = () =>
{
    activeElementEventListnerFlag = false;
    currentActiveElementName = null;
    currentUserActiveElement = null;
}

/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////
///////////////////// FINISH DETOXIFYING ////////////////////////////
/////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////


//// ************ ************ Initialize Extension ************ ************
export const shothikGeneric = async () =>
{
    // console.log("FIRST ENTRY POINT");

    await importShadowRootObjects();
    await importUtilityFiles();
    await importConstants();
    await importDictionaryWords();
    await importImages();
    await importFonts();

    initializeFonts();
    addGlobalEventListners();
}

const handleFocusin = (event) =>
{
    if(popUpClicked)popUpClicked = false;
    else
    {
        if(method_utility.getEditableElementType(event.target))setTimeout(async () => await initExtensionScope(),100);
    }
}
const shadowRootRemovalConditions = () =>
{
    return (currentUserActiveElement            !== null
    && currentUserActiveElement.parentElement   !== null
    && currentUserActiveElement                 !== document.activeElement
    && method_utility.getEditableElementType(document.activeElement))
}
const initExtensionScope = async () =>
{
    if(chrome?.runtime?.id)
    {
        // console.log("RUNNNNNTIMEEEEEEE: ",chrome.runtime.id)
        let globalExtensionFlag = await chrome.storage.sync.get(["globalExtensionFlag"]);
        globalExtensionFlag = globalExtensionFlag["globalExtensionFlag"];

        let url = window.location;

        let localExtensionFlag = await chrome.storage.sync.get([url.hostname]);
        localExtensionFlag = localExtensionFlag[url.hostname];
        if(localExtensionFlag === undefined)localExtensionFlag=true;

        if(localExtensionFlag && globalExtensionFlag)
        {
            /// REMOVE PREVIOUS SHADOW ROOTS
            if(shadowRootRemovalConditions())
            {
                // console.log("REMOVAL");
                removeRelativeShadowrootsAndObservers();
                initializeActiveElementVars();
            }
            // INITIALIZE ALL SHADOWROOTS

            currentActiveElementName = method_utility.getEditableElementType(document.activeElement);

            if (currentActiveElementName)
            {
                currentUserActiveElement = document.activeElement;
                // console.log("C_U_A_E: ",currentUserActiveElement);

                activeElementEventListnerFlag = true;

                currentUserActiveElement.addEventListener('scroll',bindScroll);

                if (document.getElementsByTagName('shothik-extension-icon').length === 0)
                {
                    removeGlobalShadowroots();

                    addPopupOrMirrorShadowRootBasedOnElementType();
                    addShadowRootsToOffsetParentOfActiveElement();

                    resizeObserver.observe(currentUserActiveElement);

                    if(currentUserActiveElement.tagName === "DIV")
                    {
                        mutationObserver.observe(currentUserActiveElement,{subtree: true, childList: true, characterData: true});
                        if(currentUserActiveElement.textContent.length)callAjax();
                    }
                    else
                    {
                        previousTextAreaValue = currentUserActiveElement.value;

                        mutationObserver.observe(currentUserActiveElement.parentElement,{subtree: true, childList: true, characterData: true});

                        currentUserActiveElement.addEventListener('input',inputInTextarea);
                        currentUserActiveElement.addEventListener('keyup',keyupInTextarea);

                        if(currentUserActiveElement.value.length)callAjax();
                    }
                }
            }
            previous_px_ratio = window.devicePixelRatio || window.screen.availWidth / document.documentElement.clientWidth;
        }
    }
    else
    {
        // console.log("NO RUNTIME EXISTS");

        removeRelativeShadowrootsAndObservers();
        removeGlobalShadowroots();
        removeGlobalEventListeners();
        removeLocalEventListeners();

        initializeActiveElementVars();
    }
}



const bindScroll = (event) => scrollActiveElement(event);
const scrollActiveElement = (event) =>
{
    // console.log("ELEMENT SCROLLED",event.target);

    event.stopPropagation();
    scrollFlag = true;
    scrollUnderlines(event.target);
}
const inputInTextarea = () =>
{
    // console.log(currentUserActiveElement.scrollHeight, " & ", currentUserActiveElement.clientHeight)
    callAjax();
    previousTextAreaValue = currentUserActiveElement.value;
}

const keyupInTextarea = () =>
{
    // console.log("KEYUP");
    // console.log(currentUserActiveElement.scrollHeight, " & ", currentUserActiveElement.clientHeight)
    if(previousTextAreaValue !== currentUserActiveElement.value)callAjax();
    previousTextAreaValue = currentUserActiveElement.value;
}

const scrollUnderlines = (scrolledElement) =>
{
    scrollFlag = false;

    curScrollValue = scrolledElement.scrollTop;

    if(prevScrollValue !== curScrollValue)
    {
        // console.log("SCROLLVALUES ARE NOT EQUAL");

        let underlineShadowRoot_anotherPositionedDiv = underlineShadowRoot?.getunderlineShadowRootDiv()?.firstElementChild?.firstElementChild;

        if(underlineShadowRoot_anotherPositionedDiv)underlineShadowRoot_anotherPositionedDiv.style.top = `-${curScrollValue}px`;
    }
    prevScrollValue=curScrollValue;
}
const addPopupOrMirrorShadowRootBasedOnElementType = () =>
{
    let popupOrMirror;

    if(currentUserActiveElement.tagName === "DIV")popupOrMirror = popupShadowRoot.createShadowRoot('shothik-extension-popup',currentUserActiveElement);
    else                                          popupOrMirror = mirrorShadowRoot.createShadowRoot('shothik-extension-mirror',currentUserActiveElement);

    document.body.parentElement.appendChild(popupOrMirror);
}
const addShadowRootsToOffsetParentOfActiveElement = () =>
{
    let containingBlockParent = currentUserActiveElement.offsetParent;
    // console.log("ContainingBlockParent", containingBlockParent);

    if(window.location.hostname.startsWith(GOOGLE_TRANSLATE))containingBlockParent = currentUserActiveElement.parentElement;  //// EXCEPTIONAL CASE FOR GOOGLE TRANSLATE

    let underlineShadowElement = underlineShadowRoot.createShadowRoot('shothik-extension-underline', currentUserActiveElement);
    containingBlockParent.prepend(underlineShadowElement);

    let iconShadowElement = iconShadowRoot.createShadowRoot('shothik-extension-icon', currentUserActiveElement);
    containingBlockParent.prepend(iconShadowElement);
}
const pointerInsideRectangle = (event,boundingRectangle) =>
{
    return (
       event.clientY > boundingRectangle.top
    && event.clientY < boundingRectangle.bottom
    && event.clientX > boundingRectangle.left
    && event.clientX < boundingRectangle.right
    )
}
const isFullyInViewport = () =>
{
    // console.log("RECT: ",currentUIPopupRectangle);

    let verticallyInside   = ((currentUIPopupRectangle.top >= 0)  && (currentUIPopupRectangle.bottom + 55 <= (window.innerHeight || document.documentElement.clientHeight)));
    let horizontallyInside = ((currentUIPopupRectangle.left >= 0) && (currentUIPopupRectangle.right <= (window.innerWidth || document.documentElement.clientWidth)));

    return {verticallyInside,horizontallyInside};
}
const bindMouseMove = (event) => mouseMovedOnActiveElement(event);
const mouseMovedOnActiveElement = (event) =>
{
    if(chrome?.runtime?.id)
    {
        let insideUIPopup = false;

        if(pointerInsideRectangle(event,currentUIPopupRectangle))
        {
            insideUIPopup = true;
            clearTimeout(mouseMoveOverErrorTimeout);
        }

        if(!insideUIPopup)
        {
            clearTimeout(mouseMoveOverErrorTimeout);

            mouseMoveOverErrorTimeout = setTimeout(() =>
            {
                popupAboveErrorWord = false;

                deColorizeCurrentlyHoveredWord();

                let undr_underlineDiv = underlineShadowRoot?.getunderlineShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;

                if(undr_underlineDiv)
                {
                    let insideAnErrorWord = false;
                    for(let i=0; i<undr_underlineDiv.children.length; i++)
                    {
                        let eachUnderlineDivsKid = undr_underlineDiv.children[i];
                        let rectOfErrorWord      = eachUnderlineDivsKid.getBoundingClientRect();

                        let topElement           = document.elementFromPoint(event.clientX,event.clientY);

                        if(pointerInsideRectangle(event,rectOfErrorWord) && (topElement.contains(currentUserActiveElement) || currentUserActiveElement.contains(topElement)))
                        {
                            insideAnErrorWord = true;

                            if(eachUnderlineDivsKid !== currentlyHoveredErrorWord)
                            {
                                // deColorizeCurrentlyHoveredWord();

                                currentlyHoveredErrorWord          = eachUnderlineDivsKid;
                                // currentlyHoveredErrorWordRectangle = rectOfErrorWord;

                                highlightErrorAndGeneratePopup(rectOfErrorWord,errorObjectArray[i]);
                            }
                            break;
                        }
                    }
                }

                let icon_iconImg = iconShadowRoot.getIconShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;

                if(icon_iconImg)
                {
                    // console.log("OVER ICON");
                    let insideIconPopup = false;

                    let rectOfIconDiv = icon_iconImg.getBoundingClientRect();

                    if(pointerInsideRectangle(event,rectOfIconDiv))
                    {
                        // console.log("POINTER INSIDE RECTANGLE");
                        insideIconPopup = true;
                        generatePopupOverIcon(rectOfIconDiv,icon_iconImg);
                    }
                }
            }, 350);
        }
    }
}
const removeAllInstancesOfErrorWord = (errorWord,errorCode) =>
{
    // console.log("ERRORWORD: ",errorWord);
    ///
        let index = -1;
        for(let j=0; j<_errorDetailObjectArray.length; j++)
        {
            if(_errorDetailObjectArray[j].errorCode === errorCode)
            {
                index=j;
                break;
            }
        }
        let underlineElementArray = errorWordToOccurrenceMap.get(errorWord);
        underlineElementArray.forEach((eachUnderlineDivsKid) => {
            eachUnderlineDivsKid.remove();
            if(index>=0)eachTypeOfError[index]--;
        });
        errorWordToOccurrenceMap.delete(errorWord);
        // console.log("UPDATED - EW_TO_OCC_MAP: ",errorWordToOccurrenceMap);
    ///

    ///
        errorObjectArray = errorObjectArray.filter((singleErrorObject) => singleErrorObject.errorWord!==errorWord);
        // console.log("UPDATED - ERR_OBJ_ARR: ",errorObjectArray);
    ///
    ///
        for(let [key,value] of hashMap)
        {
            // console.log(key, " & ", value);
            let {id, tokens} = value;
            tokens = tokens.filter((eachToken) => eachToken.token !==errorWord);
            hashMap.set(key,{id: id, tokens: tokens});
        }
    //    console.log("UPDATED - HASH_MAP: ",hashMap);
    ///

    ///
        currentlyHoveredErrorWord?.remove();
        currentlyHoveredErrorWord = null;
    ///

}
const deColorizeCurrentlyHoveredWord = () =>
{
    // console.log("DECOLORIZE CURRENTLY HOVERED WORD: ",window.scrollY);

    documentScrollValue = window.scrollY;

    if(currentlyHoveredErrorWord)
    {
        let currentlyHoveredWordRange = currentlyHoveredErrorWord.children[0];

        currentlyHoveredWordRange.style.backgroundColor = 'transparent';
        currentlyHoveredWordRange.style.opacity         = '1';
        if(window.location.hostname.startsWith(GMAIL))currentlyHoveredWordRange.style.zIndex = "auto";

        currentlyHoveredErrorWord                       = null;

    }

    currentUIPopupRectangle = {top: -1, left: -1, bottom: -1, right: -1, width: 0, height: 0};

    let popupContainerDiv;

    if(currentUserActiveElement)
    {
        if(currentUserActiveElement.tagName === "DIV")popupContainerDiv = popupShadowRoot.getPopupContainerDiv();
        else                                          popupContainerDiv = mirrorShadowRoot.getPopupContainerDiv();

        while(popupContainerDiv && popupContainerDiv.children.length > 1)popupContainerDiv.removeChild(popupContainerDiv.lastChild);
    }
}
const createEachErrorStatDiv = (idx) =>
{
    let errorStatDiv = document.createElement("div");

    errorStatDiv.style.height       = "40px";
    errorStatDiv.style.display      = "flex";
    errorStatDiv.style.alignItems   = "center";
    errorStatDiv.style.padding      = "0px 10px";
    errorStatDiv.style.color        = "#000"
    errorStatDiv.style.background   = `${_errorDetailObjectArray[idx].highlightColorCode}`;
    errorStatDiv.style.cssText     += "font-family: 'SolaimanLipi',sans-serif !important";
    // errorStatDiv.style.top          = "0";
    // errorStatDiv.style.left         = "0";


    let errorNameSpan   = document.createElement("span");
    errorNameSpan.textContent = _errorDetailObjectArray[idx].errorMsg;
    let errorNumberSpan = document.createElement("span");
    errorNumberSpan.textContent = String(eachTypeOfError[idx]).replace(/\d/g,idx => banglaDigits[idx]);

    errorNumberSpan.style.display = "flex";
    errorNumberSpan.style.flexGrow = "1";
    errorNumberSpan.style.justifyContent = "flex-end";

    errorStatDiv.appendChild(errorNameSpan);
    errorStatDiv.appendChild(errorNumberSpan);

    return errorStatDiv;
}
const generatePopupOverIcon = (rectOfIconDiv,icon_iconImg) =>
{
    // console.log("ICONDIV: ",rectOfIconDiv);
    let popupContainerDiv;

    if(currentUserActiveElement.tagName === "DIV")popupContainerDiv = popupShadowRoot.getPopupContainerDiv();
    else                                          popupContainerDiv = mirrorShadowRoot.getPopupContainerDiv();

    // console.log("PopUpOverIconDiv: ",popupContainerDiv);

    let iconPopupDiv = document.createElement("div");

    iconPopupDiv.style.position             = "fixed";
    iconPopupDiv.style.width                = '90px';
    iconPopupDiv.style.height               = '40px';

    iconPopupDiv.style.display              = "flex";
    iconPopupDiv.style.justifyContent       = "space-around";
    iconPopupDiv.style.alignItems           = "center";

    iconPopupDiv.style.zIndex               = 2147483647;
    iconPopupDiv.style.backgroundColor      = 'white';
    iconPopupDiv.style.color                = '#ff8000';

    iconPopupDiv.style.borderRadius         = '3px';
    iconPopupDiv.style.boxShadow            = '0 0 20px rgba(48,46,77,.15)';

    iconPopupDiv.style.top                = `${rectOfIconDiv.top - 40 + 25}px`;
    iconPopupDiv.style.left               = `${rectOfIconDiv.left - 90 + 25}px`;

    iconPopupDiv.style.cssText                += "font-family: 'SolaimanLipi',sans-serif !important";


    let errorNumberDiv      = document.createElement("div");

    errorNumberDiv.style.height         = '54%';
    errorNumberDiv.style.width          = '40%';
    errorNumberDiv.style.display        = "flex";
    errorNumberDiv.style.justifyContent = "center";
    errorNumberDiv.style.alignItems     = "center";
    errorNumberDiv.style.border         =  "1px solid";
    errorNumberDiv.style.borderRadius   =  "3px";
    errorNumberDiv.style.marginLeft     =  "8px";
    errorNumberDiv.style.cursor         = "default";

   errorNumberDiv.addEventListener("mouseover", async () =>
   {
        let errorPercentageFlag = await chrome.storage.sync.get(["errorPercentageFlag"]);
        errorPercentageFlag = errorPercentageFlag["errorPercentageFlag"];

        if(errorPercentageFlag)
        {
            errorNumberDiv.style.backgroundColor   = "#ff8000";
            errorNumberSpan.style.color            = "white";
            errorNumberDiv.style.cursor            = "pointer";
        }
   })
   errorNumberDiv.addEventListener("mouseout", async() =>
   {
        errorNumberDiv.style.backgroundColor  = "white";
        errorNumberSpan.style.color           = "#ff8000";
        errorNumberDiv.style.cursor           = "default";

   })

   errorNumberDiv.addEventListener("click",async (event) =>
   {
        popUpClicked = true;
        // console.log("CLICKED YAAY");

        let errorPercentageFlag = await chrome.storage.sync.get(["errorPercentageFlag"]);
        errorPercentageFlag = errorPercentageFlag["errorPercentageFlag"];

        if(errorPercentageFlag)
        {
            event.stopPropagation();
            event.preventDefault();
            while(iconPopupDiv.firstElementChild)iconPopupDiv.removeChild(iconPopupDiv.firstElementChild);

            iconPopupDiv.removeAttribute("style");

            iconPopupDiv.classList.add("scrollable-popup");

            iconPopupDiv.style.display        = "inline-block";
            iconPopupDiv.style.position       = "fixed";
            iconPopupDiv.style.background     = "white";
            iconPopupDiv.style.flexDirection  = "column";
            iconPopupDiv.style.alignItems     = "flex-start";
            iconPopupDiv.style.width          = "180px";
            iconPopupDiv.style.height         = "auto";
            iconPopupDiv.style.maxHeight      = "120px";
            iconPopupDiv.style.fontSize       = "small";
            iconPopupDiv.style.overflowY      = "auto";
            iconPopupDiv.style.boxShadow      = "rgba(48, 46, 77, 0.15) 0px 0px 20px";
            iconPopupDiv.style.borderRadius   = '3px';

            iconPopupDiv.style.zIndex             = 2147483648;

            let numberOfErrorTypes = 0;

            for(let i=0;i<eachTypeOfError.length;i++)
            {
                if(eachTypeOfError[i])
                {
                    numberOfErrorTypes++;
                    const errorStatDiv = createEachErrorStatDiv(i);
                    iconPopupDiv.appendChild(errorStatDiv);
                }
            }

            iconPopupDiv.style.top                = `${rectOfIconDiv.top - (Math.min(numberOfErrorTypes,3) * 40) + 22}px`;
            iconPopupDiv.style.left               = `${rectOfIconDiv.left - 180 + 22}px`;

            storeRectValueOfSinglePopup(iconPopupDiv);
        }
    })


    let errorNumberSpan     = document.createElement("span");

    errorNumberSpan.style.fontSize       = '14px';
    errorNumberSpan.title                = 'ভুলের সংখ্যা';
    errorNumberSpan.style.color          = "#ff8000";


    let underlineDiv = underlineShadowRoot?.getunderlineShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;

    if(icon_iconImg.src === inactiveIconImg)errorNumberSpan.textContent = "০"

    else
    {
        if(errorObjectArray.length > 99)errorNumberSpan.textContent = "৯৯+";
        else                            errorNumberSpan.textContent = String(underlineDiv.childElementCount).replace(/\d/g,idx => banglaDigits[idx]);
    }

    errorNumberDiv.appendChild(errorNumberSpan);

    let switchExtensionDiv  = document.createElement("div");

    switchExtensionDiv.style.height         = '100%';
    switchExtensionDiv.style.width          = '40%';
    switchExtensionDiv.style.display        = "flex";
    switchExtensionDiv.style.justifyContent = "center";
    switchExtensionDiv.style.alignItems     = "center";

    let switchExtensionImg = document.createElement("img");

    let powerSwitchIcon         = chrome.runtime.getURL("imgs/icons/power-switch.svg");
    let poowerSwitchHoveredIcon = chrome.runtime.getURL("imgs/icons/power-switch-hovered.svg");

    switchExtensionImg.style.width   = `24px`;
    switchExtensionImg.style.height  = `24px`;
    switchExtensionImg.pointerEvents = "all";

    switchExtensionImg.src = powerSwitchIcon;

    if(icon_iconImg.src === activeIconGreen || icon_iconImg.src === activeIconRed)switchExtensionImg.title = "সংশোধন বন্ধ করুন";
    else                                                                          switchExtensionImg.title = "সংশোধন চালু করুন";

    switchExtensionImg.addEventListener("mouseover",() => {switchExtensionImg.src = poowerSwitchHoveredIcon;switchExtensionImg.style.cursor="pointer";});
    switchExtensionImg.addEventListener("mouseout", () => {switchExtensionImg.src = powerSwitchIcon;switchExtensionImg.style.cursor="default";});

    switchExtensionImg.addEventListener("click",(event) =>
    {
        popUpClicked = true;

        event.preventDefault();
        event.stopPropagation();

        if(icon_iconImg.src === activeIconGreen || icon_iconImg.src === activeIconRed)
        {
            icon_iconImg.src = inactiveIconImg;
            iconShadowRoot.setTypeGeniusStatus(false);

            removeUnderlines();
            currentUIPopupRectangle = {top: -1, bottom: -1, left: -1,right: -1, width: -1, height: -1};
            popupContainerDiv.removeChild(popupContainerDiv.lastElementChild);
            eachTypeOfError = Array(14).fill(0);
        }
        else
        {
            icon_iconImg.src = activeIconGreen;
            iconShadowRoot.setTypeGeniusStatus(true);
            removeUnderlines();
            currentUIPopupRectangle = {top: -1, bottom: -1, left: -1,right: -1, width: -1, height: -1};
            popupContainerDiv.removeChild(popupContainerDiv.lastElementChild);
            eachTypeOfError = Array(14).fill(0);
            callAjax();
        }
        popUpClicked = false;
    });

    switchExtensionDiv.appendChild(switchExtensionImg);

    iconPopupDiv.appendChild(errorNumberDiv);
    iconPopupDiv.appendChild(switchExtensionDiv);

    popupContainerDiv.appendChild(iconPopupDiv);
    storeRectValueOfSinglePopup(iconPopupDiv);
}
const highlightErrorAndGeneratePopup = async (rectOfErrorWord,singleErrorObject) =>
{
    let currentlyHoveredWordRange      = currentlyHoveredErrorWord.children[0];
    let currentlyHoveredUnderlineRange = currentlyHoveredErrorWord.children[1];

    let addToDictionaryFlag = await chrome.storage.sync.get(["addToDictionaryFlag"]);
    addToDictionaryFlag = addToDictionaryFlag["addToDictionaryFlag"];

    let ignoreAllFlag = await chrome.storage.sync.get(["ignoreAllFlag"]);
    ignoreAllFlag = ignoreAllFlag["ignoreAllFlag"];

    let moreSuggestionFlag  = await chrome.storage.sync.get(["moreSuggestionFlag"]);
    moreSuggestionFlag = moreSuggestionFlag["moreSuggestionFlag"];

    currentlyHoveredWordRange.style.backgroundColor = getComputedStyle(currentlyHoveredUnderlineRange).backgroundColor;
    currentlyHoveredWordRange.style.opacity         = '0.4';
    if(window.location.hostname.startsWith(GMAIL))currentlyHoveredWordRange.style.zIndex = 1;

    let popupContainerDiv;

    if(currentUserActiveElement.tagName === "DIV")popupContainerDiv = popupShadowRoot.getPopupContainerDiv();
    else                                          popupContainerDiv = mirrorShadowRoot.getPopupContainerDiv();

    let popupDiv = document.createElement('div');

    popupDiv.classList.add("popup-div");

    popupDiv.style.top                = `${rectOfErrorWord.bottom + 2}px`;
    popupDiv.style.left               = `${rectOfErrorWord.left}px`;
    popupDiv.style.position           = `fixed`;
    popupDiv.style.zIndex             = `${-(1<<31)-1}`;
    popupDiv.style.width              = 'auto';
    popupDiv.style.height             = 'auto';
    popupDiv.style.display            = 'flex';
    popupDiv.style.flexDirection      = 'column';
    popupDiv.style.boxShadow          = '#8aa4b56b 0px 12px 50px';
    popupDiv.style.minWidth           = "180px";

    popupDiv.style.cssText           += "font-family: 'SolaimanLipi',sans-serif !important";


    ////////////////////////////////////////////////////////////
    // FIRST ELEMENT ----------USER_ACTION & ERROR_DETAIL DIV //
    ////////////////////////////////////////////////////////////

    let userActionErrorDetailDiv = document.createElement("div");

    userActionErrorDetailDiv.style.height       = "auto";
    userActionErrorDetailDiv.style.width        = "inherit";
    userActionErrorDetailDiv.style.display      = 'flex';
    userActionErrorDetailDiv.style.borderColor  = "#adadad";
    userActionErrorDetailDiv.style.borderWidth  = "0px 0px 1px";
    userActionErrorDetailDiv.style.borderStyle  = "solid";

    userActionErrorDetailDiv.style.minHeight    = "40px";

    ///////////////////////////////////////////////////////////// START ====> USER_ACTION & ERROR_DETAIL DIV //////////////////////////////////////////////////

    /// FIRST ELIMENT ------------------------------------- ALL USER ACTION ICONS

    let iconsDiv = document.createElement('div');

    iconsDiv.style.zIndex           = `${-(1<<31)-1}`;
    iconsDiv.style.display          = 'flex';
    iconsDiv.style.justifyContent   = 'space-evenly';
    iconsDiv.style.width            = '90px';
    iconsDiv.style.height           = '40px';
    iconsDiv.style.backgroundColor  = 'white';
    iconsDiv.style.alignItems       = 'center';
    iconsDiv.style.borderStyle     = 'solid';
    iconsDiv.style.borderWidth     = '0px 1px 0px 0px';
    iconsDiv.style.borderColor     = '#adadad';


    const iconFeaturesArray =
    [
        {elementName:"addtodictionary", elementType:"div",    elementTitle:"অভিধানে যুক্ত করুন"      ,flag: addToDictionaryFlag && (singleErrorObject.errorType === "বিবিধ" || singleErrorObject.errorType === "বানান সঠিক নয়")},
        {elementName:"ignoreall",       elementType:"div",    elementTitle:"সব উপেক্ষা করুন"        ,flag: ignoreAllFlag },
        {elementName:"moresuggestion",  elementType:"div",    elementTitle:"একাধিক সাজেশন দেখুন"   ,flag: moreSuggestionFlag},
    ];
    const actionIcons = [];

    // console.log("ICF ARRAY: ",iconFeaturesArray);

    for(let i = 0;i < iconFeaturesArray.length-1; i++)
    {
        if(iconFeaturesArray[i].flag)
        {
            let singleIconElement = createSingleIconElement(iconFeaturesArray[i]);
            iconsDiv.appendChild(singleIconElement);
            actionIcons.push(singleIconElement);
        }

    }

    /// SECOND ELEMENT --------------------------------------------------- ERROR CIRCLE AND TYPE

    let errorCircle    = document.createElement("img");

    errorCircle.src          = chrome.runtime.getURL(`imgs/icons/color circles/${singleErrorObject.errorCircle}.svg`);
    errorCircle.style.width  = '15px';
    errorCircle.style.height = '15px';

    let errorCircleDiv = document.createElement("div");

    errorCircleDiv.style.width          = 'auto';
    errorCircleDiv.style.height         = '25px';
    errorCircleDiv.style.padding        = '0px 4px 0px 10px';
    errorCircleDiv.style.display        = 'flex';
    errorCircleDiv.style.alignItems     = 'center';
    errorCircleDiv.style.justifyContent = 'flex-start';

    errorCircleDiv.appendChild(errorCircle);

    let errorType = document.createTextNode(singleErrorObject.errorType);

    let errorTypeDiv = document.createElement("div");

    errorTypeDiv.style.width            = 'auto';
    errorTypeDiv.style.height           = '25px';
    errorTypeDiv.style.padding          = '0px 10px 0px 4px';
    errorTypeDiv.style.display          = 'flex';
    errorTypeDiv.style.alignItems       = 'center';
    errorTypeDiv.style.justifyContent   = 'center';
    errorTypeDiv.style.fontSize         = '15px';
    errorTypeDiv.style.color            = '#727272';
    errorTypeDiv.style.whiteSpace       = 'nowrap';

    errorTypeDiv.appendChild(errorType);

    let errorDetailDiv = document.createElement("div");

    errorDetailDiv.style.width           = 'auto';
    errorDetailDiv.style.height          = 'auto';
    errorDetailDiv.style.display         = 'flex';
    errorDetailDiv.style.flexGrow        = '1';
    errorDetailDiv.style.justifyContent  = 'center';
    errorDetailDiv.style.alignItems      = 'center';
    errorDetailDiv.style.color           = '#000';
    errorDetailDiv.style.backgroundColor = '#fff';

    errorDetailDiv.appendChild(errorCircleDiv);
    errorDetailDiv.appendChild(errorTypeDiv);


    if(iconsDiv.childElementCount)
    {
        if(iconsDiv.childElementCount === 1)iconsDiv.style.width = "55px";
        userActionErrorDetailDiv.appendChild(iconsDiv);
    }
    userActionErrorDetailDiv.appendChild(errorDetailDiv);

    ///////////////////////////////////////////////////////////// END ====> USER_ACTION & ERROR_DETAIL DIV //////////////////////////////////////////////////

    /////////////////////////////////////////////////////////////
    // SECOND ELEMENT ----------FIRST ERRORWORD & SEE MORE DIV //
    /////////////////////////////////////////////////////////////


    let suggestionDiv = document.createElement("div");

    suggestionDiv.style.width              = 'auto';
    suggestionDiv.style.height             = '35px';
    suggestionDiv.style.zIndex             = `${-(1<<31)-1}`;
    suggestionDiv.style.color              = '#44c1ea';
    suggestionDiv.style.backgroundColor    = '#fff';
    suggestionDiv.style.display            = 'flex';
    suggestionDiv.style.alignItems         = 'center';
    suggestionDiv.style.flexDirection      = 'row';

    suggestionDiv.appendChild(addSingleSuggestionButton(singleErrorObject,0));

    if(singleErrorObject.suggestions.length>1 && iconFeaturesArray[iconFeaturesArray.length-1].flag)
    {
        let singleIconElement = createSingleIconElement(iconFeaturesArray[iconFeaturesArray.length-1]);
        suggestionDiv.appendChild(singleIconElement);
        actionIcons.push(singleIconElement);
    }

    popupDiv.appendChild(userActionErrorDetailDiv);
    popupDiv.appendChild(suggestionDiv);

    popupContainerDiv.appendChild(popupDiv);

    // console.log("POPUPDIV FONT: ",window.getComputedStyle(popupDiv,null).getPropertyValue("font-family"));

    storeRectValueOfSinglePopup(popupDiv);

    let {verticallyInside,horizontallyInside} = isFullyInViewport();

    if(!verticallyInside)
    {
        popupAboveErrorWord = true;

        let dy = rectOfErrorWord.top - 2 -currentUIPopupRectangle.height;

        popupDiv.style.top    = `${dy}px`;
        popupDiv.style.flexDirection = 'column-reverse';

        userActionErrorDetailDiv.style.borderWidth = "1px 0px 0px";
    }

    if(!horizontallyInside)
    {
        let dx = rectOfErrorWord.left - currentUIPopupRectangle.width + rectOfErrorWord.width;
        popupDiv.style.left = `${dx}px`;
    }

    if(!horizontallyInside || !verticallyInside)
    {
        storeRectValueOfSinglePopup(popupDiv);
    }

    let idx = 0;
    for(let i = 0;i < actionIcons.length; i++)
    {
        while(iconFeaturesArray[idx].flag === false)idx++;
        defineActionAndBehaviourOfSingleIcon(actionIcons[i], iconFeaturesArray[idx++], singleErrorObject, rectOfErrorWord);
    }
}
const createSingleIconElement = (eachIconFeatureObject) =>
{
    let singleIconElement = document.createElement(eachIconFeatureObject.elementType);

    singleIconElement.style.width    = 'auto';
    singleIconElement.style.height   = 'auto';
    if(!eachIconFeatureObject.elementName.includes("inactive"))singleIconElement.style.cursor   = 'pointer';

    if(eachIconFeatureObject.elementName === "moresuggestion")
    {
        singleIconElement.style.display         = "flex";
        singleIconElement.style.justifyContent  = "center";
        singleIconElement.style.alignItems      = "center";
        singleIconElement.style.padding         = "0px 5px";
    }
    if(eachIconFeatureObject.elementName === "addtodictionary")singleIconElement.style.paddingTop      = "5px";
    if(eachIconFeatureObject.elementName === "ignoreall")      singleIconElement.style.paddingTop      = "3px";

    //    singleIconElement.style.zIndex   = `${-(1<<31)-1}`;

    let singleIconImg = document.createElement('img');

   if(chrome.runtime?.id)singleIconImg.src   = chrome.runtime.getURL(`imgs/icons/${eachIconFeatureObject.elementName}.svg`);
   singleIconImg.title = eachIconFeatureObject.elementTitle;

   singleIconElement.appendChild(singleIconImg);

   return singleIconElement;
}
const defineActionAndBehaviourOfSingleIcon = (singleIconElement, eachIconFeatureObject, singleErrorObject, rectOfErrorWord) =>
{
    // console.log("ACT & BEHAVE: ", eachIconFeatureObject);

    singleIconElement.addEventListener("mouseover",()=>{
        singleIconElement.style.transition = "rotate 2s ease-in-out";
        singleIconElement.style.rotate     = "y 360deg"
    })
    singleIconElement.addEventListener("mouseout",()=>{
        singleIconElement.style.transition = "none";
        singleIconElement.style.rotate     = "none"
    })
    if(eachIconFeatureObject.elementName === "moresuggestion")
    {
        // console.log("MORE SUGGESTION");
        if(singleErrorObject.suggestions.length > 1)
        {
            // console.log("YES");
            singleIconElement.addEventListener("click", async (event) =>
            {
                // console.log("HERE");

                // event.preventDefault();
                event.stopPropagation();

                popUpClicked = true;
                if(!event.button)
                {
                    let suggestionDiv = singleIconElement.parentElement;
                    suggestionDiv.removeChild(suggestionDiv.lastElementChild);

                    let suggestionCounter                  = await chrome.storage.sync.get(["suggestionCounter"]);
                    suggestionCounter                      = suggestionCounter["suggestionCounter"];

                    suggestionDiv.style.height             = `${Math.min((35*suggestionCounter),Math.min(35*(singleErrorObject.suggestions.length),105))}px`;
                    suggestionDiv.style.flexDirection      = 'column';
                    suggestionDiv.style.overflowY          = 'auto';

                    suggestionDiv.classList.add("scrollable-popup");

                    for(let i = 1; i < Math.min(suggestionCounter,singleErrorObject.suggestions.length); i++)suggestionDiv.appendChild(addSingleSuggestionButton(singleErrorObject,i));

                    let popupDiv = suggestionDiv.parentElement;
                    storeRectValueOfSinglePopup(popupDiv);

                    if(popupAboveErrorWord)
                    {
                        // console.log("NOT IN VIEWPORT AFTER EXPANSION");
                        let dy = rectOfErrorWord.top - 2 -currentUIPopupRectangle.height;

                        suggestionDiv.style.flexDirection      = 'column-reverse';

                        popupDiv.style.top = `${dy}px`;
                        storeRectValueOfSinglePopup(popupDiv);
                    }
                }
            })
        }
    }

    else
    {
        // console.log("IGNORE-ALL / ADD-TO-DICTIONARY")
        singleIconElement.addEventListener("click",async(event) =>
        {
            event.stopPropagation();
            popUpClicked = true;

            let errorWord = singleErrorObject.errorWord;
            let errorCode = singleErrorObject.errorCode;

            // console.log("REQ_ERR_WRD: ",errorWord);

            if(!event.button)
            {
                removeAllInstancesOfErrorWord(errorWord,errorCode);
                deColorizeCurrentlyHoveredWord();

                if(eachIconFeatureObject.elementName === "ignoreall")
                {
                    // console.log("IGNORE_ALL CLICKED");
                    ignoreAllWords.push(errorWord);
                }
                else
                {
                    // console.log("ADD_TO_DICTIONARY CLICKED");
                    _dictionaryWords.push(errorWord);
                    await chrome.storage.sync.set({dictionaryWords: _dictionaryWords});
                }
                // if(currentUserActiveElement.tagName === "DIV"){console.log("INSIDE DIV");getErrorsByCallingApi(currentUserActiveElement,currentUserActiveElement);}
                // else                                          {console.log("INSIDE TEXTAREA");getErrorsByCallingApi(singleErrorObject.eachTextNodeParent,currentUserActiveElement);}
            }
        })
    }
}

const addSingleSuggestionButton = (singleErrorObject,index) =>
{
    let suggestionbutton = document.createElement("button");

    suggestionbutton.style.width            = '100%';
    suggestionbutton.style.backgroundColor  = 'inherit';
    suggestionbutton.style.color            = 'inherit';
    suggestionbutton.style.border           = 'none';
    suggestionbutton.style.padding          = '0';
    suggestionbutton.style.fontSize         = 'large';
    suggestionbutton.style.zIndex           = `${-(1<<31)-1}`;
    suggestionbutton.style.cursor           = 'not-allowed';
    suggestionbutton.style.flexGrow         = 1;
    suggestionbutton.style.lineHeight       = "35px";
    suggestionbutton.style.textAlign        = "center";
    suggestionbutton.style.fontFamily       = 'SolaimanLipi', 'sans-serif !important';

    let suggestion;

    if(!index)suggestion = document.createTextNode(singleErrorObject.suggestions.length?singleErrorObject.suggestions[index]:"সাজেশন নেই");
    else      suggestion = document.createTextNode(singleErrorObject.suggestions[index]);

    if(suggestion.textContent !== "সাজেশন নেই")
    {
        suggestionbutton.addEventListener("mouseover",() => {
            suggestionbutton.style.backgroundColor  = '#44c1ea';
            suggestionbutton.style.color            = '#fff';

            suggestionbutton.style.cursor          = 'pointer';
        })
        suggestionbutton.addEventListener("mouseout",() => {
            suggestionbutton.style.backgroundColor = 'inherit';
            suggestionbutton.style.color           = 'inherit';
        })
        suggestionbutton.addEventListener("mousedown",(event)=>
        {
            popUpClicked=true;
            if(!event.button)
            {
                deColorizeCurrentlyHoveredWord();
                applySuggestion(singleErrorObject,index);

            }
        },false)
    }

    suggestionbutton.appendChild(suggestion);

    return suggestionbutton;
}

const storeRectValueOfSinglePopup = (poppedUpDiv) =>
{
    // console.log("STORE A NEW POPUP RECTANGLE");

    currentUIPopupRectangle = {top: -1, left: -1, bottom: -1, right: -1, width: 0, height: 0};

    let poppedUpDivRect = poppedUpDiv.getBoundingClientRect();

    currentUIPopupRectangle =
    {
        top:    poppedUpDivRect.top,
        bottom: poppedUpDivRect.bottom,
        left:   poppedUpDivRect.left,
        right:  poppedUpDivRect.right,
        width:  poppedUpDivRect.width,
        height: poppedUpDivRect.height,
    };
    // console.log("SO: ",currentUIPopupRectangle)
}

const callAjax = () =>
{
    if(noAjaxCall===true)
    {
        noAjaxCall=false;
        return;
    }
    // console.log("MUTATED");
    removeUnderlines();
    currentlyHoveredErrorWord = null;

    applySuggestionActiveElement = currentUserActiveElement;

    clearTimeout(APIRequestTimeout);

    let isItATextarea = (currentUserActiveElement.tagName !== "DIV");

    // console.log(mirr_textareaDiv , " AND ", currentUserActiveElement);

    let mirr_textareaDiv = null;
    if(isItATextarea)
    {
        setTimeout(() => {
            mirr_textareaDiv = mirrorShadowRoot.getMirrorShadowRootDiv();
            mirr_textareaDiv.textContent = currentUserActiveElement.value;
        }, 100);
    }

    APIRequestTimeout = setTimeout(async () =>
    {
        // console.log('API', 'calling ...... ',iconShadowRoot.getTypeGeniusStatus());
        if(iconShadowRoot.getTypeGeniusStatus())
        {
            if(isItATextarea)
            {
                // console.log("THERE INSIDE");
                //// AT FIRST COPY TEXTAREA STYLE TO mirror textarea div

                let mirr_textareaDiv                = mirrorShadowRoot.getMirrorShadowRootDiv();
                let activeElementStyles             = window.getComputedStyle(currentUserActiveElement);

                // // console.log("1st: ",activeElementStyles.font);

                mirr_textareaDiv.style.width         = `${currentUserActiveElement.clientWidth  - parseFloat(activeElementStyles.paddingLeft) - parseFloat(activeElementStyles.paddingRight)}px`;
                mirr_textareaDiv.style.height        = `${currentUserActiveElement.clientHeight - parseFloat(activeElementStyles.paddingTop)  - parseFloat(activeElementStyles.paddingBottom)}px`;
                mirr_textareaDiv.style.padding       = activeElementStyles.padding;
                mirr_textareaDiv.style.font          = activeElementStyles.font;
                mirr_textareaDiv.style.fontWeight    = activeElementStyles.fontWeight;

                // console.log("2nd: ",window.getComputedStyle(mirr_textareaDiv).font);

                ///THEN COPY THE textcontent to it
                mirr_textareaDiv.textContent = currentUserActiveElement.value;

                await getErrorsByCallingApi(mirr_textareaDiv,currentUserActiveElement);
            }
            else
            {
                // currentUserActiveElement.addEventListener("scroll",() => deColorizeCurrentlyHoveredWord(),true);
                await getErrorsByCallingApi(currentUserActiveElement,currentUserActiveElement);
            }
        }
    }, 1500);
}


export const removeUnderlines = () =>
{
    let underlineDiv = underlineShadowRoot?.getunderlineShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;
    while(underlineDiv.firstElementChild)
    {
        underlineDiv.firstElementChild.remove();
    }
}

export const getPoisitionOfElement = (element) =>
{
    const rect = element.getBoundingClientRect();
    return {
      left:     rect.left + window.scrollX,
      top:      rect.top + window.scrollY,
      width:    rect.width,
      height:   rect.height
    };
}
export const getErrorsByCallingApi = async (textContainingElement,activeElement) =>
{
    errorObjectArray = [];
    removeUnderlines();
    errorWordToOccurrenceMap.clear();

    errorObjectArray       = await getResponseFromText(textContainingElement);
    // console.log("ERR_OBJ_ARR: ",errorObjectArray);

    if(textContainingElement === activeElement)await generateUnderlineAndErrorPopup(0,0);
    else
    {
        let textElementPos = getPoisitionOfElement(textContainingElement);
        let actElementPos  = getPoisitionOfElement(activeElement);

        await generateUnderlineAndErrorPopup(actElementPos.top - textElementPos.top, actElementPos.left - textElementPos.left);
    }
    defineTypeGeniusIcon();
}
const defineTypeGeniusIcon = ()=>
{
    let icon_iconImg = iconShadowRoot.getIconShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;
    let underlineDiv = underlineShadowRoot?.getunderlineShadowRootDiv()?.firstElementChild?.firstElementChild?.firstElementChild;

    if(underlineDiv.childElementCount) icon_iconImg.src = activeIconRed;
    else                               icon_iconImg.src = activeIconGreen;
}
const getBrowserName = () =>
{
  const ua = navigator.userAgent;

  if (ua.includes('Safari') && !ua.includes('Chrome')) {
    return 'Safari';
  }
//   else if (ua.includes('Edg/')) {
//     return 'Edge';
//   } else if (ua.includes('Firefox/')) {
//     return 'Firefox';
//   } else if (ua.includes('Chrome/')) {
//     return 'Chrome';
//   }
//   else {
    return 'Unknown';
//   }
}
const getResponseFromText = async (element) =>
{
    let temporaryErrorObjectArray = [];

    let response = null , result = [], paragraphIndexArray = null;

    eachTypeOfError = Array(14).fill(0);

    // console.log("ELL: ",element);

    let textNodes = _getElementTextNodes(element);
    let textContents = textNodes.map(eachTextNode => eachTextNode.textContent);

    // console.log("TC: ",textContents);


    let grammarCheckerFlag = await chrome.storage.sync.get(["grammarCheckerFlag"]);
    grammarCheckerFlag =grammarCheckerFlag["grammarCheckerFlag"];

    try{

        const responseArray = await chrome.runtime.sendMessage(
        {
            request: "parallelRequestResponse",
            textContents: textContents,
            hashMap: Array.from(hashMap),
            ignoreAllWords: ignoreAllWords,
            _BACKEND_API_URL: _BACKEND_API_URL,
            _EXTENSION_VERSION: _EXTENSION_VERSION
        });

        if (!Array.isArray(responseArray) || !Array.isArray(responseArray[0]) || !Array.isArray(responseArray[1]))
        {
            console.error("TypeGenius received an invalid background response:", responseArray?.error || responseArray);
            return temporaryErrorObjectArray;
        }

        response            = responseArray[1];
        paragraphIndexArray = responseArray[0];
    }
    catch(error)
    {
        console.error("TypeGenius could not request spellcheck:", error);
    }


    if(response)
    {
        // console.log("RESPONSE: ",response);

        for(let i=0 ; i<textNodes.length ; i++)
        {
            if(!paragraphIndexArray[i])
            {
                const settledResponse = response[i];
                if (settledResponse?.status !== "fulfilled" || settledResponse.value?.success !== true)
                {
                    console.error("TypeGenius spellcheck request failed:", settledResponse?.value?.error || settledResponse?.reason);
                    result.push(null);
                }
                else
                {
                    result.push(settledResponse.value.data);
                }
            }
            else
            {
                result.push(hashMap.get(textNodes[i].textContent));
            }
        }

        hashMap.clear();

        // console.log("RESULT: ",result);

        result.map((eachResultObject,idx) =>
        {
            if (!eachResultObject || !Array.isArray(eachResultObject.tokens))
            {
                if (eachResultObject)
                {
                    console.error("TypeGenius received invalid spellcheck tokens:", eachResultObject);
                }
                return;
            }

            let {id, tokens} = eachResultObject;

            tokens = removeOverlappedTokens(tokens,textNodes[idx].textContent.length);

            for (let i = 0; i < tokens.length; i++)
            {
                const {token, errorCode, startIndex, suggestions} = tokens[i];

                let range = _getSelectionRangeTargetWord(textNodes[idx], startIndex, startIndex + token.length);

                // console.log("RNG: ",range);

                let rects;

                if(getBrowserName() === 'Safari')
                {
                    const rect = range.getClientRects();
                    if(rect.length >0)rects = rect[0];
                }
                else
                {
                    // console.log("OTHEEERRRRRRSSSSS");
                    rects = range.getBoundingClientRect();
                }

                let errorPos =
                {
                    top:    rects.top,
                    left:   rects.left,
                    height: rects.height,
                    width:  rects.width
                }

                // console.log("ERROR_POS: ",errorPos);

                let errorColorInfo = _getErrorInformationList(errorCode);

                const errorWithPos =
                {
                    errorWord:              token,
                    suggestions:            suggestions,
                    errorStartingIndex:     startIndex,
                    endIndex:               (startIndex + token.length),
                    eachTextNodeParent:     textNodes[idx].parentElement,
                    eachTextNode:           textNodes[idx],
                    errorPos:               errorPos,
                    errorCode:              errorColorInfo.errorCode,
                    highlightColor:         errorColorInfo.highlightColorCode,
                    underlineColor:         errorColorInfo.undelineColorCode,
                    errorType:              errorColorInfo.errorMsg,
                    errorCircle:            errorColorInfo.cardCircleColor
                }
                // console.log("ERROR_DET_OBJ_ARR: ",_errorDetailObjectArray);
                // console.log("EACH_TYPE_OF_ERROR: ",eachTypeOfError);

                for(let j=0; j<_errorDetailObjectArray.length; j++)
                {
                    // console.log(_errorDetailObjectArray[j].errorCode," && ", errorWithPos.errorCode);
                    if(_errorDetailObjectArray[j].errorCode === errorWithPos.errorCode)
                    {
                        // console.log("DESIRED IDX: ",j);
                        eachTypeOfError[j]++;
                        break;
                    }
                }
                temporaryErrorObjectArray.push(errorWithPos);
            }
            hashMap.set(textNodes[idx].textContent,{id: id, tokens: tokens});
        })
    }

    return temporaryErrorObjectArray;
}
 const removeOverlappedTokens = (apiResponseTokens, eachPlainParagraphLength) =>
 {
    let orderOccupied = Array(eachPlainParagraphLength + 1).fill(0);

    for(let i=0; i<apiResponseTokens.length;i++)
    {
        const errorDetailObject = _getErrorInformationList(apiResponseTokens[i].errorCode);
        apiResponseTokens[i].order = errorDetailObject?.order;
    }
    apiResponseTokens.sort((r1,r2) => r1.order-r2.order);
    // console.log("API_RESP_TOK: ",apiResponseTokens);

    let modifiedApiResponseTokens = [];

    for(let i=0; i<apiResponseTokens.length;i++)
    {
        let startIndex = apiResponseTokens[i].startIndex;
        let endIndex   = startIndex + apiResponseTokens[i].token.length - 1;
        let errorOrder = apiResponseTokens[i].order;

        let flag=false;
        for(let j=startIndex; j<=endIndex; j++)
        {
            if(orderOccupied[j] === 0)orderOccupied[j]=errorOrder;
            else
            {
                let k=j-1;
                while(k>=startIndex)orderOccupied[k--]=0;
                flag=true;
                break;
            }
        }
        if(flag === false)modifiedApiResponseTokens.push(apiResponseTokens[i]);
    }
    modifiedApiResponseTokens.sort((r1,r2) => r1.startIndex-r2.startIndex);
    // console.log("MOD_API_RESP_TOK: ",modifiedApiResponseTokens);


    return modifiedApiResponseTokens;
}
const generateUnderlineAndErrorPopup = async (heightCoEf,widthCoEf) =>
{
    /// PROCESS ERROROBJECTARRAY & GENERATE UNDERLINES
    for (let i = 0; i < errorObjectArray.length; i++)
    {
        let errorIndex      = i;

        const errorUnderlinePos = errorObjectArray[errorIndex]['errorPos'];
        const underlineColor    = errorObjectArray[errorIndex]['underlineColor'];
        const errorWord         = errorObjectArray[errorIndex]['errorWord'];

        underlineShadowRoot.drawErrorUnderline(errorIndex,errorUnderlinePos,underlineColor,errorWord,heightCoEf,widthCoEf,currentUserActiveElement,curScrollValue,errorWordToOccurrenceMap);
    }
    // console.log("EW_TO_OCC_MAP: ",errorWordToOccurrenceMap);
    // console.log("Hashmap: ",hashMap);

}
const applySuggestion = async (singleErrorObject, index) =>
{
    // console.log("SUGGESGTION APPLIED");

    /// IMPORTANT TO FOCUS ON ACTIVE ELEMENT
    // applySuggestionActiveElement.focus();                                                    /// CREATE PROBLEM ON GOOGLE TRANSLATE SEARCH PAGE
    if(applySuggestionActiveElement.tagName === 'DIV' && !window.location.hostname.startsWith(YOUTUBE)) applySuggestionActiveElement.focus();    /// CHECK IF FOCUS CAN BE ERASED FROM EVERY CONTENTEDITABLE DIV


    const eachTextNode              = singleErrorObject.eachTextNode;
    // console.log("eachTextNode: ",eachTextNode);
    const eachTextNodeParent        = singleErrorObject.eachTextNodeParent;
    // console.log("eachTextNodeParent: ",eachTextNodeParent);
    const rightWord                 = singleErrorObject.suggestions[index];
    // console.log("rightWord: ",rightWord);
    const errorWord                 = singleErrorObject.errorWord;
    // console.log("errorWord: ",errorWord);
    const errorStartingIndex        = singleErrorObject.errorStartingIndex;
    // console.log("errorStartingIndex: ",errorStartingIndex);


    // WHY THIS TWO ELEMENT ARE NOT THE SAME?????

    // console.log("First: ",mirr_textareaDiv);
    // console.log("Second: ",eachTextNodeParent);
    // console.log("COMP FUNC:",(mirr_textareaDiv === eachTextNodeParent));

    const wordEnd = errorStartingIndex + errorWord.length;

    popUpClicked=true;
    noAjaxCall=true;

    if (applySuggestionActiveElement.tagName !== 'DIV')
    {
        setTimeout(async ()=>
        {
            applySuggestionActiveElement.focus(); /// IMPORTANT FOR REPLACE THE SUGGESTION IN PROPER REPLACEMENT
            applySuggestionActiveElement.setSelectionRange(errorStartingIndex, wordEnd);

            document.execCommand('insertText', false, rightWord);

            applySuggestionActiveElement.focus(); /// IMPORTANT FOR REPLACE THE SUGGESTION IN PROPER REPLACEMENT
            applySuggestionActiveElement.setSelectionRange(errorStartingIndex, errorStartingIndex);


            let mirr_textareaDiv = mirrorShadowRoot.getMirrorShadowRootDiv();
            mirr_textareaDiv.textContent = applySuggestionActiveElement.value;

            await getErrorsByCallingApi(mirr_textareaDiv, applySuggestionActiveElement);
            // setTimeout(async () =>
            // {
            //     // const {selection, range} = _getSelectTargetWord(eachTextNode, errorStartingIndex, wordEnd);
            //     // document.execCommand('insertText', false, rightWord);
            // }, 10)
        },50)
        // let selectedText = eachTextNodeParent.value.substring(errorWordStartPos, wordEnd);

    }
    else
    {
        if(!window.location.hostname.startsWith(YOUTUBE))applySuggestionActiveElement.focus();

        setTimeout( async () =>
        {
            replaceText(eachTextNode, eachTextNodeParent, errorStartingIndex, errorWord, rightWord);
            await getErrorsByCallingApi(applySuggestionActiveElement,applySuggestionActiveElement);
        }, 100)
    }
}
const replaceText = (textNode, parentofTextNode, startIndex, oldWord, newWord) =>
{
    // console.log(textNode,startIndex,oldWord,newWord);
    // console.log("TEXT REPLACEMENT");

    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return;

    const selection = document.getSelection();
    let range;

    if (selection.rangeCount > 0)
    {
        range = selection.getRangeAt(0);
    }
    else
    {
        range = document.createRange();
        range.selectNodeContents(textNode);
        range.collapse(true);
        selection.addRange(range);
    }

    const cursorOffset = range.startOffset;

    range.setStart(textNode, startIndex);
    range.setEnd(textNode, startIndex + oldWord.length);
    selection.removeAllRanges();
    selection.addRange(range);

    if (document.queryCommandSupported("insertText"))
    {
        document.execCommand("insertText", false, newWord);
    }
    else
    {
        const textContent = textNode.nodeValue;
        textNode.nodeValue =
            textContent.substring(0, startIndex) +
            newWord +
            textContent.substring(startIndex + oldWord.length);

        // Restore Cursor
        const newCursorOffset = startIndex + newWord.length;
        range.setStart(textNode, newCursorOffset);
        range.setEnd(textNode, newCursorOffset);
        selection.removeAllRanges();
        selection.addRange(range);

        // parentofTextNode.dispatchEvent(new InputEvent("input", { bubbles: true }));
    }
}
