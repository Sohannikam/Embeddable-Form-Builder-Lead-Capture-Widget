export default function SaveConfirmModal({
  open,
  mode,
  formName,
  formUsage,
  saveAsName = "",
  onSaveAsNameChange,
  saving = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const isOverwriteWarning = mode === "overwrite";
  const trimmedSaveAsName = saveAsName.trim();
  const canConfirm = isOverwriteWarning || trimmedSaveAsName.length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canConfirm || saving) return;
    onConfirm?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-light-surface border border-light-outline-variant rounded-md w-full max-w-md p-gutter-xl shadow-xl"
      >
        <h3 className="font-headline text-title-lg text-light-on-surface mb-2">
          {isOverwriteWarning ? "Update Live Embedded Form?" : "Save as New Form"}
        </h3>

        {isOverwriteWarning ? (
          <div className="text-body-sm text-light-on-surface-variant space-y-2 mb-5">
            <p>
              The form <span className="font-semibold text-light-on-surface">{formName || "Untitled form"}</span> is
              currently used on a website or page. Saving changes will immediately update the live
              embedded form.
            </p>
            {(formUsage?.lastEmbeddedUrl || formUsage?.submissionCount > 0) && (
              <div className="bg-warning-container border border-warning/30 rounded p-3 text-body-sm text-on-warning-container space-y-1">
                {formUsage?.lastEmbeddedUrl && (
                  <div className="truncate" title={formUsage.lastEmbeddedUrl}>
                    Last seen at: <span className="font-semibold">{formUsage.lastEmbeddedUrl}</span>
                  </div>
                )}
                {formUsage?.submissionCount > 0 && (
                  <div>
                    Submissions recorded: <span className="font-semibold tabular-nums">{formUsage.submissionCount}</span>
                  </div>
                )}
              </div>
            )}
            <p>Are you sure you want to save changes to this form?</p>
          </div>
        ) : (
          <div className="text-body-sm text-light-on-surface-variant space-y-3 mb-5">
            <p>
              This form will be saved as a new form. Your currently selected form will remain unchanged.
            </p>
            <div>
              <label
                htmlFor="save-as-form-name"
                className="block text-label-md text-light-on-surface mb-1"
              >
                New Form Name <span className="text-error">*</span>
              </label>
              <input
                id="save-as-form-name"
                type="text"
                autoFocus
                maxLength={255}
                value={saveAsName}
                onChange={(e) => onSaveAsNameChange?.(e.target.value)}
                placeholder="Enter new form name"
                className="w-full border border-light-outline rounded px-3 py-2 text-body-sm text-light-on-surface outline-none focus:ring-1 focus:ring-light-primary focus:border-light-primary"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-label-lg text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || !canConfirm}
            className={`px-gutter-lg py-gutter-sm rounded text-label-lg disabled:opacity-50 transition-colors ${
              isOverwriteWarning
                ? "bg-warning text-on-warning hover:opacity-90"
                : "bg-light-primary text-light-on-primary hover:bg-navy-button"
            }`}
          >
            {saving ? "Saving..." : isOverwriteWarning ? "Yes, Save Changes" : "Yes"}
          </button>
        </div>
      </form>
    </div>
  );
}
