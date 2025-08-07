
import React, { useCallback, useMemo, useState } from 'react'
import { createEditor, Descendant, Node, Transforms, Range, BaseEditor } from 'slate'
import { Slate, Editable, withReact, RenderElementProps, ReactEditor } from 'slate-react'
import { HistoryEditor, withHistory } from 'slate-history'
import callClaude from '../Claude'
import { CustomElement, FeedbackDialogTurn, FeedbackDialog } from '../types/slate'
import { clearAllHighlights, extractJson, findTextRange, getTextNode, replaceFirstTextInRange, searchTextNode } from '../Utils'
import HighlightedText from './HighlightedTextNode'
import story from './sample'
import feedbackData from './sampleResponse'
import { styled } from 'styled-components'
import SuggestionBubble from './SuggestionBubble'
import { CircularIconButton } from './ui/CircularIconButton'
import { ReactComponent as CheckIcon } from '../check.svg';
import getInitalResponsesFromClaude, { getFollowUpResponsesFromClaude } from '../claude/api'
import { clear } from 'console'
import { RectangularIconButton } from './ui/RectangularIconButton'


const initialValue: CustomElement[] = [
    {
        type: 'paragraph',
        children: [{ text: story }],
    },
]


const Container = styled.div`
width:100vw;
max-width: 1200px;
margin:auto;
display:flex;
flex-direction: row;
`;

const ButtonContainer = styled.div`
    width:40vw;
    justify-content: right;
    display: flex;
    align-items: center;
    gap: 10px;
`;

const LeftMarginContainer = styled.div`
    width:30vw;
`;

const RightMarginContainer = styled.div`
    width:30vw;
`;

const CenterContainer = styled.div`
    width:40vw;
`;


const TextEditor = () => {

    const withInlineHighlight = (editor: BaseEditor & ReactEditor & HistoryEditor) => {
        const { isInline } = editor;
        editor.isInline = (element) =>
            element.type === 'highlight' ? true : isInline(element);
        return editor;
    };

    const editor = useMemo(() => withInlineHighlight(withHistory(withReact(createEditor()))), [])

    const [currentBubbleIndex, setCurrentBubbleIndex] = useState(-1);
    const [bubbleY, setBubbleY] = useState(100);
    const [feedbackDialogs, setFeedbackDialogs] = useState<FeedbackDialog[]>([]);
    const [highlightNodes, setHighlightNodes] = useState<Element[]>()
    const [loading, setLoading] = React.useState(false);
    const [showHighlights, setShowHighlights] = useState(false);


    const handleButtonClick = () => {
        setLoading(true)
        // console.log(editor.children)
        // // let suggestions: Suggestion[] = JSON.parse(feedbackData);
        // // suggestions.map((suggestion: Suggestion, index: number) => {
        // //     console.log(suggestion)
        // //     suggestion.range = findTextRange(editor, suggestion.original_text);
        // //     addMetaData(findTextRange(editor, suggestion.original_text), suggestion, index)
        // //     console.log(editor.children)
        // //     if (suggestion.range) {
        // //         console.log(getTextNode(editor, suggestion.range))
        // //         suggestion.textNode = getTextNode(editor, suggestion.range)
        // //     }
        // // })
        // // setSuggestions(suggestions)

        getInitalResponsesFromClaude(Node.string(editor), feedbackDialogs).then(response => {
            if (response.content[0].type == "text") {
                console.log(response.content[0].text)

                let initialFeedbackDialogTurns: FeedbackDialogTurn[] = JSON.parse(response.content[0].text);
                clearAllHighlights(editor);
                let tmpFeedbackDialogs: FeedbackDialog[] = [];
                initialFeedbackDialogTurns.map((dialogTurn: FeedbackDialogTurn, index: number) => {
                    const origianlRange = findTextRange(editor, dialogTurn.originalText);
                    let newDialog: FeedbackDialog = {
                        originalText: dialogTurn.originalText,
                        dialogTurns: [dialogTurn],
                    }
                    if (origianlRange) {
                        newDialog.slateMetadata = {
                            originalRange: origianlRange,
                            path: origianlRange.anchor.path
                        }
                    }
                    tmpFeedbackDialogs.push(newDialog);
                    createHighlightNodes(origianlRange, newDialog, index)
                });
                setFeedbackDialogs(tmpFeedbackDialogs)
                setLoading(false)
                setShowHighlights(true);
                setCurrentBubbleIndex(-1);
            }
        }).catch(error => {
            console.error("Error calling Claude:", error);
            setLoading(false);
        })
    }

    const toggleHighlights = () => {
        setShowHighlights(!showHighlights);
        setCurrentBubbleIndex(-1);
    }

    const handleFollowupQuery = (userQuery: string) => {
        getFollowUpResponsesFromClaude(Node.string(editor), userQuery, feedbackDialogs[currentBubbleIndex]).then(response => {
            if (response.content[0].type == "text") {
                console.log(response.content[0].text)
                let followUpDialogTurn: FeedbackDialogTurn = JSON.parse(response.content[0].text);
                if (followUpDialogTurn) {
                    let tmpFeedbackDialogs = [...feedbackDialogs];
                    let currentDialog = tmpFeedbackDialogs[currentBubbleIndex];
                    currentDialog.dialogTurns.push(followUpDialogTurn);
                    setFeedbackDialogs(tmpFeedbackDialogs);
                }
            }
        })
    }


    const createHighlightNodes = (range: Range | null, dialog: FeedbackDialog, index: number) => {
        if (!range) return;
        Transforms.wrapNodes(
            editor,
            {
                type: 'highlight',
                data: dialog,
                index: index,
                children: []
            },
            {
                at: range,
                split: true
            }
        );
    }


    const renderElement = (props: RenderElementProps) => {
        const { element, attributes, children } = props;

        if (showHighlights && element.type === 'highlight') {
            const tooltip = JSON.stringify(element.data) || 'Suggested improvement';

            return (
                <HighlightedText selected={element.index == currentBubbleIndex} onSelected={(e: React.MouseEvent<HTMLElement>) => {
                    console.log(e.pageY)
                    setBubbleY(e.pageY)
                    currentBubbleIndex == element.index ? setCurrentBubbleIndex(-1) : setCurrentBubbleIndex(element.index)
                }}{...attributes}>{children}
                </HighlightedText>
            );
        }
        // Default fallback rendering
        return <span {...attributes}>{children}</span>;
    };

    const replaceText = (text: string) => {
        if (!feedbackDialogs) return

        let range = findTextRange(editor, feedbackDialogs[currentBubbleIndex].originalText)
        console.log(range)
        if (range) {
            Transforms.delete(editor, { at: range })
            Transforms.insertText(editor, text, { at: range.anchor })
        }
    }

    return <Container>
        <LeftMarginContainer>
        </LeftMarginContainer>

        <CenterContainer>
            <ButtonContainer>
                <RectangularIconButton
                    label="Run It by Claude"
                    icon={<CheckIcon />}
                    onClick={handleButtonClick}
                    loading={loading}
                />
                 <button onClick={toggleHighlights} style={{ marginTop: '20px' }}>
                    {showHighlights ? 'Hide Highlights' : 'Show Highlights'}
                </button>
            </ButtonContainer>

            <Slate editor={editor} initialValue={initialValue}>

                <Editable
                    renderElement={renderElement}
                    style={{
                        fontFamily: 'Georgia, serif',
                        fontSize: '18px',
                        lineHeight: '1.6',
                        outline: 'none',
                        cursor: 'text',
                        width: '40vw',
                        margin: 'auto',
                        marginTop: '10vw'
                    }}
                    suppressContentEditableWarning={true}></Editable>
            </Slate>
        </CenterContainer>

        <RightMarginContainer>
            {currentBubbleIndex > -1 && feedbackDialogs && <SuggestionBubble top={bubbleY} feedbackDialog={feedbackDialogs[currentBubbleIndex]} onOptionSelected={(text: string) => { replaceText(text) }} onFollowupQuery={handleFollowupQuery} ></SuggestionBubble>}
        </RightMarginContainer>

    </Container>

}

export default TextEditor