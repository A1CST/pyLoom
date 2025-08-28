// Workflow Rules Engine
// This file contains all rules that govern how nodes can be connected and executed

export class WorkflowRules {
  constructor() {
    this.rules = [
      {
        id: 'single_main_node',
        name: 'Single Main Node',
        description: 'Only one Main node is allowed per workflow',
        severity: 'error',
        check: this.checkSingleMainNode.bind(this)
      },
      {
        id: 'required_main_node',
        name: 'Main Node Required',
        description: 'At least one Main node is required to execute',
        severity: 'error',
        check: this.checkRequiredMainNode.bind(this)
      },
      {
        id: 'required_end_node',
        name: 'End Node Required',
        description: 'At least one End node is required to execute',
        severity: 'error',
        check: this.checkRequiredEndNode.bind(this)
      },
      {
        id: 'main_connected_to_end',
        name: 'Main Must Connect to End',
        description: 'Main node must be connected to at least one End node through signal path',
        severity: 'error',
        check: this.checkMainConnectedToEnd.bind(this)
      },
      {
        id: 'no_circular_references',
        name: 'No Circular References',
        description: 'Nodes cannot create circular dependency loops',
        severity: 'warning',
        check: this.checkNoCircularReferences.bind(this)
      },
      {
        id: 'end_node_has_signal_input',
        name: 'End Node Signal Input',
        description: 'End nodes should have their signal input connected',
        severity: 'warning',
        check: this.checkEndNodeSignalInput.bind(this)
      },
      {
        id: 'no_orphaned_nodes',
        name: 'No Orphaned Nodes',
        description: 'All nodes should be connected to the main execution flow',
        severity: 'info',
        check: this.checkNoOrphanedNodes.bind(this)
      }
    ];
  }

  // Validate all rules against a graph
  validateGraph(graph) {
    if (!graph || !graph._nodes) {
      return {
        valid: false,
        errors: [{ rule: 'graph_invalid', message: 'No valid graph provided' }],
        warnings: [],
        info: []
      };
    }

    const results = {
      valid: true,
      errors: [],
      warnings: [],
      info: []
    };

    // Run all rule checks
    this.rules.forEach(rule => {
      try {
        const violations = rule.check(graph);
        violations.forEach(violation => {
          const ruleViolation = {
            rule: rule.id,
            name: rule.name,
            message: violation,
            description: rule.description
          };

          switch (rule.severity) {
            case 'error':
              results.errors.push(ruleViolation);
              results.valid = false;
              break;
            case 'warning':
              results.warnings.push(ruleViolation);
              break;
            case 'info':
              results.info.push(ruleViolation);
              break;
          }
        });
      } catch (error) {
        console.error(`Error checking rule ${rule.id}:`, error);
        results.errors.push({
          rule: rule.id,
          name: rule.name,
          message: `Rule check failed: ${error.message}`,
          description: rule.description
        });
        results.valid = false;
      }
    });

    return results;
  }

  // Rule: Only one Main node allowed
  checkSingleMainNode(graph) {
    const violations = [];
    const mainNodes = this.getNodesByTitle(graph, 'Main');
    
    if (mainNodes.length > 1) {
      violations.push(`Found ${mainNodes.length} Main nodes, but only 1 is allowed`);
    }
    
    return violations;
  }

  // Rule: At least one Main node required
  checkRequiredMainNode(graph) {
    const violations = [];
    const mainNodes = this.getNodesByTitle(graph, 'Main');
    
    if (mainNodes.length === 0) {
      violations.push('No Main node found - at least one Main node is required');
    }
    
    return violations;
  }

  // Rule: At least one End node required
  checkRequiredEndNode(graph) {
    const violations = [];
    const endNodes = this.getNodesByTitle(graph, 'End');
    
    if (endNodes.length === 0) {
      violations.push('No End node found - at least one End node is required');
    }
    
    return violations;
  }

  // Rule: Main node must connect to End node
  checkMainConnectedToEnd(graph) {
    const violations = [];
    const mainNodes = this.getNodesByTitle(graph, 'Main');
    const endNodes = this.getNodesByTitle(graph, 'End');
    
    if (mainNodes.length === 0 || endNodes.length === 0) {
      return violations; // Other rules will catch missing nodes
    }

    const mainNode = mainNodes[0];
    const connectedToEnd = this.isNodeConnectedToAnyNode(graph, mainNode, endNodes);
    
    if (!connectedToEnd) {
      violations.push('Main node is not connected to any End node through signal path');
    }
    
    return violations;
  }

  // Rule: No circular references
  checkNoCircularReferences(graph) {
    const violations = [];
    const visited = new Set();
    const recursionStack = new Set();
    
    // Check each node for circular dependencies
    graph._nodes.forEach(node => {
      if (node && !visited.has(node.id)) {
        if (this.hasCycle(graph, node, visited, recursionStack)) {
          violations.push(`Circular reference detected involving node: ${node.title}`);
        }
      }
    });
    
    return violations;
  }

  // Rule: End nodes should have signal input connected
  checkEndNodeSignalInput(graph) {
    const violations = [];
    const endNodes = this.getNodesByTitle(graph, 'End');
    
    endNodes.forEach(endNode => {
      if (endNode.inputs && endNode.inputs[0]) { // Signal input is first input
        const signalInput = endNode.inputs[0];
        if (!signalInput.link) {
          violations.push(`End node "${endNode.title}" has no signal input connected`);
        }
      }
    });
    
    return violations;
  }

  // Rule: No orphaned nodes
  checkNoOrphanedNodes(graph) {
    const violations = [];
    const mainNodes = this.getNodesByTitle(graph, 'Main');
    
    if (mainNodes.length === 0) {
      return violations; // Other rules will catch this
    }

    const mainNode = mainNodes[0];
    const connectedNodes = new Set();
    this.traceAllConnections(graph, mainNode, connectedNodes);

    graph._nodes.forEach(node => {
      if (node && !connectedNodes.has(node.id)) {
        violations.push(`Node "${node.title}" is not connected to the main execution flow`);
      }
    });
    
    return violations;
  }

  // Helper: Get nodes by title
  getNodesByTitle(graph, title) {
    return graph._nodes.filter(node => node && node.title === title);
  }

  // Helper: Check if node A connects to any node in array B
  isNodeConnectedToAnyNode(graph, sourceNode, targetNodes) {
    const visited = new Set();
    const targetIds = new Set(targetNodes.map(node => node.id));
    
    const traverse = (node) => {
      if (!node || visited.has(node.id)) return false;
      visited.add(node.id);
      
      if (targetIds.has(node.id)) return true;
      
      // Check all outputs
      if (node.outputs) {
        for (const output of node.outputs) {
          if (output.links) {
            for (const linkId of output.links) {
              const link = graph.links[linkId];
              if (link) {
                const connectedNode = graph.getNodeById(link.target_id);
                if (connectedNode && traverse(connectedNode)) {
                  return true;
                }
              }
            }
          }
        }
      }
      
      return false;
    };
    
    return traverse(sourceNode);
  }

  // Helper: Check for cycles using DFS
  hasCycle(graph, node, visited, recursionStack) {
    visited.add(node.id);
    recursionStack.add(node.id);
    
    // Check all connected nodes through outputs
    if (node.outputs) {
      for (const output of node.outputs) {
        if (output.links) {
          for (const linkId of output.links) {
            const link = graph.links[linkId];
            if (link) {
              const connectedNode = graph.getNodeById(link.target_id);
              if (connectedNode) {
                if (!visited.has(connectedNode.id)) {
                  if (this.hasCycle(graph, connectedNode, visited, recursionStack)) {
                    return true;
                  }
                } else if (recursionStack.has(connectedNode.id)) {
                  return true; // Cycle found
                }
              }
            }
          }
        }
      }
    }
    
    recursionStack.delete(node.id);
    return false;
  }

  // Helper: Trace all connections from a node
  traceAllConnections(graph, node, connectedNodes) {
    if (!node || connectedNodes.has(node.id)) return;
    connectedNodes.add(node.id);
    
    // Trace forward through outputs
    if (node.outputs) {
      node.outputs.forEach(output => {
        if (output.links) {
          output.links.forEach(linkId => {
            const link = graph.links[linkId];
            if (link) {
              const targetNode = graph.getNodeById(link.target_id);
              if (targetNode) {
                this.traceAllConnections(graph, targetNode, connectedNodes);
              }
            }
          });
        }
      });
    }
    
    // Trace backward through inputs
    if (node.inputs) {
      node.inputs.forEach(input => {
        if (input.link) {
          const link = graph.links[input.link];
          if (link) {
            const sourceNode = graph.getNodeById(link.origin_id);
            if (sourceNode) {
              this.traceAllConnections(graph, sourceNode, connectedNodes);
            }
          }
        }
      });
    }
  }

  // Get rule by ID
  getRule(ruleId) {
    return this.rules.find(rule => rule.id === ruleId);
  }

  // Get all rules
  getAllRules() {
    return [...this.rules];
  }

  // Add custom rule
  addRule(rule) {
    if (!rule.id || !rule.name || !rule.check || typeof rule.check !== 'function') {
      throw new Error('Invalid rule: must have id, name, and check function');
    }
    
    rule.severity = rule.severity || 'info';
    rule.description = rule.description || rule.name;
    
    this.rules.push(rule);
  }
}

// Export singleton instance
export const workflowRules = new WorkflowRules();