// import { GMAIL } from "../config";

export class MethodUtility
{
    /**
     * Return active element input type
     * @param {HTMLElement} activeElement
     * @returns {*} a type like (input, textarea, contenteditable or false)
     */
    getEditableElementType(activeElement)
    {
        if(activeElement && activeElement.tagName === 'TEXTAREA' )                                                  return 'textarea';
        else if(activeElement && activeElement.tagName === 'INPUT' && ['text', 'search'].includes(activeElement.type)) return 'input';
        else if(activeElement && activeElement.hasAttribute('contenteditable') && activeElement['contentEditable']) return 'contenteditable';
        else                                                                                                        return false;
    }
    removeAllChildNodes (parent, className)
    {
        const items = parent.getElementsByClassName(className)
        for (let i = items.length - 1; i >= 0; i--){items[i].remove();}
    }
}