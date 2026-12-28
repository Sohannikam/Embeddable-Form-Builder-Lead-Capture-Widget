import React, { useState } from "react";
import { Eye, X } from "lucide-react";

function PreviewFieldInput({ field, value, onChange, fieldLabelColor }) {
  const type = (field.type || "short_text").toLowerCase();

  const labelEl = (
    <span
      className="font-body text-label-md block mb-1"
      style={{ color: fieldLabelColor || "#0F172A" }}
    >
      {field.label || field.nameKey}
      {field.required && <span className="text-error ml-1">*</span>}
    </span>
  );

  if (type === "long_text") {
    return (
      <label className="flex flex-col">
        {labelEl}
        <textarea
          rows={3}
          placeholder={field.placeholder || "Your answer"}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        />
      </label>
    );
  }

  if (type === "dropdown") {
    return (
      <label className="flex flex-col">
        {labelEl}
        <select
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        >
          <option value="" disabled>
            {field.placeholder || "Select..."}
          </option>
          {(field.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (type === "radio") {
    return (
      <div className="flex flex-col">
        {labelEl}
        <div className="space-y-1.5">
          {(field.options || []).map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-body-sm text-light-on-surface">
              <input
                type="radio"
                name={`preview_${field.id}`}
                value={opt.value}
                checked={value === opt.value}
                onChange={(e) => onChange(e.target.value)}
                className="border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (type === "checkbox") {
    const arr = Array.isArray(value) ? value : [];
    return (
      <div className="flex flex-col">
        {labelEl}
        <div className="space-y-1.5">
          {(field.options || []).map((opt) => {
            const checked = arr.includes(opt.value);
            return (
              <label key={opt.value} className="flex items-center gap-2 text-body-sm text-light-on-surface">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    if (e.target.checked) onChange([...arr, opt.value]);
                    else onChange(arr.filter((v) => v !== opt.value));
                  }}
                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  const inputTypeMap = {
    email: "email",
    phone: "tel",
    number: "number",
    date: "date",
  };

  return (
    <label className="flex flex-col">
      {labelEl}
      <input
        type={inputTypeMap[type] || "text"}
        placeholder={field.placeholder || "Your answer"}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
      />
    </label>
  );
}

export function LivePreviewCard({ form, fields, formStyle, formSettings, previewDevice }) {
  const [values, setValues] = useState({});

  const setVal = (key, val) => setValues((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const missing = fields.filter((f) => {
      if (!f.required) return false;
      const v = values[f.nameKey];
      return Array.isArray(v) ? v.length === 0 : !v;
    });
    if (missing.length > 0) {
      alert(`Please fill required: ${missing.map((m) => m.label).join(", ")}`);
      return;
    }
    alert("Looks good! This is a live preview.");
  };

  return (
    <div
      className={`w-full shrink-0 overflow-hidden transition-all duration-surface-enter ${
        previewDevice === "mobile" ? "max-w-xs" : ""
      }`}
      style={{
        backgroundColor: formStyle.background_color || "#ffffff",
        borderRadius: formStyle.border_radius || "12px",
        boxShadow: formStyle.box_shadow || "0 1px 3px rgba(15, 23, 42, 0.06)",
        border: `1px solid ${formStyle.border_color || "#e2e8f0"}`,
      }}
    >
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: form.theme?.brand || "#1A56DB" }}
      />

      <form onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
          <h4
            className="font-headline text-title-lg"
            style={{
              color: formStyle.title_color || "#0F172A",
              textAlign: formStyle.title_align || "left",
            }}
          >
            {form.name || "Untitled form"}
          </h4>
          {form.description ? (
            <p
              className="font-body text-body-sm whitespace-pre-wrap break-words"
              style={{
                color: formStyle.description_color || "#475569",
                textAlign: formStyle.description_align || "left",
              }}
            >
              {form.description}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-gutter-md">
          {fields.map((field) => (
            <PreviewFieldInput
              key={field.id}
              field={field}
              value={values[field.nameKey]}
              onChange={(val) => setVal(field.nameKey, val)}
              fieldLabelColor={formStyle.Field_Color}
            />
          ))}
        </div>

        <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            onClick={() => setValues({})}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-body text-label-lg hover:bg-light-surface-container-low transition-colors"
          >
            Clear
          </button>

          {formSettings?.show_cancel_button && (
            <button
              type="button"
              onClick={() => alert("Cancel clicked (preview)")}
              className="px-gutter-md py-gutter-sm rounded bg-error-container text-on-error-container font-body text-label-lg"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-navy-button transition-colors"
          >
            Submit Inquiry
          </button>
        </div>
      </form>
    </div>
  );
}

export default function LivePreviewPane({
  form,
  fields,
  formStyle,
  formSettings,
  previewDevice,
  showPreviewModal,
  onClosePreviewModal,
}) {
  return (
    <>
      <aside className="lg:col-span-3 bg-light-surface border-l border-light-outline-variant flex flex-col min-w-0 min-h-0 overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between shrink-0">
          <div className="flex items-center gap-gutter-sm">
            <Eye className="w-4 h-4 text-light-primary" />
            <h3 className="font-body text-title-md text-light-on-surface">Live Preview</h3>
          </div>
          <span className="font-body text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface-variant">
            {previewDevice === "mobile" ? "Mobile View" : "CRM Theme"}
          </span>
        </div>

        <div className="p-gutter-lg bg-light-surface-container flex-1 min-h-0 overflow-y-auto crm-scroll flex flex-col items-center">
          <LivePreviewCard
            form={form}
            fields={fields}
            formStyle={formStyle}
            formSettings={formSettings}
            previewDevice={previewDevice}
          />
        </div>
      </aside>

      {/* Expanded Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-light-surface-container rounded-md w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl border border-light-outline-variant">
            <div className="bg-light-surface px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-light-primary" />
                <span className="font-headline text-title-md text-light-on-surface">
                  Form Preview
                </span>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={onClosePreviewModal}
                className="p-1 rounded hover:bg-light-surface-container text-light-on-surface-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-gutter-xl overflow-y-auto crm-scroll flex justify-center">
              <LivePreviewCard
                form={form}
                fields={fields}
                formStyle={formStyle}
                formSettings={formSettings}
                previewDevice={previewDevice}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
