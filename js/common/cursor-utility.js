const createCustomRange = (node, cursorPosition, range) =>
{
    if (!range)
    {
        range = document.createRange()
        range.selectNode(node);
        range.setStart(node, 0);
    }

    if (cursorPosition === 0)
    {
        range.setEnd(node, cursorPosition);
    }
    else if (node && cursorPosition > 0)
    {
        if (node.nodeType === Node.TEXT_NODE)
        {
            if (node.textContent.length < cursorPosition)
            {
                cursorPosition -= node.textContent.length;
            }
            else
            {
                range.setEnd(node, cursorPosition);
                cursorPosition = 0;
            }
        }
        else
        {
            for (let lp = 0; lp < node.childNodes.length; lp++)
            {
                range = createCustomRange(node.childNodes[lp], cursorPosition, range);

                if (cursorPosition === 0)
                {
                    break;
                }
            }
        }
    }
    return range;
}

const setCursorPosition = (element, cursorPosition) =>
{
    if (cursorPosition >= 0)
    {
        let selection = window.getSelection();

        let range = createCustomRange(element, cursorPosition);

        if (range)
        {
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }
}

function getTextNodesIn(node)
{
    let textNodes = [];
    if (node.nodeType === 3)
    {
        textNodes.push(node);
    }
    else
    {
        let children = node.childNodes;
        for (let i = 0, len = children.length; i < len; ++i)
        {
            textNodes.push.apply(textNodes, getTextNodesIn(children[i]));
        }
    }
    return textNodes;
}


function selectTargetWord(el, start, end)
{
    if (document.createRange && window.getSelection)
    {
        let range = document.createRange();
        range.selectNodeContents(el);
        let textNodes = getTextNodesIn(el);
        let foundStart = false;
        let charCount = 0, endCharCount;

        for (let i = 0, textNode; (textNode = textNodes[i++]);)
        {
            endCharCount = charCount + textNode.length;
            if (!foundStart && start >= charCount && (start < endCharCount || (start === endCharCount && i <= textNodes.length)))
            {
                range.setStart(textNode, start - charCount);
                foundStart = true;
            }
            if (foundStart && end <= endCharCount)
            {
                range.setEnd(textNode, end - charCount);
                break;
            }
            charCount = endCharCount;
        }

        let sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        //sel.deleteFromDocument(); //remove selection text
    }
    /*else if (document.selection && document.body.createTextRange)
    {
        let textRange = document.body.createTextRange();
        textRange.moveToElementText(el);
        textRange.collapse(true);
        textRange.moveEnd("character", end);
        textRange.moveStart("character", start);
        textRange.select();
    }*/

}


function getSelectTargetWord(textNode, start, end)
{
    document.getSelection().removeAllRanges();
    if (document.createRange && window.getSelection)
    {
        let range = document.createRange();
        range.selectNodeContents(textNode);
        let charCount = 0;
        range.setStart(textNode, (start) - charCount);
        range.setEnd(textNode, end - charCount);

        let sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        return {selection: sel, range};
    }
    return null;
}
// function getSelectTargetWord(el, start, end)
// {
//     document.getSelection().removeAllRanges();
//     if (document.createRange && window.getSelection)
//     {
//         let range = document.createRange();
//         range.selectNodeContents(el);
//         let textNodes = getTextNodesIn(el);
//         let foundStart = false;
//         let charCount = 0, endCharCount;

//         for (let i = 0, textNode; (textNode = textNodes[i++]);)
//         {
//             endCharCount = charCount + textNode.length;
//             if (
//                 !foundStart &&
//                 start >= charCount &&
//                 (start < endCharCount ||
//                     (start === endCharCount && i <= textNodes.length))
//             )
//             {
//                 range.setStart(textNode, start - charCount);
//                 foundStart = true;
//             }
//             if (foundStart && end <= endCharCount)
//             {
//                 range.setEnd(textNode, end - charCount);
//                 break;
//             }
//             charCount = endCharCount;
//         }

//         let sel = window.getSelection();
//         sel.removeAllRanges();
//         sel.addRange(range);

//         return {selection: sel, range};
//     }
//     return null;
// }


// select word in contenteditable element by given start and end position


// https://stackoverflow.com/questions/46985158/how-to-make-range-offset-to-work-with-html-elements-in-a-multiple-line-contented

// single line but multiple text nodes

// function getSelectionRangeTargetWord(element, start, end)
// {
//     if (document.createRange && window.getSelection)
//     {
//         let range = document.createRange();
//         range.selectNodeContents(element);
//         let textNodes = getTextNodesIn(element);
//         let foundStart = false;
//         let charCount = 0, endCharCount;

//         for (let i = 0, textNode; (textNode = textNodes[i++]);)
//         {
//             endCharCount = charCount + textNode.length;
//             if (
//                 !foundStart &&
//                 start >= charCount &&
//                 (start < endCharCount ||
//                     (start === endCharCount && i <= textNodes.length))
//             )
//             {
//                 range.setStart(textNode, (start) - charCount);
//                 foundStart = true;
//             }
//             if (foundStart && end <= endCharCount)
//             {
//                 range.setEnd(textNode, end - charCount);
//                 break;
//             }
//             charCount = endCharCount;
//         }
//         return range;
//     }
//     return null;
// }
function getSelectionRangeTargetWord(textNode, start, end)
{
    if (document.createRange && window.getSelection)
    {
        let range = document.createRange();
        range.selectNodeContents(textNode);
        let charCount    = 0;
        range.setStart(textNode, (start) - charCount);
        range.setEnd(textNode, end - charCount);
        return range;
    }
    return null;
}

const getElementTextNodes = (node) =>
{
    let textNodes = [];
    if (node.nodeType === 3)
    {
        textNodes.push(node);
    }
    else
    {
        let children = node.childNodes;
        for (let i = 0, len = children.length; i < len; ++i)
        {
            textNodes.push.apply(textNodes, getElementTextNodes(children[i]));
        }
    }
    return textNodes;
}



// dispatchPaste(globalEvent.target, suggested_word);
const dataTransfer = new DataTransfer();
function dispatchPaste(target, text)
{
    // this may be 'text/html' if it's required
    dataTransfer.setData('text/plain', text);

    target.dispatchEvent(
        new ClipboardEvent('paste',
        {
            clipboardData: dataTransfer,

            // need these for the event to reach Draft paste handler
            bubbles: true,
            cancelable: true
        })
    );

    // clear DataTransfer Data
    dataTransfer.clearData();
}

// https://stackoverflow.com/questions/64618729/how-do-you-get-and-set-the-caret-position-in-a-contenteditable/64823701#64823701
// http://jsfiddle.net/TjXEG/900/

export
{
    setCursorPosition,
    selectTargetWord,
    getSelectTargetWord,
    getSelectionRangeTargetWord,
    dispatchPaste,
    getElementTextNodes
};
