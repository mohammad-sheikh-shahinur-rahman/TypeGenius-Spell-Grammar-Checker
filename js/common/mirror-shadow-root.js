
export class MirrorShadowRoot
{
    constructor() {}

    createShadowRoot(elementName,activeElement)
    {
        let shadowElement = document.createElement(elementName);
        shadowElement.attachShadow({mode: 'open'});

        let textareaDiv = document.createElement('div');

        let activeElementStyles = getComputedStyle(activeElement);

        textareaDiv.style.margin        = "0px";
        textareaDiv.style.boxSizing     = "content-box";
        textareaDiv.style.borderWidth   = "0px";
        textareaDiv.style.width         = `${parseInt(activeElementStyles.width) - parseInt(activeElementStyles.paddingLeft) - parseInt(activeElementStyles.paddingRight)}px`;
        textareaDiv.style.height        = `${parseInt(activeElementStyles.height) - parseInt(activeElementStyles.paddingTop) - parseInt(activeElementStyles.paddingBottom)}px`;
        textareaDiv.style.padding       = activeElementStyles.padding;
        textareaDiv.style.font          = activeElementStyles.font;
        textareaDiv.style.fontWeight    = activeElementStyles.fontWeight;
        textareaDiv.style.direction     = "ltr";
        textareaDiv.style.textAlign     = "left";
        textareaDiv.style.textShadow    = "none";
        textareaDiv.style.textIndent    = "0px";
        textareaDiv.style.letterSpacing = "normal";
        textareaDiv.style.wordBreak     = "normal";
        textareaDiv.style.wordSpacing   = "0px";
        textareaDiv.style.writingMode   = "horizontal-tb";
        textareaDiv.style.whiteSpace    = "pre-wrap";
        textareaDiv.style.verticalAlign = activeElementStyles.verticalAlign;
        textareaDiv.style.clear         = activeElementStyles.clear;
        textareaDiv.style.position      = "fixed";
        textareaDiv.style.top           = "0px";
        textareaDiv.style.left          = "0px";
        textareaDiv.style.borderColor   = "transparent";
        textareaDiv.style.background    = "transparent";
        textareaDiv.style.pointerEvents = "none";
        textareaDiv.style.overflow      = "hidden";
        textareaDiv.style.color         = "transparent";
        textareaDiv.style.zIndex        = "-2147483648";
        textareaDiv.style.visibility    = "hidden";

        textareaDiv.textContent = activeElement.value;

        this.mirrorShadowRootDiv = textareaDiv;

        let popupContainerDiv   = this.createPopupContainerDiv();
        let popupContainerStyle = this.createPopupStyle();

        shadowElement.shadowRoot.appendChild(popupContainerStyle);
        shadowElement.shadowRoot.appendChild(textareaDiv);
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
    getMirrorShadowRootDiv()
    {
        return this.mirrorShadowRootDiv
    }
    getPopupContainerDiv()
    {
        return this.popupContainerDiv;
    }
}
