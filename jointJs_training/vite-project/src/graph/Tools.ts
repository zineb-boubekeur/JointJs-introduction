import { dia, elementTools, shapes } from "@joint/core";

const handleStyle = `
  width: 10px;
  height: 10px;
  background: white;
  border: 2px solid #0f6e56;
  border-radius: 2px;
  cursor: ew-resize;
`;

export function createBusTools() {
  const ResizeRight = elementTools.Control.extend({
    getPosition(view: dia.ElementView) {
      const { width } = view.model.size();
      return { x: width, y: 3 };
    },
    setPosition(view: dia.ElementView, coords: dia.Point) {
      view.model.resize(Math.max(30, coords.x), 6);
    },
    icon: null,
    markup: [{
      tagName: "rect",
      selector: "handle",
      attributes: {
        width: 10,
        height: 10,
        x: -5,
        y: -5,
        fill: "white",
        stroke: "#0f6e56",
        "stroke-width": 2,
        rx: 1,
        cursor: "ew-resize",
      },
    }],
  });

  const ResizeLeft = elementTools.Control.extend({
    getPosition() {
      return { x: 0, y: 3 };
    },
    setPosition(view: dia.ElementView, coords: dia.Point) {
      const { width } = view.model.size();
      const newWidth = Math.max(30, width - coords.x);
      view.model.resize(newWidth, 6);
      view.model.translate(coords.x, 0);
    },
    icon: null,
    markup: [{
      tagName: "rect",
      selector: "handle",
      attributes: {
        width: 10,
        height: 10,
        x: -5,
        y: -5,
        fill: "white",
        stroke: "#0f6e56",
        "stroke-width": 2,
        rx: 1,
        cursor: "ew-resize",
      },
    }],
  });

  return new dia.ToolsView({
    tools: [new ResizeRight(), new ResizeLeft()],
  });
}