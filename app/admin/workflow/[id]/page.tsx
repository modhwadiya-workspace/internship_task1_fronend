"use client";

/* ==================================================
   Imports
================================================== */

import { useState } from "react";
import { useParams } from "next/navigation";

import { useQuery, useMutation } from "@apollo/client/react";

import ReactFlow, {
  Node,
  Edge,
  Background,
  Connection,
  NodeMouseHandler,
  EdgeMouseHandler,
} from "reactflow";
import "reactflow/dist/style.css";

import { GET_CHATBOT_WORKFLOW } from "@/lib/graphql/queries";
import {
  CREATE_NODE,
  UPDATE_NODE_POSITION,
  CREATE_EDGE,
  UPDATE_NODE_START,
  DELETE_NODE,
  DELETE_EDGE,
} from "@/lib/graphql/mutations";

/* ==================================================
   Types
================================================== */

type WorkflowNode = {
  id: string;
  userMessage: string | null;
  botReply: string;
  isStart: boolean;
  positionX: number | null;
  positionY: number | null;
};

type WorkflowEdge = {
  id: string;
  fromNodeId: string;
  toNodeId: string;
};

type WorkflowResponse = {
  getChatbotWorkflow: {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
  };
};

/* ==================================================
   Component
================================================== */

export default function WorkflowEditorPage() {
  const params = useParams();
  const chatbotId = params.id as string;

  /* ---------- Query ---------- */
  const { data, loading, refetch } = useQuery<WorkflowResponse>(
    GET_CHATBOT_WORKFLOW,
    { variables: { chatbotId } }
  );

  /* ---------- Mutations ---------- */
  const [createNode] = useMutation(CREATE_NODE);
  const [updateNodePosition] = useMutation(UPDATE_NODE_POSITION);
  const [createEdge] = useMutation(CREATE_EDGE);
  const [updateStartNode] = useMutation(UPDATE_NODE_START);
  const [deleteNode] = useMutation(DELETE_NODE);
  const [deleteEdge] = useMutation(DELETE_EDGE);

  /* ---------- UI State ---------- */
  const [botReply, setBotReply] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [isStart, setIsStart] = useState(false);

  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  if (loading) return <p className="p-4">Loading workflow...</p>;
  if (!data) return null;

  /* ==================================================
     Create Node
  ================================================= */

  async function handleAddNode() {
    if (!botReply.trim()) return;

    await createNode({
      variables: {
        chatbotId,
        botReply,
        userMessage: userMessage || null,
        isStart,
        positionX: 100,
        positionY: 100,
      },
    });

    setBotReply("");
    setUserMessage("");
    setIsStart(false);

    refetch();
  }

  /* ==================================================
     Drag Node → Save Position
  ================================================= */

  async function handleNodeDragStop(_: any, node: Node) {
    await updateNodePosition({
      variables: {
        nodeId: node.id,
        positionX: Math.round(node.position.x),
        positionY: Math.round(node.position.y),
      },
    });
  }

  /* ==================================================
     Connect Nodes → Create Edge
  ================================================= */

  async function handleConnect(connection: Connection) {
    if (!connection.source || !connection.target) return;

    await createEdge({
      variables: {
        chatbotId,
        fromNodeId: connection.source,
        toNodeId: connection.target,
      },
    });

    refetch();
  }

  /* ==================================================
     Click Node → Set Start Node
  ================================================= */

  const handleNodeClick: NodeMouseHandler = async (_, node) => {
    await updateStartNode({
      variables: {
        nodeId: node.id,
        isStart: true,
      },
    });

    refetch();
  };

  /* ==================================================
     Delete Node
  ================================================= */

  async function handleDeleteNode(nodeId: string) {
    const ok = confirm("Delete this node?");
    if (!ok) return;

    await deleteNode({ variables: { nodeId } });
    refetch();
  }

  /* ==================================================
     Delete Edge
  ================================================= */

  const handleEdgeClick: EdgeMouseHandler = (_, edge) => {
    setSelectedEdgeId(edge.id);
  };

  async function handleDeleteEdge() {
    if (!selectedEdgeId) return;

    await deleteEdge({ variables: { edgeId: selectedEdgeId } });
    setSelectedEdgeId(null);
    refetch();
  }

  /* ==================================================
     Convert Backend → React Flow
  ================================================= */

  const nodes: Node[] = data.getChatbotWorkflow.nodes.map((node) => ({
    id: node.id,
    position: {
      x: node.positionX ?? 0,
      y: node.positionY ?? 0,
    },
    data: {
      label: (
        <div>
          {node.isStart && (
            <div className="text-xs text-green-600 font-bold">
              START NODE
            </div>
          )}
          <div className="font-semibold">
            {node.userMessage ?? "(Start)"}
          </div>
          <div className="text-xs text-gray-600">
            {node.botReply}
          </div>

          {/* Delete Node Button */}
          <button
            onClick={(e) => {
              e.stopPropagation(); // prevent node click
              handleDeleteNode(node.id);
            }}
            className="mt-1 text-xs text-red-600"
          >
            🗑 Delete
          </button>
        </div>
      ),
    },
  }));

  const edges: Edge[] = data.getChatbotWorkflow.edges.map((edge) => ({
    id: edge.id,
    source: edge.fromNodeId,
    target: edge.toNodeId,
  }));

  /* ==================================================
     Render
  ================================================= */

  return (
    <div style={{ height: "100vh" }}>
      {/* ---------- Top Controls ---------- */}
      <div className="p-2 border-b flex gap-2 items-center">
        <input
          value={userMessage}
          onChange={(e) => setUserMessage(e.target.value)}
          placeholder="User option"
          className="border p-1"
        />
        <input
          value={botReply}
          onChange={(e) => setBotReply(e.target.value)}
          placeholder="Bot reply"
          className="border p-1"
        />
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={isStart}
            onChange={(e) => setIsStart(e.target.checked)}
          />
          Start
        </label>
        <button
          onClick={handleAddNode}
          className="border px-3 rounded hover:bg-gray-100"
        >
          Add Node
        </button>

        {/* Delete Edge Button */}
        {selectedEdgeId && (
          <button
            onClick={handleDeleteEdge}
            className="border px-3 rounded text-red-600"
          >
            Delete Edge
          </button>
        )}
      </div>

      {/* ---------- React Flow ---------- */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        onNodeDragStop={handleNodeDragStop}
        onConnect={handleConnect}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
      >
        <Background />
      </ReactFlow>
    </div>
  );
}
