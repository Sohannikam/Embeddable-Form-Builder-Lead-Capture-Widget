import React from "react";
import {
  CheckSquare,
  Code2,
  Download,
  Eye,
  Monitor,
  Palette,
  Plus,
  Redo2,
  SlidersHorizontal,
  Smartphone,
  Undo2,
} from "lucide-react";

export default function BuilderToolbar({
  formId,
  form,
  formsList,
  formUsage,
  isDirty,
  isSaving,
  canUndo,
  canRedo,
  previewDevice,
  onSelectForm,
  onNameChange,
  onNewForm,
  onTogglePreviewModal,
  onSaveClick,
  onSaveAsClick,
  onOpenSettings,
  onOpenStyle,
  onOpenSuccessModal,
  onExportJson,
  onOpenEmbedModal,
  onUndo,
  onRedo,
  onChangePreviewDevice,
}) {
  return (
    <>
      {/* Primary Form Builder Toolbar */}
      <header className="bg-light-surface border-b border-light-outline-variant px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md shrink-0">
        <div className="flex flex-wrap items-center gap-gutter-md min-w-0">
          <select
            aria-label="Select form"
            className="rounded bg-light-surface border border-light-outline text-body-sm font-body text-light-on-surface pr-8 pl-gutter-md py-gutter-xs max-w-[220px] truncate focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            value={formId || ""}
            onChange={onSelectForm}
          >
            <option value="" disabled>
              {formId ? "Select a form..." : "New Unsaved Form"}
            </option>
            {formsList.map((item) => (
              <option key={item.formId} value={item.formId}>
                {item.name || item.formId}
                {item.isUsedOnWebsite ? " (Live)" : ""}
              </option>
            ))}
          </select>

          <input
            aria-label="Form name"
            className="font-headline text-title-lg text-light-on-surface bg-transparent border-b border-transparent hover:border-light-outline focus:border-light-primary outline-none min-w-[140px] max-w-[260px] px-1 py-0.5 transition-colors duration-state-change"
            value={form.name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Untitled form"
          />

          <div className="flex items-center gap-gutter-xs">
            <span
              className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm capitalize ${
                form.status === "active"
                  ? "bg-success-container text-on-success-container"
                  : "bg-light-surface-container text-light-on-surface-variant"
              }`}
            >
              {form.status || "active"}
            </span>

            {formUsage.isUsedOnWebsite && (
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-body text-label-sm">
                Used on website
              </span>
            )}

            {isDirty && (
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-info-container text-on-info-container font-body text-label-sm">
                Unsaved
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onNewForm}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <Plus className="w-4 h-4 text-light-on-surface-variant" />
            <span>New Form</span>
          </button>

          <button
            type="button"
            onClick={onTogglePreviewModal}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <Eye className="w-4 h-4 text-light-on-surface-variant" />
            <span>Preview</span>
          </button>

          {formId && (
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveAsClick}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-navy-button text-on-navy-button font-body text-label-lg hover:bg-navy-shell disabled:opacity-50 transition-colors duration-state-change"
            >
              <span>Save As</span>
            </button>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveClick}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-navy-button disabled:opacity-50 transition-colors duration-state-change"
          >
            <span>{isSaving ? "Saving..." : "Save Form"}</span>
          </button>
        </div>
      </header>

      {/* Secondary Utility Bar */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant px-gutter-xl py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md shrink-0">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md transition-colors duration-state-change"
          >
            <SlidersHorizontal className="w-4 h-4 text-light-on-surface-variant" />
            <span>Form Settings</span>
          </button>

          <button
            type="button"
            onClick={onOpenStyle}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md transition-colors duration-state-change"
          >
            <Palette className="w-4 h-4 text-light-on-surface-variant" />
            <span>Form Style</span>
          </button>

          <button
            type="button"
            onClick={onOpenSuccessModal}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md transition-colors duration-state-change"
          >
            <CheckSquare className="w-4 h-4 text-light-on-surface-variant" />
            <span>Edit Success Message</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md transition-colors duration-state-change"
          >
            <Download className="w-4 h-4 text-light-on-surface-variant" />
            <span>Export JSON</span>
          </button>

          {formId && (
            <button
              type="button"
              onClick={onOpenEmbedModal}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 min-h-[38px] rounded bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md transition-colors duration-state-change"
            >
              <Code2 className="w-4 h-4 text-light-on-surface-variant" />
              <span>Embed Code</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs border-r border-light-outline-variant pr-gutter-sm">
            <button
              type="button"
              aria-label="Undo"
              title="Undo"
              disabled={!canUndo}
              onClick={onUndo}
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-40 transition-colors duration-state-change"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Redo"
              title="Redo"
              disabled={!canRedo}
              onClick={onRedo}
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-40 transition-colors duration-state-change"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-gutter-xs bg-light-surface border border-light-outline-variant rounded p-gutter-xs">
            <button
              type="button"
              aria-label="Desktop preview"
              title="Desktop preview"
              onClick={() => onChangePreviewDevice("desktop")}
              className={`w-7 h-7 rounded flex items-center justify-center transition-colors duration-state-change ${
                previewDevice === "desktop"
                  ? "bg-info-container text-light-primary"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Mobile preview"
              title="Mobile preview"
              onClick={() => onChangePreviewDevice("mobile")}
              className={`w-7 h-7 rounded flex items-center justify-center transition-colors duration-state-change ${
                previewDevice === "mobile"
                  ? "bg-info-container text-light-primary"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
