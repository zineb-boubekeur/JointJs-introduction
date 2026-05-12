import { dia, shapes } from "@joint/core";
import generateurIcon from "../assets/generateur.png";
import chargeIcon from "../assets/charge.png";

// src/assets/icons.ts
const COLOR = "%230f6e56"; // #0f6e56 encodé pour URL

export const generateurSvg = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><circle cx='30' cy='30' r='24' fill='none' stroke='${COLOR}' stroke-width='2'/><path d='M18 30 Q24 18 30 30 Q36 42 42 30' fill='none' stroke='${COLOR}' stroke-width='2'/></svg>`;

export const chargeSvg = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><polygon points='30,8 56,52 4,52' fill='none' stroke='${COLOR}' stroke-width='2'/></svg>`;

export const slackSvg = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><rect x='6' y='8' width='48' height='44' fill='none' stroke='${COLOR}' stroke-width='2'/><line x1='6' y1='22' x2='54' y2='22' stroke='${COLOR}' stroke-width='1.5'/><line x1='6' y1='36' x2='54' y2='36' stroke='${COLOR}' stroke-width='1.5'/><line x1='22' y1='8' x2='22' y2='52' stroke='${COLOR}' stroke-width='1.5'/><line x1='38' y1='8' x2='38' y2='52' stroke='${COLOR}' stroke-width='1.5'/></svg>`;

export const transfoSvg = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><ellipse cx='30' cy='22' rx='18' ry='11' fill='none' stroke='${COLOR}' stroke-width='2'/><ellipse cx='30' cy='38' rx='18' ry='11' fill='none' stroke='${COLOR}' stroke-width='2'/></svg>`;

const counters = {
  bus: 0,
  generateur: 0,
  charge: 0,
  line: 0,
};

interface DropContext {
  graph: dia.Graph;
  paper: dia.Paper;
  el: HTMLDivElement;
  enCoursDeCreation: React.MutableRefObject<boolean>;
  currentLink: React.MutableRefObject<shapes.standard.Link | null>;
  currentElement: React.MutableRefObject<dia.Element | null>;
    setShowForm: (v: boolean) => void;
  setSelectedElement: (el: dia.Element) => void;
}

export function handleDrop(e: DragEvent, ctx: DropContext) {
  e.preventDefault();
  const { graph, paper, el, enCoursDeCreation, currentLink, currentElement ,setShowForm ,setSelectedElement} = ctx;
  const type = e.dataTransfer?.getData("type");
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

 

if (type === "bus") {
  counters.bus++;
  const bus = new shapes.standard.Rectangle();
  bus.position(x - 60, y);
  bus.resize(120, 6);
  bus.set("componentType", "bus");
  const nom = `BUS${counters.bus}`;
  bus.set("nom", nom);
  bus.attr({
    body: {
      fill: "#0f6e56",
      stroke: "#0f6e56",
      rx: 0,
      ry: 0,
    },
    label: {
      text: nom,
      fill: "#333",
      fontSize: 11,
      refY: "100%",
      refY2: 8,
      textVerticalAnchor: "top",
    },
  });
  bus.addTo(graph);
  enCoursDeCreation.current = true;
  currentElement.current = bus;
  setSelectedElement(bus);
  setShowForm(true);
}

if (type === "generateur") {
  counters.generateur++;
  const nom = `GEN${counters.generateur}`;
  const generateur = new shapes.standard.Image();
  generateur.position(x, y);
  generateur.resize(60, 60);
  generateur.set("componentType", "generateur");
  generateur.set("nom", nom);
  generateur.attr({
    image: { xlinkHref: generateurSvg },
    label: {
      text: nom,
      fill: "#333",
      fontSize: 11,
      refY: "100%",
      refY2: 8,
      textVerticalAnchor: "top",
    },
  });
  generateur.addTo(graph);
  currentElement.current = generateur;

  const lien = new shapes.standard.Link();
  lien.source(generateur, {
  anchor: {
    name: "center",
  },
  connectionPoint: {
    name: "boundary",
  },
});
  lien.target({ x: x + 1, y: y + 1 });
  lien.addTo(graph);
  currentLink.current = lien;
  enCoursDeCreation.current = true;

  const lienView = paper.findViewByModel(lien);
  if (lienView) lienView.el.style.pointerEvents = "none";
}

if (type === "line") {
  counters.line++;
  const nom = `L${counters.line}`;
  const line = new shapes.standard.Link();
  line.addTo(graph);
  currentLink.current = line;
  line.source({ x, y });
  line.target({ x: x + 1, y: y + 1 });
  enCoursDeCreation.current = true;
  line.set("componentType", "line");
  line.set("nom", nom);
  line.labels([{
    attrs: {
      text: {
        text: nom,
        fill: "#333",
        fontSize: 11,
      }
    },
    position: 0.5,
  }]);
  const lienView = paper.findViewByModel(line);
  if (lienView) lienView.el.style.pointerEvents = "none";
}

    if (type === "charge") {

      counters.charge++;
      const nom = `LOAD${counters.charge}`;
      
    const charge = new shapes.standard.Image();
    charge.set("nom", nom);
    charge.position(x, y);
    charge.resize(60, 60);
    charge.set("componentType", "charge");
    charge.attr({
      image: { xlinkHref: chargeSvg},
      label: { text: nom, fill: "#333" },
    });
    charge.addTo(graph);
    currentElement.current = charge;

    const lien = new shapes.standard.Link();
    lien.source(charge, {
  anchor: {
    name: "center",
  },
  connectionPoint: {
    name: "boundary",
  },
});
    lien.target({ x: x + 1, y: y + 1 });
    lien.addTo(graph);
    currentLink.current = lien;
    enCoursDeCreation.current = true;

    

    const lienView = paper.findViewByModel(lien);
    if (lienView) lienView.el.style.pointerEvents = "none";
  }
}