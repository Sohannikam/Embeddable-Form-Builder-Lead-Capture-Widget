import React, { useMemo, useState } from "react";
import {
  AlignLeft,
  BadgeCheck,
  Calendar,
  CheckSquare,
  ChevronDown,
  CircleDot,
  FileText,
  Globe,
  Hash,
  LayoutGrid,
  Mail,
  MapPin,
  MessageSquare,
  Palette,
  Phone,
  Plus,
  Search,
  Tag,
  Type,
  User,
} from "lucide-react";

function getFieldIcon(field) {
  const key = (field.name || field.type || "").toLowerCase();
  if (key.includes("name")) return User;
  if (key.includes("salutation")) return BadgeCheck;
  if (key.includes("email")) return Mail;
  if (key.includes("wa_") || key.includes("whatsapp")) return MessageSquare;
  if (key.includes("mobile") || key.includes("phone") || key.includes("land_line")) return Phone;
  if (key.includes("date")) return Calendar;
  if (key.includes("website") || key.includes("url")) return Globe;
  if (key.includes("address") || key.includes("city") || key.includes("state") || key.includes("country") || key.includes("zip")) {
    return MapPin;
  }
  if (key.includes("enquiry") || key.includes("lead_")) return Tag;
  if (field.type === "long_text") return AlignLeft;
  if (field.type === "dropdown") return ChevronDown;
  if (field.type === "radio") return CircleDot;
  if (field.type === "checkbox") return CheckSquare;
  if (field.type === "number") return Hash;
  if (field.type === "short_text") return Type;
  return FileText;
}

export default function FieldsPaletteSidebar({
  crmFieldTypes,
  basicFieldTypes,
  onAddField,
  formStyle,
  onStylePatch,
}) {
  const [railPanel, setRailPanel] = useState("fields"); // 'fields' | 'style'
  const [categoryTab, setCategoryTab] = useState(
    crmFieldTypes.length > 0 ? "crm" : "basic",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const activeList = useMemo(() => {
    const source =
      categoryTab === "crm" && crmFieldTypes.length > 0
        ? crmFieldTypes
        : basicFieldTypes;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (f) =>
        (f.label || "").toLowerCase().includes(q) ||
        (f.name || "").toLowerCase().includes(q) ||
        (f.type || "").toLowerCase().includes(q),
    );
  }, [categoryTab, crmFieldTypes, basicFieldTypes, searchQuery]);

  return (
    <section className="lg:col-span-3 bg-light-surface border-r border-light-outline-variant flex min-w-0 min-h-0 overflow-hidden">
      {/* Mini Icon Rail */}
      <div className="w-16 shrink-0 border-r border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-sm bg-light-surface">
        <div role="tablist" aria-label="Builder panels" className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            role="tab"
            aria-selected={railPanel === "fields"}
            onClick={() => setRailPanel("fields")}
            className={`w-full py-gutter-sm rounded border flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
              railPanel === "fields"
                ? "border-light-primary bg-info-container text-light-primary"
                : "border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="font-body text-label-sm">Fields</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={railPanel === "style"}
            onClick={() => setRailPanel("style")}
            className={`w-full py-gutter-sm rounded border flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
              railPanel === "style"
                ? "border-light-primary bg-info-container text-light-primary"
                : "border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <Palette className="w-4 h-4" />
            <span className="font-body text-label-sm">Style</span>
          </button>
        </div>
      </div>

      {railPanel === "fields" ? (
        <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md min-w-0 min-h-0 overflow-hidden">
          {/* Category Tabs */}
          <div className="w-full shrink-0">
            <div
              role="tablist"
              aria-label="Field categories"
              className="flex items-center border-b border-light-outline-variant gap-gutter-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={categoryTab === "crm"}
                onClick={() => setCategoryTab("crm")}
                className={`pb-gutter-sm border-b-2 font-body text-label-md transition-colors duration-state-change ${
                  categoryTab === "crm"
                    ? "border-light-primary text-light-primary"
                    : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                CRM Fields
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={categoryTab === "basic"}
                onClick={() => setCategoryTab("basic")}
                className={`pb-gutter-sm border-b-2 font-body text-label-md transition-colors duration-state-change ${
                  categoryTab === "basic"
                    ? "border-light-primary text-light-primary"
                    : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                Basic
              </button>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative flex items-center shrink-0">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-gutter-sm pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fields..."
              className="w-full pl-8 pr-gutter-sm py-gutter-xs rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </div>

          {/* Header & Count */}
          <div className="flex items-center justify-between shrink-0">
            <span className="font-body text-label-sm uppercase text-light-on-surface-variant">
              Add a field
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
              {activeList.length}
            </span>
          </div>

          {/* Palette Field List */}
          <div className="flex-1 min-h-0 overflow-y-auto crm-scroll pr-gutter-xs flex flex-col gap-gutter-sm">
            {activeList.length === 0 ? (
              <div className="text-body-sm text-light-on-surface-variant py-6 text-center">
                {categoryTab === "crm" && crmFieldTypes.length === 0
                  ? "Loading CRM fields..."
                  : "No matching fields"}
              </div>
            ) : (
              activeList.map((ft) => {
                const Icon = getFieldIcon(ft);
                return (
                  <button
                    key={ft.name || ft.type}
                    type="button"
                    onClick={() => onAddField(ft.type, ft.name)}
                    className="w-full min-h-[48px] bg-light-surface border border-light-outline-variant rounded px-gutter-md py-3 flex items-center justify-between hover:border-light-primary hover:bg-info-container transition-colors duration-state-change text-left group"
                  >
                    <span className="flex items-center gap-gutter-sm min-w-0">
                      <Icon className="w-4 h-4 shrink-0 text-light-on-surface-variant group-hover:text-light-primary" />
                      <span className="font-body text-label-lg text-light-on-surface truncate">
                        {ft.label}
                      </span>
                    </span>
                    <Plus className="w-4 h-4 shrink-0 text-light-on-surface-variant group-hover:text-light-primary" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Quick Style Panel inside Left Rail */
        <div className="flex-1 flex flex-col p-gutter-md gap-gutter-md min-w-0 min-h-0 overflow-y-auto crm-scroll">
          <div className="border-b border-light-outline-variant pb-gutter-sm">
            <h3 className="font-body text-label-lg text-light-on-surface">Quick Style</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              Updates live preview (saved on Save Form).
            </p>
          </div>

          <ColorRow
            label="Background"
            value={formStyle.background_color}
            onChange={(val) => onStylePatch({ background_color: val })}
          />
          <ColorRow
            label="Title Color"
            value={formStyle.title_color}
            onChange={(val) => onStylePatch({ title_color: val })}
          />
          <ColorRow
            label="Description"
            value={formStyle.description_color}
            onChange={(val) => onStylePatch({ description_color: val })}
          />
          <ColorRow
            label="Field Labels"
            value={formStyle.Field_Color}
            onChange={(val) => onStylePatch({ Field_Color: val })}
          />
          <ColorRow
            label="Border Color"
            value={formStyle.border_color}
            onChange={(val) => onStylePatch({ border_color: val })}
          />

          <div>
            <div className="flex items-center justify-between text-label-md text-light-on-surface mb-1">
              <span>Border Radius</span>
              <span className="tabular-nums text-light-on-surface-variant">
                {parseInt(formStyle.border_radius, 10) || 0}px
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="32"
              value={parseInt(formStyle.border_radius, 10) || 0}
              onChange={(e) => onStylePatch({ border_radius: `${e.target.value}px` })}
              className="w-full accent-light-primary"
            />
          </div>

          <div>
            <label className="block text-label-md text-light-on-surface mb-1">
              Box Shadow
            </label>
            <select
              className="w-full rounded bg-light-surface border border-light-outline px-2.5 py-1.5 text-body-sm"
              value={formStyle.box_shadow}
              onChange={(e) => onStylePatch({ box_shadow: e.target.value })}
            >
              <option value="none">None</option>
              <option value="0 4px 12px rgba(0,0,0,0.08)">Soft</option>
              <option value="0 8px 20px rgba(0,0,0,0.12)">Medium</option>
              <option value="0px 5px 15px rgba(0, 0, 0, 0.35)">Strong</option>
            </select>
          </div>
        </div>
      )}
    </section>
  );
}

function ColorRow({ label, value, onChange }) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value || "") ? value : "#ffffff";
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-label-md text-light-on-surface">{label}</span>
      <input
        type="color"
        value={safeHex}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-7 rounded border border-light-outline cursor-pointer bg-transparent p-0.5"
      />
    </div>
  );
}
