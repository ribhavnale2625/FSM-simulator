
import React, { useMemo, useEffect } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MarkerType,
  useNodesState,
  useEdgesState,
  Panel,
  Handle,
  Position
} from 'reactflow';
import 'reactflow/dist/style.css';

const StateNode = ({ data }) => {
  return (
    <div className={`w-[65px] h-[65px] rounded-full border-2 transition-all duration-500 flex items-center justify-center text-white font-bold relative group ${data.isActive ? 'bg-purple-600 border-purple-400 shadow-[0_0_25px_rgba(139,92,246,0.8)] scale-110' : 'bg-obsidian-800 border-obsidian-700 hover:border-purple-500/50'}`}>
      {/* Top handles */}
      <Handle type="source" position={Position.Top} id="top-s" style={{ background: 'transparent', border: 'none', top: -2 }} />
      <Handle type="target" position={Position.Top} id="top-t" style={{ background: 'transparent', border: 'none', top: -2 }} />
      
      {/* Right handles */}
      <Handle type="source" position={Position.Right} id="right-s" style={{ background: 'transparent', border: 'none', right: -2 }} />
      <Handle type="target" position={Position.Right} id="right-t" style={{ background: 'transparent', border: 'none', right: -2 }} />
      
      {/* Bottom handles */}
      <Handle type="source" position={Position.Bottom} id="bottom-s" style={{ background: 'transparent', border: 'none', bottom: -2 }} />
      <Handle type="target" position={Position.Bottom} id="bottom-t" style={{ background: 'transparent', border: 'none', bottom: -2 }} />
      
      {/* Left handles */}
      <Handle type="source" position={Position.Left} id="left-s" style={{ background: 'transparent', border: 'none', left: -2 }} />
      <Handle type="target" position={Position.Left} id="left-t" style={{ background: 'transparent', border: 'none', left: -2 }} />
      
      <span className="z-10">{data.label}</span>
      {data.isActive && (
        <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping" />
      )}
    </div>
  );
};

const nodeTypes = {
  state: StateNode,
};

const FSMCanvas = ({ config, currentStep }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!config) return;

    // Generate nodes in a circle
    const newNodes = config.states.map((state, index) => {
      const angle = (index / config.states.length) * 2 * Math.PI - Math.PI / 2;
      const radius = config.states.length > 1 ? 200 : 0;
      
      const output = config.type === 'moore' ? config.outputs[state] : undefined;
      const nodeLabel = config.type === 'moore' && output !== undefined ? `${state}/${output}` : state;

      return {
        id: state,
        type: 'state',
        data: { 
          label: nodeLabel, 
          isActive: state === (currentStep?.nextState || config.initialState) 
        },
        position: { 
          x: 400 + radius * Math.cos(angle), 
          y: 300 + radius * Math.sin(angle) 
        },
        dragHandle: '.group', // Allow dragging via the circle
      };
    });

    // Generate edges with unique handles to avoid overlap
    const edgeCounts = {};
    const transitionKeys = Object.keys(config.transitions);
    
    const newEdges = transitionKeys.map((key) => {
      const [source, symbol] = key.split(',');
      const target = config.transitions[key];
      const output = config.type === 'mealy' ? (config.outputs[key] || '') : '';
      const label = output ? `${symbol}/${output}` : symbol;
      
      const isSelfLoop = source === target;
      
      // Use a group key that is the same for A->B and B->A to ensure they don't overlap
      const groupKey = isSelfLoop ? source : [source, target].sort().join('--');
      const index = edgeCounts[groupKey] || 0;
      edgeCounts[groupKey] = index + 1;

      const isActive = currentStep && 
                       currentStep.currentState === source && 
                       currentStep.input === symbol && 
                       currentStep.nextState === target;

      // Determine handles and type based on index to avoid overlap
      let sourceHandle = null;
      let targetHandle = null;
      let edgeType = 'default';

      if (isSelfLoop) {
        sourceHandle = index % 2 === 0 ? 'right-s' : 'left-s';
        targetHandle = index % 2 === 0 ? 'top-t' : 'bottom-t';
        edgeType = 'bezier';
      } else {
        // Assign a unique handle combination for each edge in the group
        if (index === 0) {
          sourceHandle = 'top-s'; targetHandle = 'top-t'; edgeType = 'bezier';
        } else if (index === 1) {
          sourceHandle = 'bottom-s'; targetHandle = 'bottom-t'; edgeType = 'bezier';
        } else if (index === 2) {
          sourceHandle = 'left-s'; targetHandle = 'left-t'; edgeType = 'bezier';
        } else if (index === 3) {
          sourceHandle = 'right-s'; targetHandle = 'right-t'; edgeType = 'bezier';
        } else {
          edgeType = 'bezier';
        }
      }

      return {
        id: `e-${source}-${target}-${symbol}`,
        source,
        target,
        label: label,
        animated: isActive,
        labelStyle: { fill: 'white', fontWeight: 700, fontSize: 10 },
        labelBgStyle: { fill: '#121214', fillOpacity: 0.9, rx: 4 },
        labelBgPadding: [4, 2],
        style: { 
          stroke: isActive ? '#a78bfa' : '#3f3f46', 
          strokeWidth: isActive ? 3 : 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isActive ? '#a78bfa' : '#3f3f46',
          width: 20,
          height: 20,
        },
        sourceHandle,
        targetHandle,
        type: edgeType,
        interactionWidth: 20,
      };
    });

    setNodes(newNodes);
    setEdges(newEdges);
  }, [config, currentStep, setNodes, setEdges]);

  return (
    <div className="w-full h-full glass-card rounded-xl overflow-hidden relative border border-glass-border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={4}
      >
        <Background color="#27272a" gap={20} variant="dots" />
        <Controls className="bg-obsidian-800 border-glass-border" />
        <Panel position="top-right" className="bg-obsidian-900/80 p-2 px-3 rounded-lg border border-glass-border text-[10px] font-bold text-purple-400 uppercase tracking-widest">
          {config?.type === 'mealy' ? 'Mealy Engine' : 'Moore Engine'}
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default FSMCanvas;
