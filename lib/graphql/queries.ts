import { gql } from "@apollo/client";

export const LIST_CHATBOTS = gql`
  query ListChatbots {
    listChatbots {
      id
      name
    }
  }
`;

export const CHAT = gql`
  query Chat($chatbotId: String!, $selectedNodeId: String) {
    chat(chatbotId: $chatbotId, selectedNodeId: $selectedNodeId) {
      botReply
      options {
        id
        userMessage
      }
    }
  }
`;

export const GET_CHATBOT_WORKFLOW = gql`
  query GetChatbotWorkflow($chatbotId: String!) {
    getChatbotWorkflow(chatbotId: $chatbotId) {
      nodes {
        id
        userMessage
        botReply
        isStart
        positionX
        positionY
      }
      edges {
        id
        fromNodeId
        toNodeId
      }
    }
  }
`;

