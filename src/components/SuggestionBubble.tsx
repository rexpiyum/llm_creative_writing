import React, { useState } from 'react';
import styled from 'styled-components';
import { FeedbackDialog } from '../types/slate';
import { H2, P } from './ui/UI';
import { Editable } from 'slate-react';
import EditableTextField from './ui/EditableTextField';
import ChatInput from './ui/ChatInput';
import { Editor, Node } from 'slate';
import { getFollowUpResponsesFromClaude } from '../claude/api';


export const Container = styled.div<{ $marginTop?: number }>`
  width: 20vw;
  overflow: scroll;
  background-color: #F0EEE6;
  border-radius: 10px;
  margin-top: ${({ $marginTop }) => ($marginTop !== undefined ? `${$marginTop - $marginTop * 0.3}px` : '30px')};
  margin-right: auto;
  margin-bottom: auto;
  margin-left: auto;
  padding: 20px;
  max-height:30vw;
`;

const OptionContainer = styled.div`
margin: 10px 0;
`;

const Option = styled.div`
border: 1px solid red;
border-radius: 10px;
padding: 10px;
margin: 5px 0;
/* background-color: #a2a19c; */

`;

type SuggestionBubbleProps = {
    feedbackDialog: FeedbackDialog;
    top?: number;
    onOptionSelected: (text: string) => void;
    onFollowupQuery: (userQuery: string) => void;
};




const SuggestionBubble: React.FC<SuggestionBubbleProps> = ({ feedbackDialog, top, onOptionSelected, onFollowupQuery }) => {

    const handleOnSendClick = (value:string) => {
        onFollowupQuery(value);
    }


    return (
        <Container $marginTop={top}>
            {feedbackDialog.dialogTurns.map((feedbackDialogTurn, index) => {
                return <><H2>{feedbackDialogTurn.userPrompt || feedbackDialogTurn.originalText}</H2>
                    <P>{feedbackDialogTurn.response}</P>
                    {feedbackDialogTurn.rewriteOptions && <OptionContainer>
                        {feedbackDialogTurn.rewriteOptions.map(option => <Option onClick={() => onOptionSelected(option)}>{option}</Option>)}
                    </OptionContainer>}</>
            })}

            <ChatInput onClick={handleOnSendClick}></ChatInput>
        </Container>
    );
};

export default SuggestionBubble


