import { useState, useEffect } from "react";
import { dia } from "@joint/core";

export interface BusFormData {
  // Page 1
  nom: string;
  tension: number | "";
  tensionUnit: "kV" | "V" | "MV";
  phase: "ABC" | "AB" | "A" | "B" | "C";
  tensionRef: number | "";
  tensionRefUnit: "kV" | "V" | "MV";
  angle: number;
  angleUnit: "Degré" | "Radian";
  courtCircuit: boolean;
  // Page 2
  alias: string;
  zone: string;
  sousStation: string;
  etat: "Fonctionnel" | "Hors service" | "En maintenance";
}

interface BusFormProps {
  element: dia.Element | null;
  onSave: (data: BusFormData, element: dia.Element) => void;
  onCancel: () => void;
}

const defaultData: BusFormData = {
  nom: "",
  tension: "",
  tensionUnit: "kV",
  phase: "ABC",
  tensionRef: "",
  tensionRefUnit: "kV",
  angle: 0,
  angleUnit: "Degré",
  courtCircuit: false,
  alias: "",
  zone: "",
  sousStation: "",
  etat: "Fonctionnel",
};

const PAGES = ["bus", "Propriétés"];

export function BusForm({ element, onSave, onCancel }: BusFormProps) {
  const [formData, setFormData] = useState<BusFormData>(defaultData);
  const [errors, setErrors] = useState<Partial<Record<keyof BusFormData, string>>>({});
  const [page, setPage] = useState(0);
  

useEffect(() => {
  if (!element) return;
  const saved = element.get("busData");
  if (saved) {
    setFormData(saved);
  } else {
    setFormData({ ...defaultData, nom: element.get("nom") ?? "" });
  }
  setPage(0);
}, [element]);

  const set = <K extends keyof BusFormData>(key: K, value: BusFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof BusFormData, string>> = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (formData.tension === "") newErrors.tension = "La tension est requise";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setPage(0);
      return false;
    }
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
        position: "fixed",
        top: 0, left: 0, width: "100%", height: "100%",
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{
        background: "white",
        borderRadius: 12,
        width: "100%",
        maxWidth: 620,
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
      }}>

        {/* Header onglets */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: "#0f6e56" }}>
          {PAGES.map((label, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              style={{
                padding: "16px 24px",
                background: "none",
                border: "none",
                borderLeft: i > 0 ? "0.5px solid rgba(255,255,255,0.2)" : "none",
                borderBottom: page === i ? "3px solid white" : "3px solid transparent",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{
                fontSize: 16,
                fontWeight: 500,
                color: page === i ? "#E1F5EE" : "#9FE1CB",
              }}>
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: "24px" }}>

          {/* Page 1 */}
          {page === 0 && (
            <>
              <SectionTitle label="Informations générales" />

              <Row label="Nom" required error={errors.nom} zebra={false}>
                <input
                  autoFocus
                  type="text"
                  value={formData.nom}
                  onChange={(e) => set("nom", e.target.value)}
                  style={inputStyle(!!errors.nom)}
                />
              </Row>

              <Row label="Tension" required error={errors.tension} zebra>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input
                    type="number"
                    value={formData.tension}
                    onChange={(e) => set("tension", e.target.value === "" ? "" : Number(e.target.value))}
                    style={{ ...inputStyle(!!errors.tension), width: 90 }}
                  />
                  <select
                    value={formData.tensionUnit}
                    onChange={(e) => set("tensionUnit", e.target.value as BusFormData["tensionUnit"])}
                    style={selectStyle}
                  >
                    <option>kV</option>
                    <option>V</option>
                    <option>MV</option>
                  </select>
                </div>
              </Row>

              <Row label="Phase" zebra={false}>
                <select
                  value={formData.phase}
                  onChange={(e) => set("phase", e.target.value as BusFormData["phase"])}
                  style={selectStyle}
                >
                  <option>ABC</option>
                  <option>AB</option>
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                </select>
              </Row>

              <SectionTitle label="Données" />

              <Row label="Tension de référence" zebra>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input
                    type="number"
                    value={formData.tensionRef}
                    onChange={(e) => set("tensionRef", e.target.value === "" ? "" : Number(e.target.value))}
                    style={{ ...inputStyle(false), width: 90 }}
                  />
                  <select
                    value={formData.tensionRefUnit}
                    onChange={(e) => set("tensionRefUnit", e.target.value as BusFormData["tensionUnit"])}
                    style={selectStyle}
                  >
                    <option>kV</option>
                    <option>V</option>
                    <option>MV</option>
                  </select>
                </div>
              </Row>

              <Row label="Angle" zebra={false}>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input
                    type="number"
                    value={formData.angle}
                    onChange={(e) => set("angle", Number(e.target.value))}
                    style={{ ...inputStyle(false), width: 90 }}
                  />
                  <select
                    value={formData.angleUnit}
                    onChange={(e) => set("angleUnit", e.target.value as BusFormData["angleUnit"])}
                    style={selectStyle}
                  >
                    <option>Degré</option>
                    <option>Radian</option>
                  </select>
                </div>
              </Row>

              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                marginTop: 16, padding: "10px 8px",
                borderTop: "1.5px solid #0f6e56",
              }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#0f6e56" }}>Court-Circuit</span>
                <Toggle checked={formData.courtCircuit} onChange={(v) => set("courtCircuit", v)} />
              </div>
            </>
          )}

          {/* Page 2 */}
          {page === 1 && (
            <>
              <SectionTitle label="Propriétés" />

              <Row label="Alias" zebra>
                <input
                  autoFocus
                  type="text"
                  value={formData.alias}
                  onChange={(e) => set("alias", e.target.value)}
                  style={inputStyle(false)}
                />
              </Row>

              <SectionTitle label="Localisation" />

              <Row label="Zone" zebra={false}>
                <input
                  type="text"
                  value={formData.zone}
                  onChange={(e) => set("zone", e.target.value)}
                  style={inputStyle(false)}
                />
              </Row>

              <Row label="Sous-station" zebra>
                <input
                  type="text"
                  value={formData.sousStation}
                  onChange={(e) => set("sousStation", e.target.value)}
                  style={inputStyle(false)}
                />
              </Row>

              <SectionTitle label="État" />

              <div style={{ padding: "8px 0" }}>
                <select
                  value={formData.etat}
                  onChange={(e) => set("etat", e.target.value as BusFormData["etat"])}
                  style={{ ...selectStyle, width: "100%", padding: "10px 12px" }}
                >
                  <option>Fonctionnel</option>
                  <option>Hors service</option>
                  <option>En maintenance</option>
                </select>
              </div>
            </>
          )}

          {/* Actions */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24 }}>
            <button
              onClick={onCancel}
              style={{
                background: "none", border: "none",
                color: "#888", fontSize: 14, cursor: "pointer", padding: "8px 0",
              }}
            >
              Annuler
            </button>
            <div style={{ display: "flex", gap: 8 }}>
              {page > 0 && (
                <button
                  onClick={() => setPage(page - 1)}
                  style={{
                    background: "none", border: "1px solid #0f6e56",
                    color: "#0f6e56", borderRadius: 8,
                    padding: "10px 20px", fontSize: 14, cursor: "pointer",
                  }}
                >
                  Précédent
                </button>
              )}
              {page < PAGES.length - 1 ? (
                <button
                  onClick={() => setPage(page + 1)}
                  style={{
                    background: "#0f6e56", color: "white", border: "none",
                    borderRadius: 8, padding: "10px 24px",
                    fontSize: 14, fontWeight: 500, cursor: "pointer",
                  }}
                >
                  Suivant
                </button>
              ) : (
                <button
                  onClick={handleSave}
                  style={{
                    background: "#0f6e56", color: "white", border: "none",
                    borderRadius: 8, padding: "10px 28px",
                    fontSize: 14, fontWeight: 500, cursor: "pointer",
                  }}
                >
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

function SectionTitle({ label }: { label: string }) {
  return (
    <p style={{
      fontSize: 14, fontWeight: 500, color: "#0f6e56",
      margin: "16px 0 4px",
      borderBottom: "1.5px solid #0f6e56", paddingBottom: 6,
    }}>
      {label}
    </p>
  );
}

function Row({
  label, required, error, zebra, children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  zebra?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 1fr",
      alignItems: "center", gap: 0,
      background: zebra ? "#f5f5f3" : "white",
      borderRadius: 6, padding: "0 8px", marginBottom: 2,
    }}>
      <label style={{ fontSize: 14, color: "#222", padding: "10px 0" }}>
        {label}{required && <span style={{ color: "#E24B4A", marginLeft: 2 }}>*</span>}
        {error && <span style={{ display: "block", fontSize: 11, color: "#E24B4A" }}>{error}</span>}
      </label>
      <div style={{ display: "flex", alignItems: "center" }}>{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 40, height: 22, borderRadius: 22, cursor: "pointer",
        background: checked ? "#0f6e56" : "#ccc",
        position: "relative", transition: "background 0.2s",
      }}
    >
      <div style={{
        position: "absolute",
        width: 16, height: 16, borderRadius: "50%", background: "white",
        top: 3, left: checked ? 21 : 3,
        transition: "left 0.2s",
      }} />
    </div>
  );
}

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  padding: "6px 10px",
  borderRadius: 6,
  border: hasError ? "1.5px solid #E24B4A" : "1.5px solid #0f6e56",
  fontSize: 14,
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
});

const selectStyle: React.CSSProperties = {
  padding: "6px 8px",
  borderRadius: 6,
  border: "0.5px solid #ccc",
  fontSize: 14,
  background: "white",
  color: "#222",
  cursor: "pointer",
};