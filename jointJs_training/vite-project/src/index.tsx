import { useEffect, useRef, useState } from "react";
import { dia, shapes } from "@joint/core";
import { setupPaper } from "./graph/setupPaper";
import { setupHandlers } from "./graph/handlers";
import { handleDrop } from "./graph/drops";
import { Toolbar } from "./components/Toolbar";
import { BusForm, type BusFormData } from "./components/busForm";
import { GenerateurForm, type GenerateurFormData } from "./components/GenerateurForm";
//import {finishLink } from "./graph/handlers";

export default function Index() {
  const paperRef = useRef<HTMLDivElement>(null);
  const enCoursDeCreation = useRef(false);
  const currentLink = useRef<shapes.standard.Link | null>(null);
  const currentElement = useRef<dia.Element | null>(null);
  const linkClicked = useRef(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedElement, setSelectedElement] = useState<dia.Element | null>(null);
  const cancelCreationRef = useRef<(() => void) | null>(null);
  const pendingLinkTarget = useRef<{ x: number; y: number } | dia.Element | null>(null);
const finishLinkRef = useRef<((target: any) => void) | null>(null);

const [tensionLocked, setTensionLocked] = useState(false);
const setTensionLockedRef = useRef<(v: boolean) => void>(() => {});




  useEffect(() => {
    setTensionLockedRef.current = setTensionLocked;
    const el = paperRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      if (el.clientWidth === 0 || el.clientHeight === 0) return;
      const { graph, paper } = setupPaper(el);
      const ctx = {
        linkClicked, graph, paper, el,
        enCoursDeCreation, currentLink, currentElement,
        setShowForm,
        setSelectedElement,
        pendingLinkTarget,
        setTensionLocked: setTensionLockedRef,
      };
      const { cancelCreation , finishLink } = setupHandlers(ctx);
       // ←//  une seule fois
    //  console.log("la fonction cancel :",cancelCreation);
      cancelCreationRef.current = cancelCreation;  
      finishLinkRef.current=finishLink;
        // ← assigné ici
      el.addEventListener("drop", (e) => handleDrop(e, ctx));
      el.addEventListener("dragover", (e) => e.preventDefault());
    });
    return () => cancelAnimationFrame(raf);
  }, [setTensionLocked]);

  const onDragStart = (type: string) => (e: React.DragEvent) => {
    e.dataTransfer.setData("type", type);
  };

  const handleSaveBus = (data: BusFormData, element: dia.Element) => {
   
    element.set("busData", data);
  
  //  console.log(data.tension);
      if (pendingLinkTarget.current) {
    finishLinkRef.current?.(pendingLinkTarget.current);
    pendingLinkTarget.current = null;
  }
    setShowForm(false);
  };

const handleSaveGenerateur = (data: GenerateurFormData, element: dia.Element) => {
  element.set("generateurData", data);
//  element.attr("label/text", data.nom);
  if (pendingLinkTarget.current) {
    finishLinkRef.current?.(pendingLinkTarget.current);
    pendingLinkTarget.current = null;
    
  }
  setTensionLocked(false);
  console.log("apres le setteur : ",tensionLocked);

  setShowForm(false);
  
};

  const renderForm = () => {
    if (!showForm || !selectedElement) return null;
    console.log("tensionLocked:", tensionLocked);
    const type = selectedElement.get("componentType");

    if (type === "bus") {
      return (
        <BusForm
          element={selectedElement}
          onSave={handleSaveBus}
                    onCancel={() => {

  
            cancelCreationRef.current?.();
            setShowForm(false);
          }}
        />
      );
    }

    if (type === "generateur") {
    //  console.log("type===gene",enCoursDeCreation.current);
      return (
        <GenerateurForm
          element={selectedElement}
          onSave={handleSaveGenerateur}
          tensionBloquee={tensionLocked}
          onCancel={() => {
    
  
            cancelCreationRef.current?.();
            setShowForm(false);
         //    setTensionLocked(false);
          }}
          
        />
      );
    }
        if (type === "charge") {
    //  console.log("type===gene",enCoursDeCreation.current);
      return (
        <GenerateurForm
          element={selectedElement}
          onSave={handleSaveGenerateur}
          tensionBloquee={tensionLocked}
          onCancel={() => {
    
  
            cancelCreationRef.current?.();
            setShowForm(false);
         //    setTensionLocked(false);
          }}
          
        />
      );
    }

            if (type === "line") {
    //  console.log("type===gene",enCoursDeCreation.current);
      return (
        <GenerateurForm
          element={selectedElement}
          onSave={handleSaveGenerateur}
          tensionBloquee={tensionLocked}
          onCancel={() => {
    
  
            cancelCreationRef.current?.();
            setShowForm(false);
         //    setTensionLocked(false);
          }}
          
        />
      );
    }

    return null;
  };

  return (
    <div style={{ display: "flex", flexDirection: "row" }}>
      <Toolbar onDragStart={onDragStart} />
      <div
        ref={paperRef}
        style={{ width: "1200px", height: "800px", border: "1px solid #ccc" }}
      />
      {renderForm()}
    </div>
  );
}