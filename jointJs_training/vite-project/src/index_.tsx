import { useEffect, useRef } from "react";
import { dia, shapes, elementTools } from "@joint/core";
import busIcon from "./assets/bus.png";
import generateurIcon from "./assets/generateur.png";

export default function Index() {
  const paperRef = useRef<HTMLDivElement>(null);
  const currentElement = useRef<dia.Element | null>(null);
  let enCoursDeCreation = useRef(false);
  const currentLink = useRef<shapes.standard.Link | null>(null);

  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;

    const init = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width === 0 || height === 0) return;

      const graph = new dia.Graph({}, { cellNamespace: shapes });
      const paper = new dia.Paper({
        el,
        model: graph,
        width,
        height,
        background: { color: "#F5F5F5" },
        cellViewNamespace: shapes,
        interactive: true,
        gridSize: 10,
        drawGrid: false,
      });

      // 🖱️ Clic simple : ajouter un vertex si en cours de création
      paper.on("blank:pointerclick", (evt, x, y) => {
        console.log("creation vertice");
        console.log(enCoursDeCreation.current);
        if (!enCoursDeCreation.current || !currentLink.current) return;
        const vertices = currentLink.current.vertices();
        currentLink.current.vertices([...vertices, { x, y }]);
        
      });

      // 🖱️ Double clic : terminer le lien
      paper.on("blank:pointerdblclick", (evt, x, y) => {
               
      console.log("dbl clic");
        console.log(enCoursDeCreation.current);
        if (!enCoursDeCreation.current || !currentLink.current) return;
        currentLink.current.target({ x, y });
        
              const lienView = paper.findViewByModel(currentLink.current);
      if (lienView) {
        lienView.el.style.pointerEvents = "auto";
      }
      currentLink.current.target({ x, y });
      enCoursDeCreation.current = false;
      currentLink.current = null;
              
        

        console.log("double clic");

      });

      // 🖱️ Preview : la target suit la souris
      paper.el.addEventListener("mousemove", (e: MouseEvent) => {
        if (!enCoursDeCreation.current || !currentLink.current) return;
        const rect = el.getBoundingClientRect();
        currentLink.current.target({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      });
// 🖱️ Clic droit sur le paper
paper.el.addEventListener("contextmenu", (e: MouseEvent) => {
  e.preventDefault(); // empêche le menu contextuel du navigateur
  if (!enCoursDeCreation.current || !currentLink.current || !currentElement.current)  return;
  currentElement.current.remove();
  currentLink.current.remove();
  currentLink.current = null;
  currentElement.current=null;
  console.log(currentElement.current);
  enCoursDeCreation.current = false;
});

// ⌨️ Touche Escape
      document.addEventListener("keydown", (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        if (!enCoursDeCreation.current || !currentLink.current || !currentElement.current) return;
        currentLink.current.remove();
        currentElement.current.remove();
        currentLink.current = null;
        currentElement.current=null;
        console.log(currentElement.current);
        enCoursDeCreation.current = false;
      });

      paper.on("element:pointerclick", (elementView) => {
        // Terminer le lien sur un élément
        if (elementView.model.get("componentType") !== "bus") return;
        if (enCoursDeCreation.current && currentLink.current) {
          currentLink.current.target(elementView.model);
          const lienView = paper.findViewByModel(currentLink.current);
          if (lienView) {
            lienView.el.style.pointerEvents = "auto";
          }
          currentLink.current.target(elementView.model);
          enCoursDeCreation.current = false;
          currentLink.current = null;
          console.log("clic sur element");
          return;
        }

        paper.removeTools();
        if (elementView.model.get("componentType") !== "bus") return;

        const ResizeRight = elementTools.Control.extend({
          getPosition(view: dia.ElementView) {
            const { width } = view.model.size();
            return { x: width, y: 7 };
          },
          setPosition(view: dia.ElementView, coords: dia.Point) {
            view.model.resize(Math.max(30, coords.x), 10);
          },
          icon: null,
        });

        const ResizeLeft = elementTools.Control.extend({
          getPosition() {
            return { x: 0, y: 7 };
          },
          setPosition(view: dia.ElementView, coords: dia.Point) {
            const { width } = view.model.size();
            const newWidth = Math.max(30, width - coords.x);
            view.model.resize(newWidth, 10);
            view.model.translate(coords.x, 0);
          },
          icon: null,
        });

        elementView.addTools(new dia.ToolsView({
          tools: [new ResizeRight(), new ResizeLeft()],
        }));
      });

      paper.on("blank:pointerdown", () => {
        if (!enCoursDeCreation.current) paper.removeTools();
      });

      const onDrop = (e: DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer?.getData("type");
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (type === "bus") {
          const bus = new shapes.standard.Rectangle();
          bus.position(x, y);
          bus.set("componentType", "bus");
          currentElement.current = bus;
          bus.resize(120, 10);
          bus.attr({
            body: { fill: "black", stroke: "black", rx: 2, ry: 2 },
            label: { text: "" },
          });
          bus.addTo(graph);
          console.log("dropped bus");


          
        }

        if (type === "generateur") {
          const generateur = new shapes.standard.Image();
          generateur.position(x, y);
          generateur.resize(60, 60);
          generateur.set("componentType", "generateur");
          currentElement.current = generateur;
          generateur.attr({
            image: { xlinkHref: generateurIcon },
            label: { text: "Generateur", fill: "#333" },
          });
          generateur.addTo(graph);

          console.log("dropped generateur");



          // ✅ Démarrer la création du lien
          const lien = new shapes.standard.Link();
          lien.source(generateur);
          lien.target({ x: x + 1, y: y + 1 });
          lien.addTo(graph);
          currentLink.current = lien;
          enCoursDeCreation.current = true;
         const lienView = paper.findViewByModel(lien);
          if (lienView) {
            lienView.el.style.pointerEvents = "none";
          }
          console.log(enCoursDeCreation.current);
        }
      };

      const onDragOver = (e: DragEvent) => e.preventDefault();
      paper.el.addEventListener("drop", onDrop);
      paper.el.addEventListener("dragover", onDragOver);
    };

    const raf = requestAnimationFrame(init);
    return () => cancelAnimationFrame(raf);
  }, []);

  const startDragBus = (e: React.DragEvent) => e.dataTransfer.setData("type", "bus");
  const startDraggenerateur = (e: React.DragEvent) => e.dataTransfer.setData("type", "generateur");

  return (
    <div style={{ display: "flex", flexDirection: "row" }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ padding: 10 }}>
          <img src={busIcon} alt="Bus" width={30} draggable onDragStart={startDragBus}
            style={{ cursor: "grab", background: "#ddd", padding: 10, marginBottom: 10 }} />
        </div>
        <div style={{ padding: 10 }}>
          <img src={generateurIcon} alt="Generateur" width={30} draggable onDragStart={startDraggenerateur}
            style={{ cursor: "grab", background: "#ddd", padding: 10, marginBottom: 10 }} />
        </div>
      </div>
      <div ref={paperRef} style={{ width: "1200px", height: "800px", border: "1px solid #ccc" }} />
    </div>
  );
}