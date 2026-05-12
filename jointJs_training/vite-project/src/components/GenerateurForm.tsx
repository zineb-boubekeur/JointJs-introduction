import { useState, useEffect } from "react";
import { dia } from "@joint/core";



export interface GenerateurFormData {
  // Informations générales
  nom: string;
  noeudConnexion: string;
  niveauTension: number | "";
  niveauTensionUnit: "kV" | "V" | "MV";
  phase: "ABC" | "AB" | "A" | "B" | "C";
  // Données standard
  typeConvertisseur: "classique" | "renouvelable";
  puissanceApparente: number | "";
  puissanceApparenteUnit: "kVA" | "MVA";
  typeNoeud: "Vteta" | "PV" | "PQ";
  teta: number | "";
  tetaUnit: "Degré" | "Radian";
  tensionOperation: number | "";
  tensionOperationUnit: "kV" | "V" | "MV";
  pmax: number | "";
  pmaxUnit: "MW";
  pmin: number | "";
  pminUnit: "MW";
  qmin: number | "";
  qminUnit: "MVAR";
  qmax: number | "";
  qmaxUnit: "MVAR";
  dephasage: number | "";
  dephasageUnit: "Degré" | "Radian";
  // Données court-circuit
  reactanceSubtransitoire: number | "";
  reactanceTransitoire: number | "";
  reactanceInterne: number | "";
  resistanceInterne: number | "";
  miseALaTerre: boolean;
  resistanceHomopolaire: number | "";
  resistanceNeutre: number | "";
  reactanceNeutre: number | "";
  // Page 2
  alias: string;
  zone: string;
  sousStation: string;
  etat: "Fonctionnel" | "Hors service" | "En maintenance";
}

interface GenerateurFormProps {
  element: dia.Element | null;
  onSave: (data: GenerateurFormData, element: dia.Element) => void;
  onCancel: () => void;
   tensionBloquee?: boolean; 
}

const defaultData: GenerateurFormData = {
  nom: "",
  noeudConnexion: "",
  niveauTension: "",
  niveauTensionUnit: "kV",
  phase: "ABC",
  typeConvertisseur: "classique",
  puissanceApparente: "",
  puissanceApparenteUnit: "MVA",
  typeNoeud: "PV",
  teta: "",
  tetaUnit: "Degré",
  tensionOperation: "",
  tensionOperationUnit: "kV",
  pmax: "",
  pmaxUnit: "MW",
  pmin: "",
  pminUnit: "MW",
  qmin: "",
  qminUnit: "MVAR",
  qmax: "",
  qmaxUnit: "MVAR",
  dephasage: "",
  dephasageUnit: "Degré",
  reactanceSubtransitoire: "",
  reactanceTransitoire: "",
  reactanceInterne: "",
  resistanceInterne: "",
  miseALaTerre: false,
  resistanceHomopolaire: "",
  resistanceNeutre: "",
  reactanceNeutre: "",
  alias: "",
  zone: "",
  sousStation: "",
  etat: "Fonctionnel",
};

const PAGES = ["Générateur", "Propriétés"];

export function GenerateurForm({ element, onSave, onCancel ,tensionBloquee}: GenerateurFormProps) {
console.log("tensionBloquee reçu:", tensionBloquee);
 // const [tensionLocked, setTensionLocked] = useState(false);
  const [formData, setFormData] = useState<GenerateurFormData>(defaultData);
  const [errors, setErrors] = useState<Partial<Record<keyof GenerateurFormData, string>>>({});
  const [page, setPage] = useState(0);
  

useEffect(() => {
  if (!element) return;
  const saved = element.get("generateurData");
  if (saved) {
    setFormData(saved);
  } else {
    setFormData({ ...defaultData, nom: element.get("nom") ?? "" });
  }
  setPage(0);
}, [element]);

  const set = <K extends keyof GenerateurFormData>(key: K, value: GenerateurFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const num = (val: string) => val === "" ? "" : Number(val);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof GenerateurFormData, string>> = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (formData.teta === "") newErrors.teta = "Requis";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) { setPage(0); return false; }
    return true;
  };

  const handleSave = () => {
    if (!validate() || !element) return;
    onSave(formData, element);
  };

  if (!element) return null;

   

  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
        background: "rgba(0,0,0,0.45)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 1000,
        overflowY: "auto", padding: "24px 0",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{
        background: "white", borderRadius: 12, width: "100%", maxWidth: 640,
        overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        margin: "auto",
      }}>

        {/* Header onglets */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: "#0f6e56" }}>
          {PAGES.map((label, i) => (
            <button key={i} onClick={() => setPage(i)} style={{
              padding: "16px 24px", background: "none", border: "none",
              borderLeft: i > 0 ? "0.5px solid rgba(255,255,255,0.2)" : "none",
              borderBottom: page === i ? "3px solid white" : "3px solid transparent",
              cursor: "pointer", textAlign: "left",
            }}>
              <span style={{ fontSize: 16, fontWeight: 500, color: page === i ? "#E1F5EE" : "#9FE1CB" }}>
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* Body scrollable */}
        <div style={{ padding: "24px", maxHeight: "70vh", overflowY: "auto" }}>

          {page === 0 && (
            <>
              <SectionTitle label="Informations générales" />

              <Row label="Nom" required error={errors.nom} zebra={false}>
                <input autoFocus type="text" value={formData.nom}
                  onChange={(e) => set("nom", e.target.value)}
                  style={inputStyle(!!errors.nom)} />
              </Row>

              <Row label="Nœud de connexion" zebra>
                <input type="text" value={formData.noeudConnexion}
                  onChange={(e) => set("noeudConnexion", e.target.value)}
                  style={inputStyle(false)} />
              </Row>

              <Row label="Niveau de tension"  error={errors.niveauTension} zebra={false}>
                <NumWithUnit 
                  value={formData.niveauTension}
                  onChangeVal={(v) => set("niveauTension", v)}
                  unit={formData.niveauTensionUnit}
                  onChangeUnit={(v) => set("niveauTensionUnit", v as GenerateurFormData["niveauTensionUnit"])}
                  units={["kV", "V", "MV"]}
                  hasError={!!errors.niveauTension}
                  // disabled={tensionBloquee}
                  disabled
                 

                />
              </Row>

              <Row label="Phase" zebra>
                <Select value={formData.phase}
                  onChange={(v) => set("phase", v as GenerateurFormData["phase"])}
                  options={["ABC", "AB", "A", "B", "C"]} />
              </Row>

              <SectionTitle label="Données standard" />

              <Row label="Type de convertisseur" zebra={false}>
                <Select value={formData.typeConvertisseur}
                  onChange={(v) => set("typeConvertisseur", v as GenerateurFormData["typeConvertisseur"])}
                  options={["classique", "renouvelable"]} />
              </Row>

              <Row label="Puissance apparente"  zebra>
                <NumWithUnit
                  value={formData.puissanceApparente}
                  onChangeVal={(v) => set("puissanceApparente", v)}
                  unit={formData.puissanceApparenteUnit}
                  onChangeUnit={(v) => set("puissanceApparenteUnit", v as GenerateurFormData["puissanceApparenteUnit"])}
                  units={["kVA", "MVA"]}
                />
              </Row>

              <Row label="Type de nœud" zebra={false}>
                <Select value={formData.typeNoeud}
                  onChange={(v) => set("typeNoeud", v as GenerateurFormData["typeNoeud"])}
                  options={["Vteta", "PV", "PQ"]} />
              </Row>

              <Row label="Teta" required zebra>
                <NumWithUnit
                  value={formData.teta}
                  onChangeVal={(v) => set("teta", v)}
                  unit={formData.tetaUnit}
                  onChangeUnit={(v) => set("tetaUnit", v as GenerateurFormData["tetaUnit"])}
                  units={["Degré", "Radian"]}
                />
              </Row>

              <Row label="Tension d'opération"  zebra={false}>
                <NumWithUnit
                  value={formData.tensionOperation}
                  onChangeVal={(v) => set("tensionOperation", v)}
                  unit={formData.tensionOperationUnit}
                  onChangeUnit={(v) => set("tensionOperationUnit", v as GenerateurFormData["tensionOperationUnit"])}
                  units={["kV", "V", "MV"]}
                />
              </Row>

              <Row label="Puissance active max (Pmax)" zebra>
                <NumWithUnit
                  value={formData.pmax}
                  onChangeVal={(v) => set("pmax", v)}
                  unit="MW"
                  units={["MW"]}
                />
              </Row>

              <Row label="Puissance active min (Pmin)"  zebra={false}>
                <NumWithUnit
                  value={formData.pmin}
                  onChangeVal={(v) => set("pmin", v)}
                  unit="MW"
                  units={["MW"]}
                />
              </Row>

              <Row label="Puissance réactive min (Qmin)" zebra>
                <NumWithUnit
                  value={formData.qmin}
                  onChangeVal={(v) => set("qmin", v)}
                  unit="MVAR"
                  units={["MVAR"]}
                />
              </Row>

              <Row label="Puissance réactive max (Qmax)"  zebra={false}>
                <NumWithUnit
                  value={formData.qmax}
                  onChangeVal={(v) => set("qmax", v)}
                  unit="MVAR"
                  units={["MVAR"]}
                />
              </Row>

              <Row label="Déphasage" zebra>
                <NumWithUnit
                  value={formData.dephasage}
                  onChangeVal={(v) => set("dephasage", v)}
                  unit={formData.dephasageUnit}
                  onChangeUnit={(v) => set("dephasageUnit", v as GenerateurFormData["dephasageUnit"])}
                  units={["Degré", "Radian"]}
                />
              </Row>

              <SectionTitle label="Données du court-circuit" />

              <Row label="Réactance subtransitoire (X''d)" zebra={false}>
                <NumWithUnit value={formData.reactanceSubtransitoire}
                  onChangeVal={(v) => set("reactanceSubtransitoire", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Réactance transitoire (X'd)" zebra>
                <NumWithUnit value={formData.reactanceTransitoire}
                  onChangeVal={(v) => set("reactanceTransitoire", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Réactance interne (Xd)" zebra={false}>
                <NumWithUnit value={formData.reactanceInterne}
                  onChangeVal={(v) => set("reactanceInterne", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Résistance interne (R)" zebra>
                <NumWithUnit value={formData.resistanceInterne}
                  onChangeVal={(v) => set("resistanceInterne", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Mise à la terre" zebra={false}>
                <input type="checkbox" checked={formData.miseALaTerre}
                  onChange={(e) => set("miseALaTerre", e.target.checked)}
                  style={{ width: 18, height: 18, cursor: "pointer", accentColor: "#0f6e56" }} />
              </Row>

              <Row label="Résistance homopolaire (R0)" zebra>
                <NumWithUnit value={formData.resistanceHomopolaire}
                  onChangeVal={(v) => set("resistanceHomopolaire", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Résistance du neutre (Rn)" zebra={false}>
                <NumWithUnit value={formData.resistanceNeutre}
                  onChangeVal={(v) => set("resistanceNeutre", v)} unit="pu" units={["pu"]} />
              </Row>

              <Row label="Réactance du neutre (Xn)" zebra>
                <NumWithUnit value={formData.reactanceNeutre}
                  onChangeVal={(v) => set("reactanceNeutre", v)} unit="pu" units={["pu"]} />
              </Row>
            </>
          )}

          {page === 1 && (
            <>
              <SectionTitle label="Propriétés" />

              <Row label="Alias" zebra>
                <input autoFocus type="text" value={formData.alias}
                  onChange={(e) => set("alias", e.target.value)}
                  style={inputStyle(false)} />
              </Row>

              <SectionTitle label="Localisation" />

              <Row label="Zone" zebra={false}>
                <input type="text" value={formData.zone}
                  onChange={(e) => set("zone", e.target.value)}
                  style={inputStyle(false)} />
              </Row>

              <Row label="Sous-station" zebra>
                <input type="text" value={formData.sousStation}
                  onChange={(e) => set("sousStation", e.target.value)}
                  style={inputStyle(false)} />
              </Row>

              <SectionTitle label="État" />

              <div style={{ padding: "8px 0" }}>
                <select value={formData.etat}
                  onChange={(e) => set("etat", e.target.value as GenerateurFormData["etat"])}
                  style={{ ...selectStyle, width: "100%", padding: "10px 12px" }}>
                  <option>Fonctionnel</option>
                  <option>Hors service</option>
                  <option>En maintenance</option>
                </select>
              </div>
            </>
          )}

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24 }}>
            <button onClick={onCancel} style={{
              background: "none", border: "none", color: "#888",
              fontSize: 14, cursor: "pointer", padding: "8px 0",
            }}>
              Annuler
            </button>
            <div style={{ display: "flex", gap: 8 }}>
              {page > 0 && (
                <button onClick={() => setPage(page - 1)} style={{
                  background: "none", border: "1px solid #0f6e56", color: "#0f6e56",
                  borderRadius: 8, padding: "10px 20px", fontSize: 14, cursor: "pointer",
                }}>
                  Précédent
                </button>
              )}
              {page < PAGES.length - 1 ? (
                <button onClick={() => setPage(page + 1)} style={{
                  background: "#0f6e56", color: "white", border: "none",
                  borderRadius: 8, padding: "10px 24px", fontSize: 14, fontWeight: 500, cursor: "pointer",
                }}>
                  Suivant
                </button>
              ) : (
                <button onClick={handleSave} style={{
                  background: "#0f6e56", color: "white", border: "none",
                  borderRadius: 8, padding: "10px 28px", fontSize: 14, fontWeight: 500, cursor: "pointer",
                }}>
                  Enregistrer
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Sous-composants ──────────────────────────────────────────────

function SectionTitle({ label }: { label: string }) {
  return (
    <p style={{
      fontSize: 14, fontWeight: 500, color: "#0f6e56",
      margin: "16px 0 4px", borderBottom: "1.5px solid #0f6e56", paddingBottom: 6,
    }}>
      {label}
    </p>
  );
}

function Row({ label, required, error, zebra, children }: {
  label: string; required?: boolean; error?: string; zebra?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center",
      background: zebra ? "#f5f5f3" : "white",
      borderRadius: 6, padding: "0 8px", marginBottom: 2,
    }}>
      <label style={{ fontSize: 13, color: "#333", padding: "9px 0" }}>
        {label}{required && <span style={{ color: "#E24B4A", marginLeft: 2 }}>*</span>}
        {error && <span style={{ display: "block", fontSize: 11, color: "#E24B4A" }}>{error}</span>}
      </label>
      <div style={{ display: "flex", alignItems: "center" }}>{children}</div>
    </div>
  );
}

function NumWithUnit({ value, onChangeVal, unit, onChangeUnit, units, hasError ,disabled}: {
  value: number | "";
  onChangeVal: (v: number | "") => void;
  unit?: string;
  onChangeUnit?: (v: string) => void;
  units: string[];
  hasError?: boolean;
  disabled? : boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input
        type="number"
        value={value}
        onChange={(e) => onChangeVal(e.target.value === "" ? "" : Number(e.target.value))}
        style={{ ...inputStyle(!!hasError), width: 90 }}
         disabled={disabled} 
      />
      {units.length > 1 && onChangeUnit ? (
        <select value={unit} onChange={(e) => onChangeUnit(e.target.value)} style={selectStyle}>
          {units.map((u) => <option key={u}>{u}</option>)}
        </select>
      ) : (
        <span style={{ fontSize: 13, color: "#666", minWidth: 32 }}>{unit}</span>
      )}
    </div>
  );
}

function Select({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} style={selectStyle}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

// ── Styles ───────────────────────────────────────────────────────

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  padding: "6px 10px", borderRadius: 6,
  border: hasError ? "1.5px solid #E24B4A" : "1.5px solid #0f6e56",
  fontSize: 13, outline: "none", width: "100%", boxSizing: "border-box",
});

const selectStyle: React.CSSProperties = {
  padding: "6px 8px", borderRadius: 6,
  border: "0.5px solid #ccc", fontSize: 13,
  background: "white", color: "#222", cursor: "pointer",
};