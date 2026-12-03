

const mainFunction = async () =>
{
    // console.log("-----MAINFUNC-----");
    const commonSolution     =  chrome.runtime.getURL("js/solutions/commonSolution.js");
    const {shothikGeneric}   = await import(commonSolution);

    let globalExtensionFlag = await chrome.storage.sync.get(["globalExtensionFlag"]);
    globalExtensionFlag = globalExtensionFlag["globalExtensionFlag"];

    let url = window.location;
    // console.log("URL_CS: ",url);

    let localExtensionFlag = await chrome.storage.sync.get([url.hostname]);
    localExtensionFlag = localExtensionFlag[url.hostname];

    if(localExtensionFlag === undefined)localExtensionFlag=true;

    if(localExtensionFlag && globalExtensionFlag)shothikGeneric();
}
mainFunction();
