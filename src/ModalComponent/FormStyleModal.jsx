import { X } from "lucide-react";

export default function FormStyleModal({
  open,
  formStyle,
  setFormStyle,
  onSave,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-light-surface w-full max-w-sm rounded-md border border-light-outline-variant shadow-xl p-gutter-xl relative max-h-[90vh] overflow-y-auto crm-scroll">
        <button
          type="button"
          className="absolute top-4 right-4 p-1 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container transition-colors"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-headline text-title-lg text-light-on-surface mb-4">
          Form Style
        </h3>

        <StyleColor
          label="Background Color"
          value={formStyle.background_color}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, background_color: v }))
          }
        />

        <StyleColor
          label="Title Color"
          value={formStyle.title_color}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, title_color: v }))
          }
        />

        <StyleColor
          label="Description Color"
          value={formStyle.description_color}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, description_color: v }))
          }
        />

        <StyleColor
          label="Form Field Color"
          value={formStyle.Field_Color}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, Field_Color: v }))
          }
        />

        <StyleSelect
          label="Title Alignment"
          value={formStyle.title_align}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, title_align: v }))
          }
          options={["left", "center", "right"]}
        />

        <StyleSelect
          label="Description Alignment"
          value={formStyle.description_align}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, description_align: v }))
          }
          options={["left", "center", "right"]}
        />

        <StyleColor
          label="Border Color"
          value={formStyle.border_color}
          onChange={(v) =>
            setFormStyle((p) => ({ ...p, border_color: v }))
          }
        />

        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <label className="text-label-lg text-light-on-surface">
              Border Radius
            </label>
            <span className="text-body-sm text-light-on-surface-variant tabular-nums">
              {parseInt(formStyle.border_radius, 10) || 0}px
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="32"
            value={parseInt(formStyle.border_radius, 10) || 0}
            onChange={(e) =>
              setFormStyle((p) => ({
                ...p,
                border_radius: `${e.target.value}px`,
              }))
            }
            className="w-full accent-light-primary"
          />
        </div>

        <div className="mt-4">
          <label className="text-label-lg text-light-on-surface block mb-1">
            Box Shadow
          </label>
          <select
            className="w-full rounded border border-light-outline px-2.5 py-1.5 text-body-sm bg-light-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            value={formStyle.box_shadow}
            onChange={(e) =>
              setFormStyle((p) => ({
                ...p,
                box_shadow: e.target.value,
              }))
            }
          >
            <option value="none">None</option>
            <option value="0 4px 12px rgba(0,0,0,0.08)">Soft</option>
            <option value="0 8px 20px rgba(0,0,0,0.12)">Medium</option>
            <option value="0px 5px 15px rgba(0, 0, 0, 0.35)">Strong</option>
          </select>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            className="bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded text-label-lg hover:bg-navy-button transition-colors"
            onClick={onSave}
          >
            Apply Style
          </button>
        </div>
      </div>
    </div>
  );
}

function StyleColor({ label, value, onChange }) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value || "") ? value : "#ffffff";
  return (
    <div className="flex items-center justify-between mt-3">
      <label className="text-label-lg text-light-on-surface">{label}</label>
      <input
        type="color"
        value={safeHex}
        onChange={(e) => onChange(e.target.value)}
        className="w-11 h-8 rounded border border-light-outline cursor-pointer p-0.5 bg-transparent"
      />
    </div>
  );
}

function StyleSelect({ label, value, onChange, options }) {
  return (
    <div className="flex items-center justify-between mt-3">
      <label className="text-label-lg text-light-on-surface">{label}</label>
      <select
        className="rounded border border-light-outline px-2.5 py-1 text-body-sm bg-light-surface capitalize"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
