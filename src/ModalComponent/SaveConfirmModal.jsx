export default function SaveConfirmModal({
  open,
  mode,
  formName,
  formUsage,
  saving = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const isOverwriteWarning = mode === "overwrite";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {isOverwriteWarning ? "Update Live Embedded Form?" : "Save as New Form"}
        </h3>

        {isOverwriteWarning ? (
          <div className="text-sm text-gray-600 space-y-2 mb-5">
            <p>
              The form <span className="font-medium text-gray-900">{formName || "Untitled form"}</span> is
              currently used on a website or page. Saving changes will immediately update the live
              embedded form.
            </p>
            {(formUsage?.lastEmbeddedUrl || formUsage?.submissionCount > 0) && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 space-y-1">
                {formUsage?.lastEmbeddedUrl && (
                  <div className="truncate" title={formUsage.lastEmbeddedUrl}>
                    Last seen at: <span className="font-medium">{formUsage.lastEmbeddedUrl}</span>
                  </div>
                )}
                {formUsage?.submissionCount > 0 && (
                  <div>
                    Submissions recorded: <span className="font-medium">{formUsage.submissionCount}</span>
                  </div>
                )}
              </div>
            )}
            <p>Are you sure you want to save changes to this form?</p>
          </div>
        ) : (
          <p className="text-sm text-gray-600 mb-5">
            This form will be saved as a new form. Your currently selected form will remain unchanged.
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-sm text-white disabled:opacity-50 ${
              isOverwriteWarning
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {saving ? "Saving..." : isOverwriteWarning ? "Yes, Save Changes" : "Yes"}
          </button>
        </div>
      </div>
    </div>
  );
}
