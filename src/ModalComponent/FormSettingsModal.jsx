import { X } from "lucide-react";

export default function FormSettingsModal({
  open,
  formSettings,
  setFormSettings,
  onClose,
  onDisplayModeChange,
  onPopupTriggerChange,
  updateSettingsWithAlert,
  updateSettingsSilent,
  toMs,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-light-surface w-full max-w-md rounded-md border border-light-outline-variant shadow-xl p-gutter-xl relative max-h-[90vh] overflow-y-auto crm-scroll">
        <button
          type="button"
          className="absolute top-4 right-4 p-1 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container transition-colors"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-headline text-title-lg text-light-on-surface mb-4">
          Form Settings
        </h3>

        <Section title="Display Mode">
          <Radio
            checked={formSettings.display_mode === "inline"}
            onChange={() => onDisplayModeChange("inline")}
            label="Inline (Embed in page)"
          />
          <Radio
            checked={formSettings.display_mode === "popup"}
            onChange={() => onDisplayModeChange("popup")}
            label="Popup"
          />
          <Radio
            checked={formSettings.display_mode === "slide_in"}
            onChange={() => onDisplayModeChange("slide_in")}
            label="Slide-in"
          />
        </Section>

        {formSettings.display_mode === "popup" && (
          <Section title="Popup Trigger">
            <Radio
              checked={formSettings.popup_trigger === "delay"}
              onChange={() => onPopupTriggerChange("delay")}
              label="After delay"
            />
            <Radio
              checked={formSettings.popup_trigger === "scroll"}
              onChange={() => onPopupTriggerChange("scroll")}
              label="On scroll"
            />
          </Section>
        )}

        {formSettings.display_mode === "popup" &&
          formSettings.popup_trigger === "delay" && (
            <Input
              label="Popup Delay (seconds)"
              type="number"
              value={formSettings.delay_sec ?? ""}
              onChange={(v) =>
                updateSettingsSilent({
                  delay_sec: v,
                  delay_ms: v === "" ? 0 : Number(v) * 1000,
                })
              }
            />
          )}

        {formSettings.display_mode === "popup" &&
          formSettings.popup_trigger === "scroll" && (
            <Select
              label="Show popup after scroll"
              value={formSettings.scroll_percent}
              options={[
                { label: "50% page scroll", value: 50 },
                { label: "75% page scroll", value: 75 },
              ]}
              onChange={(v) =>
                updateSettingsWithAlert({ scroll_percent: Number(v) })
              }
            />
          )}

        {formSettings.display_mode === "slide_in" && (
          <Select
            label="Slide-in Position"
            value={formSettings.slide_position || "bottom-right"}
            options={[
              { label: "Bottom Right", value: "bottom-right" },
              { label: "Bottom Left", value: "bottom-left" },
              { label: "Top Right", value: "top-right" },
              { label: "Top Left", value: "top-left" },
            ]}
            onChange={(v) =>
              updateSettingsWithAlert({ slide_position: v })
            }
          />
        )}

        <div className="mt-4 pt-3 border-t border-light-outline-variant">
          <label className="flex items-center justify-between text-label-lg text-light-on-surface cursor-pointer">
            <span>Show Cancel Button</span>
            <input
              type="checkbox"
              className="rounded border-light-outline text-light-primary focus:ring-light-primary"
              checked={formSettings.show_cancel_button ?? true}
              onChange={(e) => {
                const value = e.target.checked;
                setFormSettings((p) => ({
                  ...p,
                  show_cancel_button: value,
                }));
                updateSettingsWithAlert({ show_cancel_button: value });
              }}
            />
          </label>
          <p className="mt-1 text-body-sm text-light-on-surface-variant">
            If disabled, users must submit the form to close it.
          </p>
        </div>

        <div className="mt-4">
          <label className="block text-label-lg text-light-on-surface mb-2">
            Show form again after submission
          </label>

          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              className="w-24 rounded border border-light-outline px-2.5 py-1.5 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              value={formSettings.reshow_delay_value ?? ""}
              onChange={(e) => {
                const value = e.target.value;
                const unit = formSettings.reshow_delay_unit;
                updateSettingsWithAlert({
                  reshow_delay_value: value,
                  reshow_delay_unit: unit,
                  reshow_delay_ms: toMs(value, unit),
                });
              }}
            />

            <select
              className="flex-1 rounded border border-light-outline px-2.5 py-1.5 text-body-sm bg-light-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              value={formSettings.reshow_delay_unit}
              onChange={(e) => {
                const unit = e.target.value;
                const value = formSettings.reshow_delay_value;
                updateSettingsWithAlert({
                  reshow_delay_value: value,
                  reshow_delay_unit: unit,
                  reshow_delay_ms: toMs(value, unit),
                });
              }}
            >
              <option value="seconds">Seconds</option>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <Select
            label="Is Lead Form"
            value={formSettings.is_lead_form}
            options={[
              { label: "Yes", value: 1 },
              { label: "No", value: 0 },
            ]}
            onChange={(v) =>
              updateSettingsWithAlert({ is_lead_form: Number(v) })
            }
          />
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-navy-button transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-4">
      <label className="block text-label-lg text-light-on-surface mb-2">{title}</label>
      <div className="space-y-2 text-body-sm text-light-on-surface">{children}</div>
    </div>
  );
}

function Radio({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        className="border-light-outline text-light-primary focus:ring-light-primary"
      />
      <span>{label}</span>
    </label>
  );
}

function Input({ label, type, value, onChange }) {
  return (
    <div className="mb-4">
      <label className="block text-label-lg text-light-on-surface mb-1">{label}</label>
      <input
        type={type}
        className="w-full rounded border border-light-outline px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <div className="mb-4">
      <label className="block text-label-lg text-light-on-surface mb-1">{label}</label>
      <select
        className="w-full rounded border border-light-outline px-3 py-2 text-body-sm bg-light-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
