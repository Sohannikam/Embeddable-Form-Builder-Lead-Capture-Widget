import React, { useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, Copy, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";

const uid = (p = "opt") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return children({ setNodeRef, style, attributes, listeners });
}

function ReadOnlyFieldPreview({ field }) {
  const type = (field.type || "short_text").toLowerCase();

  if (type === "long_text") {
    return (
      <textarea
        rows={2}
        readOnly
        placeholder={field.placeholder || "Your answer"}
        className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface-variant resize-none outline-none"
      />
    );
  }

  if (type === "dropdown") {
    return (
      <select
        disabled
        value=""
        className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface-variant"
      >
        <option value="">{field.placeholder || "Select..."}</option>
        {(field.options || []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  if (type === "radio" || type === "checkbox") {
    const opts = field.options || [];
    if (opts.length === 0) {
      return (
        <div className="text-body-sm text-light-on-surface-variant italic">
          No options configured yet
        </div>
      );
    }
    return (
      <div className="flex flex-wrap gap-3">
        {opts.map((opt) => (
          <label
            key={opt.value}
            className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant"
          >
            <input type={type} disabled className="border-light-outline" />
            <span>{opt.label}</span>
          </label>
        ))}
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
    <input
      type={inputTypeMap[type] || "text"}
      readOnly
      value=""
      placeholder={field.placeholder || "Your answer"}
      className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface-variant outline-none"
    />
  );
}

function InlineFieldProperties({ field, onChange }) {
  const canHaveOptions = ["radio", "checkbox", "dropdown"].includes(field.type);

  const handleOptionChange = (idx, patch) => {
    const options = [...(field.options || [])];
    options[idx] = { ...options[idx], ...patch };
    onChange({ ...field, options });
  };

  const addOption = () => {
    onChange({
      ...field,
      options: [...(field.options || []), { label: "Option", value: uid("opt") }],
    });
  };

  const removeOption = (idx) => {
    onChange({
      ...field,
      options: (field.options || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div
      className="mt-gutter-xs pt-gutter-md border-t border-light-outline-variant space-y-3"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <div>
          <label className="block text-label-md text-light-on-surface-variant mb-1">
            Label
          </label>
          <input
            type="text"
            value={field.label || ""}
            onChange={(e) => onChange({ ...field, label: e.target.value })}
            className="w-full rounded border border-light-outline px-2.5 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
        </div>

        <div>
          <label className="block text-label-md text-light-on-surface-variant mb-1">
            Placeholder
          </label>
          <input
            type="text"
            value={field.placeholder || ""}
            onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
            placeholder="Optional hint..."
            className="w-full rounded border border-light-outline px-2.5 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-label-md text-light-on-surface-variant mb-1">
          Name Key
        </label>
        <input
          type="text"
          value={field.nameKey || ""}
          onChange={(e) => onChange({ ...field, nameKey: e.target.value })}
          className="w-full rounded border border-light-outline px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface bg-light-surface-container-low focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        />
      </div>

      {field.type === "number" && (
        <div className="grid grid-cols-2 gap-gutter-sm">
          <div>
            <label className="block text-label-md text-light-on-surface-variant mb-1">
              Min
            </label>
            <input
              type="number"
              value={field.min ?? ""}
              onChange={(e) =>
                onChange({
                  ...field,
                  min: e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
              className="w-full rounded border border-light-outline px-2.5 py-1.5 text-body-sm"
            />
          </div>
          <div>
            <label className="block text-label-md text-light-on-surface-variant mb-1">
              Max
            </label>
            <input
              type="number"
              value={field.max ?? ""}
              onChange={(e) =>
                onChange({
                  ...field,
                  max: e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
              className="w-full rounded border border-light-outline px-2.5 py-1.5 text-body-sm"
            />
          </div>
        </div>
      )}

      {canHaveOptions && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-label-md text-light-on-surface-variant">Options</span>
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1 text-label-md text-light-primary hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add option
            </button>
          </div>
          <div className="space-y-1.5">
            {(field.options || []).map((opt, idx) => (
              <div key={`${opt.value}-${idx}`} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={opt.label ?? ""}
                  onChange={(e) => handleOptionChange(idx, { label: e.target.value })}
                  placeholder="Label"
                  className="flex-1 rounded border border-light-outline px-2 py-1 text-body-sm"
                />
                <input
                  type="text"
                  value={opt.value ?? ""}
                  onChange={(e) => handleOptionChange(idx, { value: e.target.value })}
                  placeholder="Value"
                  className="w-32 rounded border border-light-outline px-2 py-1 font-mono text-mono-sm"
                />
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  aria-label="Remove option"
                  className="p-1 rounded text-light-on-surface-variant hover:text-error hover:bg-error-container"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldCard({
  field,
  selected,
  onSelect,
  onDuplicate,
  onDelete,
  onPatchField,
  dragHandle,
}) {
  return (
    <article
      onClick={onSelect}
      className={`w-full max-w-3xl mx-auto bg-light-surface rounded-md p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-state-change cursor-pointer ${
        selected
          ? "border-2 border-light-primary shadow-sm"
          : "border border-light-outline-variant hover:border-light-outline"
      }`}
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div
          className="flex items-center gap-gutter-sm cursor-grab active:cursor-grabbing"
          {...dragHandle.attributes}
          {...dragHandle.listeners}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4 text-light-on-surface-variant" />
          <span
            className={`font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded uppercase ${
              selected
                ? "bg-info-container text-on-info-container"
                : "bg-light-surface-container text-light-on-surface-variant"
            }`}
          >
            {field.type}
          </span>
        </div>

        <div className="flex items-center gap-gutter-md">
          <label
            className="inline-flex items-center gap-gutter-xs cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={!!field.required}
              onChange={(e) => onPatchField({ id: field.id, required: e.target.checked })}
              className="rounded border-light-outline text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-label-md text-light-on-surface-variant">
              Required
            </span>
          </label>

          <button
            type="button"
            aria-label="Duplicate field"
            title="Duplicate field"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(field.id);
            }}
            className="text-light-on-surface-variant hover:text-light-on-surface transition-colors"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-label="Delete field"
            title="Delete field"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(field.id);
            }}
            className="text-light-on-surface-variant hover:text-error transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-gutter-xs">
        <label className="font-body text-label-lg text-light-on-surface">
          {field.label || field.nameKey}
          {field.required && <span className="text-error ml-1">*</span>}
        </label>
        <ReadOnlyFieldPreview field={field} />
      </div>

      {selected && <InlineFieldProperties field={field} onChange={onPatchField} />}
    </article>
  );
}

export default function FormCanvas({
  form,
  fields,
  selectedId,
  onSelectField,
  onChangeFormMeta,
  onAddQuickField,
  onDuplicateField,
  onDeleteField,
  onPatchField,
  onDragEnd,
}) {
  const [editingHeader, setEditingHeader] = useState(false);
  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  return (
    <section className="lg:col-span-6 bg-light-surface-container-low p-gutter-xl flex flex-col gap-gutter-lg min-w-0 min-h-0 overflow-y-auto crm-scroll">
      {/* Form Header Card */}
      <article className="w-full max-w-3xl mx-auto bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex items-start justify-between gap-gutter-md">
        {editingHeader ? (
          <div className="flex-1 flex flex-col gap-gutter-sm">
            <input
              type="text"
              value={form.name}
              onChange={(e) => onChangeFormMeta({ name: e.target.value })}
              placeholder="Form title"
              className="font-headline text-headline-md text-light-on-surface border border-light-outline rounded px-2.5 py-1.5 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => onChangeFormMeta({ description: e.target.value })}
              placeholder="Add form description..."
              className="font-body text-body-sm text-light-on-surface-variant border border-light-outline rounded px-2.5 py-1.5 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary resize-none"
            />
          </div>
        ) : (
          <div
            className="flex flex-col gap-gutter-xs flex-1 cursor-pointer"
            onClick={() => setEditingHeader(true)}
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {form.name || "Untitled form"}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant whitespace-pre-wrap">
              {form.description || "Click edit to add a description for this form."}
            </p>
          </div>
        )}

        <button
          type="button"
          aria-label={editingHeader ? "Done editing title" : "Edit form title and description"}
          onClick={() => setEditingHeader((v) => !v)}
          className="w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface flex items-center justify-center shrink-0 transition-colors"
        >
          {editingHeader ? <Check className="w-4 h-4 text-light-primary" /> : <Pencil className="w-4 h-4" />}
        </button>
      </article>

      {/* Canvas Field Blocks */}
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-gutter-md">
            {fields.map((field) => (
              <SortableItem key={field.id} id={field.id}>
                {({ setNodeRef, style, attributes, listeners }) => (
                  <div ref={setNodeRef} style={style}>
                    <FieldCard
                      field={field}
                      selected={selectedId === field.id}
                      onSelect={() => onSelectField(field.id)}
                      onDuplicate={onDuplicateField}
                      onDelete={onDeleteField}
                      onPatchField={onPatchField}
                      dragHandle={{ attributes, listeners }}
                    />
                  </div>
                )}
              </SortableItem>
            ))}
          </div>
        </SortableContext>
        <DragOverlay />
      </DndContext>

      {fields.length === 0 && (
        <div className="rounded-md border border-dashed border-light-outline bg-light-surface p-8 text-center text-body-sm text-light-on-surface-variant">
          Click a field in the left panel or use <strong>Add question</strong> below to start building your form.
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={onAddQuickField}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:border-light-primary hover:bg-info-container transition-colors duration-state-change"
        >
          <Plus className="w-4 h-4 text-light-primary" />
          <span>Add question</span>
        </button>
      </div>
    </section>
  );
}
