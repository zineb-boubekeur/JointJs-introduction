import { dia, shapes } from "@joint/core";
import { createBusTools } from "./Tools";
import { linkTools  } from "@joint/core";
import { current } from "@reduxjs/toolkit";
import { tr } from "zod/locales";


interface HandlerContext {
  paper: dia.Paper;
  el: HTMLDivElement;
  enCoursDeCreation: React.MutableRefObject<boolean>;
  currentLink: React.MutableRefObject<shapes.standard.Link | null>;
  currentElement: React.MutableRefObject<dia.Element | null>;
  graph: dia.Graph;
  linkClicked: React.MutableRefObject<boolean>;
  setShowForm: (v: boolean) => void;
  setSelectedElement: (el: dia.Element) => void;
  
  pendingLinkTarget: React.MutableRefObject<{ x: number; y: number } | dia.Element | null>;
  setTensionLocked: React.MutableRefObject<(v: boolean) => void>;
  
  //tesnionPriseDuBus : React.MutableRefObject<boolean>;

}
const createLinkTools = () => new dia.ToolsView({
  tools: [
    new linkTools.Vertices(),
    new linkTools.Segments(),
    new linkTools.SourceArrowhead(),
    new linkTools.TargetArrowhead(),
    new linkTools.SourceAnchor(),
    new linkTools.TargetAnchor(),
    new linkTools.Boundary(),
   // new linkTools.Remove(),
  ],
});
export function setupHandlers(ctx: HandlerContext) {

  

 console.log("pendingLinkTarget dans setupHandlers:", ctx.pendingLinkTarget);
  const { linkClicked, graph, paper, el, enCoursDeCreation,
        currentLink, currentElement, setShowForm, setSelectedElement ,pendingLinkTarget ,setTensionLocked} = ctx;

  console.log("après destructuring:", pendingLinkTarget);

  
  

// ...puis ajoute l'événement :
paper.on("element:pointerdblclick", (elementView) => { //on peut travailler sur ça 
 // if (!enCoursDeCreation.current || !currentLink.current) return;
  console.log("double click bis");
  setSelectedElement(elementView.model);
  console.log(setSelectedElement);
  setShowForm(true);
  console.log(setShowForm);
});

 const cancelCreation = () => {
  console.log("on est en cancel")
  console.log(enCoursDeCreation.current);
    if (!enCoursDeCreation.current) return;
    console.log(currentElement.current);
    console.log(currentLink.current);
    currentLink.current?.remove();
    console.log(enCoursDeCreation.current);
    currentElement.current?.remove();
   // console.log(currentElement.current);
    currentLink.current = null;
    currentElement.current = null;
    setTensionLocked.current(false);
    enCoursDeCreation.current = false;
  };

  graph.on("change:busData", (element) => {
  const data = element.get("busData");
  console.log(data);
  console.log("changement bus data");
  if (!data) return;

  const description =`${data.nom}\n${data.tension} kV`;
 element.attr({
  label: {
    text: description,
    fill: "#333",
    fontSize: 11,
    refY: "100%",
    refY2: 8,
    textVerticalAnchor: "top",
  },
});
});


  graph.on("change:generateurData", (element) => {
  const data = element.get("generateurData");
  console.log(data);
  console.log("changement generateur data");
  if (!data) return;

  const description =`${data.nom}\n${data.niveauTension} kV`;
 element.attr({
  label: {
    text: description,
    fill: "#333",
    fontSize: 11,
    refY: "100%",
    refY2: 8,
    textVerticalAnchor: "top",
  },
});
});

graph.on("change:embeds", (parent, embeds) => {
  console.log("Parent:", parent.id, "Embeds:", embeds);
});
  const finishLink = (target: { x: number; y: number } | dia.Element) => {

    console.log("on est dans le finis link");
    if (!currentLink.current) return;
    const lienView = paper.findViewByModel(currentLink.current);
    if (lienView) lienView.el.style.pointerEvents = "auto";
    
    currentLink.current.target(target as any);
    if (currentElement.current) { //notament pour le link qui n'a pas de parent
    currentElement.current.embed(currentLink.current);}
    console.log("avec element ", currentElement.current);
    currentLink.current = null;
    enCoursDeCreation.current = false;
    
     lienView.addTools(createLinkTools());
  };

  // Clic simple : ajouter un vertex
  paper.on("blank:pointerclick", (evt, x, y) => {
    if (!enCoursDeCreation.current || !currentLink.current) return;
    const vertices = currentLink.current.vertices();
    currentLink.current.vertices([...vertices, { x, y }]);
  });

  // Double clic : terminer le lien
paper.on("blank:pointerdblclick", (evt, x, y) => {
  if (!enCoursDeCreation.current || !currentLink.current) return;
  
  const element = currentElement.current;
  const link=currentLink.current;
  
  // Stocker la position cible dans une ref pour finishLink plus tard
  pendingLinkTarget.current = { x, y };
  
 if (element || (link && element) )
 {
    setSelectedElement(element);
    setShowForm(true);
 }
 else if (link && !element)
 {
  setShowForm(true);
 }



});

  // Preview souris
  el.addEventListener("mousemove", (e: MouseEvent) => {
    if (!enCoursDeCreation.current || !currentLink.current) return;
    const rect = el.getBoundingClientRect();
    currentLink.current.target({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  });

  // Clic droit : annuler
  el.addEventListener("contextmenu", (e: MouseEvent) => {
    e.preventDefault();
    cancelCreation();
  });

  // Escape : annuler
  document.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") cancelCreation();
  });

  paper.on("link:pointerup", () => {
  linkClicked.current = true;
});

  // Clic sur un élément
  paper.on("element:pointerclick", (elementView) => {
    console.log("laaa");
    
    if ((enCoursDeCreation.current && currentLink.current) || linkClicked.current){
        if (elementView.model.get("componentType") !== "bus") return;

      //tesnionPriseDuBus.current=true;
      setTensionLocked.current(true);
      const data = elementView.model.get("busData");
      if (currentElement.current)
      {

        console.log(currentElement.current.get("componentType"));
        // faut faire du cas par cas parce que l'ttribut ne s'appel pas toujours tension
        if (currentElement.current.get("componentType") === "generateur")
        {
          const existingData = currentElement.current.get("generateurData") ?? {};
  currentElement.current.set("generateurData", {
    ...existingData,
    niveauTension: data.tension,
    niveauTensionUnit: "kV",
  });
          console.log("generateur");
      currentElement.current.set("niveauTension", data.tension);
      console.log("on check le niveau tension");
      console.log(currentElement.current.get("niveauTension"));
        }
      }
      if (currentLink.current)
      {
        currentLink.current.set("niveauDeTension" ,data.tension);
      }

      

pendingLinkTarget.current = elementView.model;
if (currentElement.current) {
  setSelectedElement(currentElement.current);
}
setShowForm(true);
linkClicked.current = false;
     


  

      return;
    }

    paper.removeTools();
   if  (elementView.model.get("componentType") !== "bus") return;
    elementView.addTools(createBusTools());
  });


  // Clic sur le fond : enlever les outils
  paper.on("blank:pointerdown", () => {
    if (!enCoursDeCreation.current) paper.removeTools();
  });

  paper.on("link:pointerclick", (linkView) => {
  paper.removeTools();
  linkView.addTools(createLinkTools()); // ✅ aussi au clic
});


paper.on("link:pointerup", () => {
      linkClicked.current=true;
});


// el.addEventListener("mousemove", (e: MouseEvent) => {
//   const localPoint = paper.clientToLocalPoint({ x: e.clientX, y: e.clientY });
//   const views = paper.findViewsFromPoint(localPoint);
//   console.log("views sous curseur:", views.map(v => ({
//     id: v.model.id,
//     type: v.model.get("componentType"),
//   })));
// });


// el.addEventListener("mousemove", (e: MouseEvent) => {
//   const allDomEls = document.elementsFromPoint(e.clientX, e.clientY);
//   console.log("tous les elements:", allDomEls.map(el => ({
//     tag: el.tagName,
//     modelId: el.getAttribute("model-id") ?? el.closest("[model-id]")?.getAttribute("model-id"),
//     id: el.id,
//   })));
//   const model = graph.getCell("0a2587c8-9a28-4492-9788-57ffcc64f395");
// console.log("componentType:", model?.get("componentType"));
// console.log("type:", model?.get("type"));
// console.log("all attrs:", model?.attributes);
// }
// );

 return {cancelCreation , finishLink};
}