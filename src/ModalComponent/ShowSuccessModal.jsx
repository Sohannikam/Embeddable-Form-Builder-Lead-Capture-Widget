export default function ShowSuccessModal({
  open,
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  onClose,
  onSave,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-light-surface w-full max-w-md rounded-md border border-light-outline-variant shadow-xl p-gutter-xl">
        <h2 className="font-headline text-title-lg text-light-on-surface mb-4">
          Success Message Settings
        </h2>

        <div className="mb-4">
          <label className="block text-label-lg text-light-on-surface mb-1">
            Success Title
          </label>
          <input
            type="text"
            className="w-full border border-light-outline rounded px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Form submitted successfully"
          />
        </div>

        <div className="mb-4">
          <label className="block text-label-lg text-light-on-surface mb-1">
            Success Description
          </label>
          <textarea
            className="w-full border border-light-outline rounded px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            rows={4}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Thank you for contacting us. We will get back to you shortly."
          />
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button
            type="button"
            className="px-gutter-md py-gutter-sm border border-light-outline-variant rounded text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded text-label-lg hover:bg-navy-button transition-colors"
            onClick={onSave}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
