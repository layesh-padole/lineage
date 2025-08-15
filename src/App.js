import React, { useState, useCallback, useMemo } from 'react';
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
import { sampleData } from './data';

const nodeTypes = {
  custom: CustomNode,
};

const defaultViewport = { x: 50, y: 50, zoom: 1 };

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [hiddenNodes, setHiddenNodes] = useState(new Set());
  const [highlightedColumn, setHighlightedColumn] = useState(null);
  const [highlightedNodes, setHighlightedNodes] = useState(new Set());
  const [connectedNodes, setConnectedNodes] = useState(new Set());
  
  const { zoomIn, zoomOut, fitView, setViewport } = useReactFlow();

  const toggleNodeExpansion = useCallback((nodeId) => {
    const nodeEdges = sampleData.edges.filter(edge => edge.source === nodeId);
    const childNodeIds = nodeEdges.map(edge => edge.target);
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const newExpanded = !node.data.expanded;
          
          if (newExpanded) {
            setHiddenNodes(prev => {
              const newHidden = new Set(prev);
              childNodeIds.forEach(id => newHidden.delete(id));
              return newHidden;
            });
          } else {
            setHiddenNodes(prev => {
              const newHidden = new Set(prev);
              childNodeIds.forEach(id => newHidden.add(id));
              return newHidden;
            });
          }
          
          return {
            ...node,
            data: {
              ...node.data,
              expanded: newExpanded,
            },
          };
        }
        return node;
      })
    );
  }, [setNodes]);

  const handleColumnClick = useCallback((field, nodeId) => {
    console.log('Column clicked:', field.name, 'in node:', nodeId);
    
    // Find all nodes that have the same column name (bidirectional)
    const nodesWithColumn = sampleData.nodes.filter(node => 
      node.tableMetadata.fields.some(f => f.name === field.name)
    );
    
    const nodeIds = new Set(nodesWithColumn.map(n => n.id));
    console.log('Nodes with column', field.name, ':', Array.from(nodeIds));
    
    setHighlightedColumn(field.name);
    setHighlightedNodes(nodeIds);
    
    // Update nodes to show highlighted columns
    setNodes(currentNodes =>
      currentNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          highlightedColumns: nodeIds.has(node.id) ? [field.name] : [],
          onColumnClick: handleColumnClick,
        }
      }))
    );
  }, [setNodes]);

  const onNodeClick = useCallback((event, node) => {
    console.log('Node clicked:', node);
    
    // Find connected nodes
    const connectedNodeIds = new Set();
    sampleData.edges.forEach(edge => {
      if (edge.source === node.id) {
        connectedNodeIds.add(edge.target);
      }
      if (edge.target === node.id) {
        connectedNodeIds.add(edge.source);
      }
    });
    connectedNodeIds.add(node.id); // Include the clicked node itself
    
    setConnectedNodes(connectedNodeIds);
    
    // Open side panel
    const nodeData = sampleData.nodes.find(n => n.id === node.id);
    setSelectedNode(nodeData);
    setSidePanelOpen(true);
  }, []);

  const initializeGraph = useCallback(() => {
    const processedNodes = sampleData.nodes.map((node, index) => ({
      id: node.id,
      type: 'custom',
      position: { 
        x: (index % 2) * 450 + 50, 
        y: Math.floor(index / 2) * 400 + 50 
      },
      data: {
        ...node,
        hasChildren: sampleData.edges.some(edge => edge.source === node.id),
        expanded: true,
        highlightedColumns: [],
        onToggleExpanded: () => toggleNodeExpansion(node.id),
        onColumnClick: handleColumnClick,
      },
    }));

    const processedEdges = sampleData.edges.map((edge, index) => ({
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
      labelStyle: { 
        fill: '#374151', 
        fontWeight: 500,
        fontSize: 12,
      },
      labelBgStyle: { 
        fill: 'white', 
        fillOpacity: 0.9,
        stroke: '#e5e7eb',
        strokeWidth: 1,
      },
    }));

    console.log('Setting nodes:', processedNodes);
    console.log('Setting edges:', processedEdges);
    
    setNodes(processedNodes);
    setEdges(processedEdges);
  }, [setNodes, setEdges, toggleNodeExpansion, handleColumnClick]);

  React.useEffect(() => {
    console.log('App mounted, initializing graph...');
    initializeGraph();
  }, [initializeGraph]);

  const filteredNodes = useMemo(() => {
    const filtered = nodes.filter(node => !hiddenNodes.has(node.id)).map(node => ({
      ...node,
      className: [
        searchTerm && node.data.label.toLowerCase().includes(searchTerm.toLowerCase()) ? 'ring-highlighted' : '',
        connectedNodes.has(node.id) ? 'connected-node' : ''
      ].filter(Boolean).join(' '),
    }));
    console.log('Filtered nodes:', filtered);
    return filtered;
  }, [nodes, hiddenNodes, searchTerm, connectedNodes]);

  const filteredEdges = useMemo(() => {
    const filtered = edges.filter(edge => 
      !hiddenNodes.has(edge.source) && !hiddenNodes.has(edge.target)
    ).map(edge => {
      // Highlight edges that connect selected nodes
      const isConnectedEdge = connectedNodes.has(edge.source) && connectedNodes.has(edge.target);
      
      return {
        ...edge,
        style: {
          ...edge.style,
          stroke: isConnectedEdge ? '#3b82f6' : '#94a3b8',
          strokeWidth: isConnectedEdge ? 3 : 2,
        },
        markerEnd: {
          ...edge.markerEnd,
          color: isConnectedEdge ? '#3b82f6' : '#94a3b8',
        }
      };
    });
    console.log('Filtered edges:', filtered);
    return filtered;
  }, [edges, hiddenNodes, connectedNodes]);


  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const clearColumnHighlight = useCallback(() => {
    setHighlightedColumn(null);
    setHighlightedNodes(new Set());
    setConnectedNodes(new Set());
    setNodes(currentNodes =>
      currentNodes.map(node => ({
        ...node,
        data: {
          ...node.data,
          highlightedColumns: [],
        }
      }))
    );
  }, [setNodes]);

  const handleReset = useCallback(() => {
    setViewport(defaultViewport, { duration: 500 });
    setSearchTerm('');
    setHiddenNodes(new Set());
    setSidePanelOpen(false);
    setSelectedNode(null);
    clearColumnHighlight();
    
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          expanded: true,
          highlightedColumns: [],
        },
      }))
    );
  }, [setViewport, setNodes, clearColumnHighlight]);

  console.log('Rendering with nodes:', filteredNodes.length, 'edges:', filteredEdges.length);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', backgroundColor: '#f9fafb' }}>
      <div className="header">
        <h1 className="title">Data Lineage Visualization</h1>
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClear={() => setSearchTerm('')}
        />
      </div>

      <ReactFlow
        nodes={filteredNodes}
        edges={filteredEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={clearColumnHighlight}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        defaultViewport={defaultViewport}
        fitView
        attributionPosition="bottom-right"
        style={{ width: '100%', height: '100%' }}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
      >
      </ReactFlow>

      <Controls
        onZoomIn={() => zoomIn()}
        onZoomOut={() => zoomOut()}
        onFitView={() => fitView()}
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
    </div>
  );
}

export default App;