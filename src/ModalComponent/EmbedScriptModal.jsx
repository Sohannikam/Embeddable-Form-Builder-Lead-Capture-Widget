import { Check, Copy } from "lucide-react";

export default function EmbedScriptModal({
  open,
  embedScript,
  onClose,
  onCopy,
  copied,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-light-surface rounded-md border border-light-outline-variant w-full max-w-lg p-gutter-xl shadow-xl">
        <h2 className="font-headline text-title-lg text-light-on-surface mb-1">
          Embed Your Form
        </h2>
        <p className="text-body-sm text-light-on-surface-variant mb-3">
          Paste this snippet into any website HTML page to render your form.
        </p>

        <pre className="bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-on-surface p-3 rounded overflow-x-auto">
          <code>{embedScript}</code>
        </pre>

        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm border border-light-outline-variant rounded text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            Close
          </button>

          <button
            type="button"
            onClick={onCopy}
            disabled={copied}
            className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded text-label-lg hover:bg-navy-button disabled:opacity-70 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied" : "Copy Embed Code"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
