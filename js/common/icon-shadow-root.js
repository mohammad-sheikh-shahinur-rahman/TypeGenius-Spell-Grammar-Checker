// import {removePopupsAndUnderlines, getErrorsByCallingApi} from '../solutions/generic-soultion';

export class IconShadowRoot
{
    constructor(){}

    createShadowRoot(elementName, activeElement)
    {
        let shadowElement = document.createElement(elementName);
        shadowElement.attachShadow({ mode: 'open' });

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

        let iconDiv = document.createElement('div');

        iconDiv.style.position      = 'absolute';
        iconDiv.style.top           = `${Math.max(0,activeElement.offsetHeight - 25)}px`;
        iconDiv.style.left          = `${Math.max(0,activeElement.offsetWidth  - 50)}px`;
        iconDiv.style.pointerEvents = 'all';
        iconDiv.style.width         = 'auto';
        iconDiv.style.height        = 'auto';
        iconDiv.style.zIndex        = '3000000';


        let activeIconGreen         = chrome.runtime.getURL('imgs/icons/typegenius-active-green.svg');
        let inactiveIcon            = chrome.runtime.getURL('imgs/icons/typegenius-inactive.svg');
        this.typeGeniusFlag         = true;

        this.loaderImage = document.createElement('img');

        // this.loaderImage.setAttribute('icon', 'true');
        this.loaderImage.setAttribute('draggable', 'false');
        // this.loaderImage.alt           = "TypeGenius";
        // this.loaderImage.title         = "বাংলা বানান ও ব্যাকরণ সংশোধক";
        this.loaderImage.src           = activeIconGreen;
        this.loaderImage.style.height  = `${activeElement.offsetHeight>=25?22:18}px`;
        this.loaderImage.style.width   = `${activeElement.offsetHeight>=25?22:18}px`;

        this.loaderImage.pointerEvents = 'all';

        this.loaderImage.style.position = 'absolute';
        this.loaderImage.style.top      = '0px';
        this.loaderImage.style.left     = '-6px';
        this.loaderImage.style.zIndex   = '1';

        // this.loaderImage.addEventListener("click", (event) =>
        // {
        //     event.stopPropagation();

        //     if(this.typeGeniusFlag)errorNumberAndSwitchExtensionDiv.style.display = "flex";
        //     else               errorNumberAndSwitchExtensionDiv.style.display = "none";
        //     // console.log("CLICKED");

        //     // if(this.typeGeniusFlag)this.loaderImage.src = inactiveIcon; /// INACTIVE ICON NOT WORKING
        //     // else               this.loaderImage.src = activeIconGreen;

        //     this.typeGeniusFlag = !this.typeGeniusFlag;

        // }, false);

        this.loaderImage.addEventListener("mouseover", () =>
        {
            // console.log("ICON HOVERED");
            this.loaderImage.style.cursor = 'pointer';
        });
        this.loaderImage.addEventListener("mouseout", () =>
        {
            // console.log("ICON OUTED");
            this.loaderImage.style.cursor = 'default';
        });
        ///////////////////////////////////////////////////
        ///////////////////////////////////////////////////
        ///////////////////////////////////////////////////

        // let errorNumberAndSwitchExtensionDiv = document.createElement("div");

        // errorNumberAndSwitchExtensionDiv.style.position             = 'absolute';
        // errorNumberAndSwitchExtensionDiv.style.top                  = `${Math.max(0,activeElement.offsetHeight - 25)}px`;
        // errorNumberAndSwitchExtensionDiv.style.left                 = `${Math.max(0,activeElement.offsetWidth  - 25 - 25)}px`;
        // errorNumberAndSwitchExtensionDiv.style.pointerEvents        = 'all';
        // errorNumberAndSwitchExtensionDiv.style.width                = 'auto';
        // errorNumberAndSwitchExtensionDiv.style.height               = 'auto';
        // errorNumberAndSwitchExtensionDiv.style.zIndex               = '3000000';
        // errorNumberAndSwitchExtensionDiv.style.display              = "none";
        // errorNumberAndSwitchExtensionDiv.style.justifyContent       = "center";
        // errorNumberAndSwitchExtensionDiv.style.alignItems           = "center";

        // errorNumberAndSwitchExtensionDiv.style.border               = '1px solid #ff8000';
        // errorNumberAndSwitchExtensionDiv.style.backgroundColor      = 'white';
        // errorNumberAndSwitchExtensionDiv.style.color                = '#ff8000';


        // errorNumberAndSwitchExtensionDiv.style.boxShadow            = '0 0 20px rgba(48,46,77,.15)';
        // errorNumberAndSwitchExtensionDiv.style.borderRadius         = '3px';

        // errorNumberAndSwitchExtensionDiv.style.fontSize             = "1.4vmin";
        // errorNumberAndSwitchExtensionDiv.style.padding              = "0px 1px";
        // errorNumberAndSwitchExtensionDiv.style.whiteSpace           = "nowrap";

        // let errorNumberDiv      = document.createElement("div");

        // errorNumberDiv.style.height         = 'auto';
        // errorNumberDiv.style.width          = 'auto';
        // errorNumberDiv.style.fontSize       = 'small';
        // errorNumberDiv.style.padding        = '0px 3px';
        // errorNumberDiv.style.borderRight    = '1px solid';

        // errorNumberDiv.textContent = "৯৯";

        // let switchExtensionDiv  = document.createElement("div");

        // switchExtensionDiv.style.height = 'auto';
        // switchExtensionDiv.style.width  = 'auto';

        // let switchExtensionImg = document.createElement("img");
        // let powerSwitchIcon = chrome.runtime.getURL("imgs/icons/power-switch.svg");

        // switchExtensionImg.style.width   = `${activeElement.offsetHeight>=25?24:19}px`;
        // switchExtensionImg.style.height  = `${activeElement.offsetHeight>=25?24:19}px`;
        // switchExtensionImg.src = powerSwitchIcon;
        // switchExtensionImg.pointerEvents = "all";

        // switchExtensionDiv.appendChild(switchExtensionImg);

        // errorNumberAndSwitchExtensionDiv.appendChild(errorNumberDiv);
        // errorNumberAndSwitchExtensionDiv.appendChild(switchExtensionDiv);

        this.iconShadowrootDiv = overlappedDiv;

        iconDiv.appendChild(this.loaderImage);
        positionedDiv.appendChild(iconDiv);
        overlappedDiv.appendChild(positionedDiv);
        shadowElement.shadowRoot.appendChild(overlappedDiv);

        return shadowElement;
    }

    setLoaderIconPos(css)
    {
        this.setStyle(this.loaderImage, css);
        // console.log('loaderImage', this.loaderImage.style);
    }
    setErrorCounter(totalError)
    {
        this.errorCounterElement.innerText = totalError;
        this.errorCounterElement.style.display = 'inline-block';
    }
    setStyle(elem, css)
    {
        for(const prop in css) elem.style[prop] = css[prop];
    }
    getSessionKey()
    {
        // console.log('msg-hostname', window.location.hostname);
        if(window.location.hostname.length > 0) return window.location.hostname;
        return 'localhost';
    }
    getHostname()
    {
        if(window.location.hostname.length > 0) return window.location.hostname;
        return 'localhost';
    }
    getTypeGeniusStatus()
    {
        // let key    = this.getSessionKey();
        // let status = false;
        // if(typeof localStorage.getItem(key) === 'undefined' || !localStorage.getItem(key))
        // {
        //     localStorage.setItem(key, 'false');
        //     status = false;
        // }
        // else
        // {
        //     status = localStorage.getItem(key) === 'true';
        // }
        // return status;

        return this.typeGeniusFlag;
    }
    setTypeGeniusStatus(flag)
    {
        this.typeGeniusFlag = flag;
    }
    getIconShadowRootDiv()
    {
        return this.iconShadowrootDiv;
    }
}
