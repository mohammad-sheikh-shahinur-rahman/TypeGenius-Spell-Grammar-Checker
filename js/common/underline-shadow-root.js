export class UnderlineShadowRoot
{
    constructor() {}

    createShadowRoot(elementName, activeElement)
    {
        let shadowElement = document.createElement(elementName)
        shadowElement.attachShadow({mode: 'open'});

        shadowElement.style.position        = 'absolute';
        shadowElement.style.top             = '0px';
        shadowElement.style.left            = '0px';
        shadowElement.style.pointerEvents   = 'none';
        shadowElement.style.zIndex          = 'auto';

        let overlappedDiv = document.createElement('div');

        overlappedDiv.style.position        = 'absolute';
        overlappedDiv.style.top             = '0px';
        overlappedDiv.style.left            = '0px';
        overlappedDiv.style.height          = `${activeElement.offsetHeight}px`;
        overlappedDiv.style.width           = `${activeElement.offsetWidth}px`;

        let positionedDiv = document.createElement('div');

        positionedDiv.style.boxSizing     = 'content-box';
        positionedDiv.style.height        = `${activeElement.offsetHeight}px`;
        positionedDiv.style.width         = `${activeElement.offsetWidth}px`;
        positionedDiv.style.position      = 'relative';
        positionedDiv.style.pointerEvents = 'none';
        positionedDiv.style.overflow      = 'hidden';
        positionedDiv.style.border        = '0px';
        positionedDiv.style.borderRadius  = '0px';
        positionedDiv.style.padding       = '0px';
        positionedDiv.style.margin        = '0px';

        let anotherPositionedDiv = document.createElement("div");

        anotherPositionedDiv.style.position = 'absolute';
        anotherPositionedDiv.style.top      = '0px';
        anotherPositionedDiv.style.left     = '0px';

        let underlineDiv = document.createElement('div');

        underlineDiv.style.height = `${Math.max(activeElement.offsetHeight * 3,1000)}px`;
        underlineDiv.style.width  = `${Math.max(activeElement.offsetWidth  * 3,1000)}px`;

        this.underlineShadowRootDiv = overlappedDiv;

        anotherPositionedDiv.appendChild(underlineDiv);
        positionedDiv.appendChild(anotherPositionedDiv);
        overlappedDiv.appendChild(positionedDiv);
        shadowElement.shadowRoot.appendChild(overlappedDiv);

        return shadowElement;
    }

    setStyle(elem, css)
    {
        for (const prop in css) elem.style[prop] = css[prop];
    }
    addAlpha(color, opacity)
    {
        // coerce values so ti is between 0 and 1.
        const _opacity = Math.round(Math.min(Math.max(opacity || 1, 0), 1) * 255);
        return color + _opacity.toString(16).toUpperCase();
    }

    drawErrorUnderline(errorIndex,underlinePosition,underlineColor,errorWord,heightCoEf,widthCoEf,currentUserActiveElement,curScrollValue,errorWordToOccurrenceMap)
    {
        let underlineDiv                = this.underlineShadowRootDiv.firstElementChild.firstElementChild.firstElementChild;
        let clientRectofUnderlineDiv    = underlineDiv.getBoundingClientRect();

        let eachUnderlineDivsKid = document.createElement('div');
        eachUnderlineDivsKid.id  = `shothik-error-underline${errorIndex}`;
        eachUnderlineDivsKid.className += 'underlines';

        eachUnderlineDivsKid.style.top       = `${underlinePosition.top  - clientRectofUnderlineDiv.top + heightCoEf - ((currentUserActiveElement.tagName === "DIV")?0:curScrollValue)}px`;
        eachUnderlineDivsKid.style.left      = `${underlinePosition.left - clientRectofUnderlineDiv.left + widthCoEf}px`;
        eachUnderlineDivsKid.style.height    = `${underlinePosition.height}px`;
        eachUnderlineDivsKid.style.width     = `${underlinePosition.width}px`;
        eachUnderlineDivsKid.style.position  = 'absolute';
        eachUnderlineDivsKid.style.margin    = '0';
        eachUnderlineDivsKid.style.padding   = '0';


        let errorWordRangeDiv = document.createElement('div');

        errorWordRangeDiv.style.position    = 'absolute';
        errorWordRangeDiv.style.height      = '100%';
        errorWordRangeDiv.style.width       = '100%';

        let underlineRangeDiv = document.createElement('div');

        underlineRangeDiv.style.position        = 'absolute';
        underlineRangeDiv.style.bottom          = '-1px';
        underlineRangeDiv.style.height          = '2px';
        underlineRangeDiv.style.width           = '100%';
        underlineRangeDiv.style.zIndex          = '2147483640';
        underlineRangeDiv.style.backgroundColor = `${underlineColor}`;

        eachUnderlineDivsKid.appendChild(errorWordRangeDiv);
        eachUnderlineDivsKid.appendChild(underlineRangeDiv);
        underlineDiv.appendChild(eachUnderlineDivsKid);

        let occurenceArray = errorWordToOccurrenceMap.get(errorWord);
        if(occurenceArray === undefined){occurenceArray = [];}
        occurenceArray.push(eachUnderlineDivsKid);
        errorWordToOccurrenceMap.set(errorWord,occurenceArray);

        // let errorCss =
        // {
        //     'top':   `${underlinePosition.top - }px`,
        //     'left':   `${underlinePosition.left}px`,
        //     'height': `${underlinePosition.height}px`,
        //     'width': `${underlinePosition.width}px`,
        //     'transition': 'transform 3ms ease-in-out',
        //     'z-index': '9999',
        //     'border-bottom': `1.5pt solid ${underlineColor}`
        // }

        // this.setStyle(errorUnderlineElement, errorCss);

        // // get the error popup element from the shadow root
        // const customElem3 = document.querySelector("shothik-extension-popup");

        // let popupElement = customElem3.shadowRoot.getElementById(`${errorPopupId}`);

        // if (popupElement)
        // {
        //     // mouse over the underline
        //     errorUnderlineElement.addEventListener('mouseover', (event) =>
        //     {
        //         errorUnderlineElement.style.backgroundColor = this.addAlpha(highlightColor,0.25);

        //         let mousePosition = errorUnderlineElement.getBoundingClientRect();

        //         if (popupElement) {
        //             errorUnderlineElement.style.pointerEvents = 'none';
        //             popupElement.style.display = 'block';
        //             popupElement.style.top = `${((mousePosition.top+mousePosition.bottom)/2)-((mousePosition.bottom-mousePosition.top)/4)}px`;
        //             popupElement.style.left = `${mousePosition.left}px`;
        //         } else {
        //             console.log('debug-message', 'Error popup element not found');
        //         }

        //     }, false)


        //     // mouse leave from the underline
        //     errorUnderlineElement.addEventListener('mouseleave', (event) =>
        //     {
        //         // show & hide popup dialog
        //         let hidePopupAfterTimeout = null;
        //         popupElement.addEventListener('mouseover', (event) => {
        //             popupElement.style.display = 'block';
        //             clearTimeout(hidePopupAfterTimeout);
        //         }, false);

        //         popupElement.addEventListener('mouseleave', (event) => {
        //             hidePopupAfterClientLeaveTheMouse();
        //         }, false);

        //         const hidePopupAfterClientLeaveTheMouse = () => {
        //             hidePopupAfterTimeout = setTimeout(() => {
        //                 popupElement.style.display = 'none';
        //                 errorUnderlineElement.style.pointerEvents = 'auto';
        //                 errorUnderlineElement.style.backgroundColor = 'transparent';
        //             }, 400);
        //         }

        //         hidePopupAfterClientLeaveTheMouse();
        //         event.stopPropagation();
        //     }, false)
        // }

        // else
        // {
        //     // please insert/create popup error elements fist otherwise we can't map with underline
        //     console.log('msg', 'Popup element not found in the DOM');
        // }

        // this.underlineShadowRootDiv.appendChild(errorUnderlineElement);
    }
    getunderlineShadowRootDiv()
    {
        return this.underlineShadowRootDiv;
    }
}
