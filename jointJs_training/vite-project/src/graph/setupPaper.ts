import { dia, shapes } from "@joint/core";

export function setupPaper(el: HTMLDivElement) {
  const graph = new dia.Graph({}, { cellNamespace: shapes });
  const paper = new dia.Paper({
    el,
    model: graph,
    width: el.clientWidth,
    height: el.clientHeight,
    background: { color: "white" },
    cellViewNamespace: shapes,
    interactive: true,
    gridSize: 20,
    drawGrid: {
      name: "dot",
      args: { color: "#bbb", thickness: 1.5 },
    },
  });
  return { graph, paper };
}