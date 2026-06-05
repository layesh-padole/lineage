import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import ReactFlow, {
  useNodesState,
  useEdgesState,
  addEdge,
  ConnectionLineType,
  useReactFlow,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import CustomNode from './components/CustomNode';
import SidePanel from './components/SidePanel';
import SearchBar from './components/SearchBar';
import Controls from './components/Controls';
import AddMetadataModal from './components/AddMetadataModal';
import { computeLayout } from './utils/layout';

const nodeTypes = {
  custom: CustomNode,
};

function App({ graphData }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [hiddenNodes, setHiddenNodes] = useState(new Set());
  const [highlightedNodes, setHighlightedNodes] = useState(new Set());
  const [connectedNodes, setConnectedNodes] = useState(new Set());
  const [extraFieldsMap, setExtraFieldsMap] = useState({});
  const [modalInfo, setModalInfo] = useState({ open: false, nodeId: null, nodeName: '' });
  const [direction, setDirection] = useState('TB');
  const [isLoading, setIsLoading] = useState(true);

  const { zoomIn, zoomOut, fitView } = useReactFlow();

  // Ref so all callbacks always see the latest data without being in deps arrays
  const dataRef = useRef(graphData);
  useEffect(() => { dataRef.current = graphData; }, [graphData]);

  const openAddMetadata = useCallback((nodeId) => {
    const nodeData = dataRef.current?.nodes.find((n) => n.id === nodeId);
    setModalInfo({ open: true, nodeId, nodeName: nodeData?.label || nodeId });
  }, []);

  const handleApplyFields = useCallback((nodeId, keys, applyToAll) => {
    setExtraFieldsMap((prev) => {
      if (applyToAll) {
        const next = { ...prev };
        dataRef.current?.nodes.forEach((n) => {
          next[n.id] = [...new Set([...(next[n.id] || []), ...keys])];
        });
        return next;
      }
      return {
        ...prev,
        [nodeId]: [...new Set([...(prev[nodeId] || []), ...keys])],
      };
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalInfo({ open: false, nodeId: null, nodeName: '' });
  }, []);

  const toggleNodeExpansion = useCallback((nodeId) => {
    const nodeEdges = dataRef.current?.edges.filter((edge) => edge.source === nodeId);
    const childNodeIds = nodeEdges.map((edge) => edge.target);

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const newExpanded = !node.data.expanded;
          if (newExpanded) {
            setHiddenNodes((prev) => {
              const next = new Set(prev);
              childNodeIds.forEach((id) => next.delete(id));
              return next;
            });
          } else {
            setHiddenNodes((prev) => {
              const next = new Set(prev);
              childNodeIds.forEach((id) => next.add(id));
              return next;
            });
          }
          return { ...node, data: { ...node.data, expanded: newExpanded } };
        }
        return node;
      })
    );
  }, [setNodes]);

  const onNodeClick = useCallback((event, node) => {
    const connectedNodeIds = new Set();
    dataRef.current?.edges.forEach((edge) => {
      if (edge.source === node.id) connectedNodeIds.add(edge.target);
      if (edge.target === node.id) connectedNodeIds.add(edge.source);
    });
    connectedNodeIds.add(node.id);
    setConnectedNodes(connectedNodeIds);

    const nodeData = dataRef.current?.nodes.find((n) => n.id === node.id);
    setSelectedNode(nodeData);
    setSidePanelOpen(true);
  }, []);

  const toggleDirection = useCallback(() => {
    setDirection((prev) => {
      const next = prev === 'TB' ? 'LR' : 'TB';
      setNodes((nds) => computeLayout(nds, dataRef.current?.edges, next));
      setTimeout(() => fitView({ duration: 400 }), 50);
      return next;
    });
  }, [setNodes, fitView]);

  const initializeGraph = useCallback(() => {
    if (!dataRef.current?.nodes?.length) return;
    setIsLoading(true);
    const sourceSet = new Set(dataRef.current?.edges.map((e) => e.source));

    setTimeout(() => {
      const rawNodes = dataRef.current?.nodes.map((node) => ({
        id: node.id,
        type: 'custom',
        position: { x: 0, y: 0 },
        data: {
          ...node,
          hasChildren: sourceSet.has(node.id),
          expanded: true,
          onToggleExpanded: () => toggleNodeExpansion(node.id),
        },
      }));

      const processedNodes = computeLayout(rawNodes, dataRef.current?.edges, 'TB');

      const processedEdges = dataRef.current?.edges.map((edge, index) => ({
        id: `edge-${index}`,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#94a3b8', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#94a3b8',
        },
        labelStyle: { fill: '#374151', fontWeight: 500, fontSize: 12 },
        labelBgStyle: {
          fill: 'white',
          fillOpacity: 1,
          stroke: '#e5e7eb',
          strokeWidth: 1,
        },
        labelBgPadding: [6, 10],
        labelBgBorderRadius: 4,
      }));

      setNodes(processedNodes);
      setEdges(processedEdges);
      setIsLoading(false);
      setTimeout(() => fitView({ padding: 0.05, duration: 400 }), 50);
    }, 0);
  }, [setNodes, setEdges, toggleNodeExpansion]);

  useEffect(() => {
    initializeGraph();
  }, [initializeGraph, graphData]);

  const filteredNodes = useMemo(() => {
    return nodes
      .filter((node) => !hiddenNodes.has(node.id))
      .map((node) => ({
        ...node,
        className: connectedNodes.has(node.id) ? 'connected-node' : '',
        data: {
          ...node.data,
          extraFields: extraFieldsMap[node.id] || [],
          onOpenAddMetadata: openAddMetadata,
          isSearchMatch: !!(
            searchTerm &&
            (node.data.label || '').toLowerCase().includes(searchTerm.toLowerCase())
          ),
        },
      }));
  }, [nodes, hiddenNodes, searchTerm, connectedNodes, extraFieldsMap, openAddMetadata]);

  const filteredEdges = useMemo(() => {
    return edges
      .filter((edge) => !hiddenNodes.has(edge.source) && !hiddenNodes.has(edge.target))
      .map((edge) => {
        const isConnected =
          connectedNodes.has(edge.source) && connectedNodes.has(edge.target);
        return {
          ...edge,
          style: {
            ...edge.style,
            stroke: isConnected ? '#3b82f6' : '#94a3b8',
            strokeWidth: isConnected ? 3 : 2,
          },
          markerEnd: {
            ...edge.markerEnd,
            color: isConnected ? '#3b82f6' : '#94a3b8',
          },
        };
      });
  }, [edges, hiddenNodes, connectedNodes]);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const clearHighlight = useCallback(() => {
    setHighlightedNodes(new Set());
    setConnectedNodes(new Set());
  }, []);

  const handleReset = useCallback(() => {
    setSearchTerm('');
    setHiddenNodes(new Set());
    setSidePanelOpen(false);
    setSelectedNode(null);
    setExtraFieldsMap({});
    clearHighlight();
    setNodes((nds) =>
      computeLayout(
        nds.map((node) => ({ ...node, data: { ...node.data, expanded: true } })),
        dataRef.current?.edges,
        direction
      )
    );
    setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
  }, [setNodes, clearHighlight, fitView, direction]);

  if (!graphData) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb' }}>
        <span style={{ fontSize: 14, color: '#9ca3af' }}>No lineage data provided.</span>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb' }}>
      <div className="navbar">
        <h1 className="title">Data Lineage Visualization</h1>
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={() => setSearchTerm('')}
        />
        <button className="layout-toggle-btn" onClick={toggleDirection}>
          {direction === 'TB' ? '⟶  Left to Right' : '↓  Top to Bottom'}
        </button>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        {isLoading && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', background: '#f9fafb', zIndex: 100,
            flexDirection: 'column', gap: 12,
          }}>
            <div style={{ fontSize: 14, color: '#6b7280', fontWeight: 500 }}>
              Computing layout for {dataRef.current?.nodes.length.toLocaleString()} nodes…
            </div>
          </div>
        )}
        <ReactFlow
          nodes={filteredNodes}
          edges={filteredEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={clearHighlight}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          attributionPosition="bottom-right"
          style={{ width: '100%', height: '100%' }}
          nodesDraggable={true}
          nodesConnectable={false}
          elementsSelectable={true}
          onlyRenderVisibleElements={true}
          minZoom={0.005}
        />

        <Controls
          onZoomIn={() => zoomIn()}
          onZoomOut={() => zoomOut()}
          onFitView={() => fitView({ padding: 0.15, duration: 400 })}
          onReset={handleReset}
        />

        <SidePanel
          node={selectedNode}
          isOpen={sidePanelOpen}
          onClose={() => {
            setSidePanelOpen(false);
            setSelectedNode(null);
          }}
        />

        {modalInfo.open && (
          <AddMetadataModal
            nodeId={modalInfo.nodeId}
            nodeName={modalInfo.nodeName}
            currentFields={extraFieldsMap[modalInfo.nodeId] || []}
            onConfirm={handleApplyFields}
            onClose={closeModal}
          />
        )}
      </div>
    </div>
  );
}

export default App;
