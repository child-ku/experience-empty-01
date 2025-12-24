import { ASTAnalyzer } from './astAnalyzer'

export class DependencyVisualizer {
  constructor() {
    this.analyzer = new ASTAnalyzer()
  }

  visualize(code, language) {
    const analysis = this.analyzer.analyze(code, language)
    if (!analysis.success) {
      return analysis
    }

    const data = this.generateGraphData(analysis, language)
    return {
      success: true,
      language: language,
      graphData: data,
      options: this.generateGraphOptions()
    }
  }

  generateGraphData(analysis, language) {
    const nodes = new Map()
    const edges = []

    if (analysis.structure.functions) {
      analysis.structure.functions.forEach(func => {
        nodes.set(func.name, {
          id: func.name,
          label: func.name,
          type: 'function',
          shape: 'box',
          color: '#667eea'
        })
      })
    }

    if (analysis.structure.classes) {
      analysis.structure.classes.forEach(cls => {
        nodes.set(cls.name, {
          id: cls.name,
          label: cls.name,
          type: 'class',
          shape: 'ellipse',
          color: '#f56565'
        })
      })
    }

    if (analysis.callGraph) {
      analysis.callGraph.nodes.forEach(node => {
        if (!nodes.has(node.id)) {
          nodes.set(node.id, {
            id: node.id,
            label: node.id,
            type: node.type || 'unknown',
            shape: 'box',
            color: '#48bb78'
          })
        }
      })

      analysis.callGraph.edges.forEach(edge => {
        edges.push({
          from: edge.from,
          to: edge.to,
          arrows: 'to',
          color: '#a0aec0'
        })
      })
    }

    if (analysis.dependencies) {
      analysis.dependencies.external.forEach(dep => {
        if (!nodes.has(dep)) {
          nodes.set(dep, {
            id: dep,
            label: dep,
            type: 'external',
            shape: 'diamond',
            color: '#ed8936'
          })
        }
      })

      analysis.dependencies.internal.forEach(dep => {
        if (!nodes.has(dep)) {
          nodes.set(dep, {
            id: dep,
            label: dep,
            type: 'internal',
            shape: 'diamond',
            color: '#48bb78'
          })
        }
      })
    }

    return {
      nodes: Array.from(nodes.values()),
      edges: edges
    }
  }

  generateGraphOptions() {
    return {
      nodes: {
        shape: 'box',
        size: 20,
        borderWidth: 2,
        font: {
          size: 14,
          face: 'Helvetica Neue, Arial',
          color: '#2d3748'
        },
        shadow: {
          enabled: true,
          color: 'rgba(0, 0, 0, 0.2)',
          size: 3,
          x: 2,
          y: 2
        }
      },
      edges: {
        width: 2,
        smooth: {
          enabled: true,
          type: 'cubicBezier'
        },
        shadow: {
          enabled: true,
          color: 'rgba(0, 0, 0, 0.1)',
          size: 2,
          x: 1,
          y: 1
        }
      },
      physics: {
        enabled: true,
        barnesHut: {
          gravitationalConstant: -80000,
          centralGravity: 0.3,
          springLength: 250,
          springConstant: 0.04,
          damping: 0.09,
          avoidOverlap: 0.5
        },
        minVelocity: 0.75,
        timestep: 0.5
      },
      interaction: {
        dragNodes: true,
        dragView: true,
        zoomView: true,
        selectable: true,
        selectConnectedEdges: true
      },
      layout: {
        randomSeed: 1,
        improvedLayout: true,
        hierarchical: {
          enabled: false,
          direction: 'UD',
          sortMethod: 'directed'
        }
      }
    }
  }

  getGraphHTML(graphData, options = {}) {
    const containerId = 'dependency-graph-container'
    const html = `
      <div id="${containerId}" style="width: 100%; height: 600px; border: 1px solid #e2e8f0; border-radius: 8px;"></div>
      <script>
        document.addEventListener('DOMContentLoaded', function() {
          const container = document.getElementById('${containerId}');
          const data = ${JSON.stringify(graphData)};
          const options = ${JSON.stringify(options)};
          const network = new vis.Network(container, data, options);
        });
      </script>
    `
    return html
  }
}
