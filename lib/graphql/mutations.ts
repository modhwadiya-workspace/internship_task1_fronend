import { gql } from "@apollo/client";

/* ==================================================
   Chatbot
================================================== */

export const CREATE_CHATBOT = gql`
  mutation CreateChatbot($name: String!) {
    createChatbot(name: $name) {
      id
      name
    }
  }
`;

/* ==================================================
   Workflow Nodes
================================================== */

export const CREATE_NODE = gql`
  mutation CreateNode(
    $chatbotId: String!
    $botReply: String!
    $userMessage: String
    $isStart: Boolean!
    $positionX: Int
    $positionY: Int
  ) {
    createNode(
      chatbotId: $chatbotId
      botReply: $botReply
      userMessage: $userMessage
      isStart: $isStart
      positionX: $positionX
      positionY: $positionY
    ) {
      id
      userMessage
      botReply
      isStart
      positionX
      positionY
    }
  }
`;

export const UPDATE_NODE_POSITION = gql`
  mutation UpdateNodePosition(
    $nodeId: String!
    $positionX: Int
    $positionY: Int
  ) {
    updateNode(
      nodeId: $nodeId
      positionX: $positionX
      positionY: $positionY
    ) {
      id
      positionX
      positionY
    }
  }
`;

/* 🔥 MISSING MUTATION #1 — SET START NODE */
export const UPDATE_NODE_START = gql`
  mutation UpdateNodeStart($nodeId: String!, $isStart: Boolean!) {
    updateNode(nodeId: $nodeId, isStart: $isStart) {
      id
      isStart
    }
  }
`;

export const DELETE_NODE = gql`
  mutation DeleteNode($nodeId: String!) {
    deleteNode(nodeId: $nodeId)
  }
`;

/* ==================================================
   Workflow Edges
================================================== */

/* 🔥 MISSING MUTATION #2 — CREATE EDGE */
export const CREATE_EDGE = gql`
  mutation CreateEdge(
    $chatbotId: String!
    $fromNodeId: String!
    $toNodeId: String!
  ) {
    createEdge(
      chatbotId: $chatbotId
      fromNodeId: $fromNodeId
      toNodeId: $toNodeId
    ) {
      id
      fromNodeId
      toNodeId
    }
  }
`;

export const DELETE_EDGE = gql`
  mutation DeleteEdge($edgeId: String!) {
    deleteEdge(edgeId: $edgeId)
  }
`;

export const DELETE_CHATBOT = gql`
  mutation DeleteChatbot($chatbotId: String!) {
    deleteChatbot(chatbotId: $chatbotId)
  }
`;
