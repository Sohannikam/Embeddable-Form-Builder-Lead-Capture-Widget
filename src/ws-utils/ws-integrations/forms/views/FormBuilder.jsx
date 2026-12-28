import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMBED_SCRIPT_URL, LOCAL_FORM_API } from "@config/config";
import { nanoid } from "nanoid";
import { arrayMove } from "@dnd-kit/sortable";
import EmbedScriptModal from "@modals/EmbedScriptModal";
import ShowSuccessModal from "@modals/ShowSuccessModal";
import FormSettingsModal from "@modals/FormSettingsModal";
import FormStyleModal from "@modals/FormStyleModal";
import SaveConfirmModal from "@modals/SaveConfirmModal";
import { useFormBuilder } from "@context/FormBuilderContext";
import { useFormId } from "@hooks/useFromId";
import { EMPTY_FORM_USAGE, useHydratedValue } from "@hooks/useHydratedValue";
import {
  fetchDropdownOptionsApi,
  fetchFormsListApi,
  fetchMenuDefinitions,
  saveFormDefinitionApi,
} from "@api/allApi";
import BuilderToolbar from "../components/BuilderToolbar";
import FieldsPaletteSidebar from "../components/FieldsPaletteSidebar";
import FormCanvas from "../components/FormCanvas";
import LivePreviewPane from "../components/LivePreviewPane";

const BASIC_FIELD_TYPES = [
  { type: "short_text", label: "Short Text" },
  { type: "long_text", label: "Long Text" },
  { type: "email", label: "Email" },
  { type: "phone", label: "Phone" },
  { type: "number", label: "Number" },
  { type: "date", label: "Date" },
  { type: "radio", label: "Radio" },
  { type: "checkbox", label: "Checkbox" },
  { type: "dropdown", label: "Dropdown" },
];

const DEFAULT_FORM_SETTINGS = {
  display_mode: "inline",
  delay_ms: 0,
  popup_trigger: "delay",
  slide_position: "bottom-right",
  scroll_percent: 50,
  background_color: "#ffffff",
  border_radius: "12px",
  box_shadow: "0 4px 12px rgba(0,0,0,0.08)",
  title_color: "#0F172A",
  description_color: "#475569",
  Field_Color: "#0F172A",
  title_align: "left",
  description_align: "left",
  border_color: "#E2E8F0",
  show_cancel_button: null,
  enable_recaptcha: true,
  reshow_delay_value: 0,
  reshow_delay_unit: "seconds",
  reshow_delay_ms: 0,
  success_title: "Thank You",
  success_description: "",
  is_lead_form: 0,
};

const DEFAULT_FORM_STYLE = {
  background_color: "#ffffff",
  border_radius: "12px",
  box_shadow: "0 4px 12px rgba(0,0,0,0.08)",
  border_color: "#E2E8F0",
  title_color: "#0F172A",
  description_color: "#475569",
  title_align: "left",
  description_align: "left",
  Field_Color: "#0F172A",
};

const STYLE_SETTING_KEYS = new Set([
  "background_color",
  "border_radius",
  "box_shadow",
  "border_color",
  "title_color",
  "description_color",
  "title_align",
  "description_align",
  "Field_Color",
]);

const uid = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

function generateNameKey(label, taken = new Set()) {
  let base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
  if (!base) base = "q";
  let k = base;
  let i = 1;
  while (taken.has(k)) k = `${base}_${i++}`;
  return k;
}

export default function FormBuilder() {
  const { formId, setFormId, isNewForm, setIsNewForm } = useFormId();

  const {
    form,
    setForm,
    fields,
    setFields,
    formSettings,
    setFormSettings,
    formStyle,
    setFormStyle,
    patchField,
  } = useFormBuilder();

  const [showFormStyle, setShowFormStyle] = useState(false);
  const [styleSnapshot, setStyleSnapshot] = useState(null);
  const [copybtn, setCopybtn] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tempSuccessTitle, setTempSuccessTitle] = useState(formSettings.success_title || "");
  const [tempSuccessDescription, setTempSuccessDescription] = useState(
    formSettings.success_description || "",
  );

  const [definitionFields, setDefinitionFields] = useState([]);
  const [formsList, setFormsList] = useState([]);
  const [formUsage, setFormUsage] = useState(EMPTY_FORM_USAGE);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ open: false, mode: null });
  const [saveAsName, setSaveAsName] = useState("");
  const skipNextDirtyRef = useRef(true);

  const [selectedId, setSelectedId] = useState(null);
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [embedScript, setEmbedScript] = useState("");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const nameKeys = useMemo(() => new Set(fields.map((f) => f.nameKey)), [fields]);

  const pushUndoSnapshot = useCallback((currentFields) => {
    setUndoStack((prev) => [...prev.slice(-29), currentFields]);
    setRedoStack([]);
  }, []);

  const refreshFormsList = useCallback(async () => {
    try {
      const response = await fetchFormsListApi(1, 100);
      if (response?.success && Array.isArray(response?.data?.items)) {
        setFormsList(response.data.items);
      }
    } catch (err) {
      console.error("Failed to fetch forms list", err);
    }
  }, []);

  const handleFormHydrated = useCallback(() => {
    skipNextDirtyRef.current = true;
    setIsDirty(false);
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  useHydratedValue({
    formId,
    setFormId,
    setForm,
    setFields,
    setFormSettings,
    setFormStyle,
    setFormUsage,
    setSelectedId,
    onHydrated: handleFormHydrated,
  });

  useEffect(() => {
    refreshFormsList();
  }, [refreshFormsList]);

  useEffect(() => {
    async function loadDefinitions() {
      try {
        const response = await fetchMenuDefinitions(92);
        if (!response?.data) return;

        const removeList = [
          "customer_id",
          "record_index",
          "company_id",
          "record_type",
          "password",
          "is_password_update",
          "last_activity_type",
          "latitude",
          "longitude",
          "modified_by",
          "modified_date",
          "one_drive_folder",
          "last_activity_date",
          "branch_id",
          "status",
          "created_date",
          "created_by",
          "user_name",
          "type",
          "stages",
          "lead_priority",
          "assignee",
          "additional_contacts",
          "customer_portal_access",
          "follow_up_date",
          "customer_image",
        ];

        setDefinitionFields(response.data.filter((f) => !removeList.includes(f.Field)));
      } catch (err) {
        console.error(err);
      }
    }

    loadDefinitions();
  }, []);

  const convertedFieldTypes = useMemo(() => {
    if (!definitionFields.length) return [];

    return definitionFields.map((f) => {
      let fieldType = "short_text";
      const dropdownFields = ["lead_source", "stages", "lead_priority", "enquiry_for", "assignee"];

      if (dropdownFields.includes(f.Field)) {
        fieldType = "dropdown";
      } else if (f.Type.startsWith("varchar")) {
        fieldType = "short_text";
      } else if (f.Type.startsWith("text")) {
        fieldType = "long_text";
      } else if (f.Type.startsWith("int")) {
        fieldType = ["pan_number"].includes(f.Field) ? "short_text" : "number";
      } else if (f.Type === "date") {
        fieldType = "date";
      } else if (f.Type.includes("enum")) {
        const enumValues = f.Type.match(/'([^']+)'/g)?.map((v) => v.replace(/'/g, ""));
        return {
          type: "radio",
          label: f.Field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          name: f.Field,
          options:
            enumValues?.map((v) => ({
              label: v.charAt(0).toUpperCase() + v.slice(1),
              value: v,
            })) || [],
        };
      }

      return {
        type: fieldType,
        label: f.Field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        name: f.Field,
      };
    });
  }, [definitionFields]);

  const toMs = (value, unit) => {
    const v = Number(value) || 0;
    if (unit === "seconds") return v * 1000;
    if (unit === "minutes") return v * 60 * 1000;
    if (unit === "hours") return v * 60 * 60 * 1000;
    return 0;
  };

  function createNewForm() {
    if (isDirty && !window.confirm("You have unsaved changes. Create a new blank form anyway?")) {
      return;
    }
    localStorage.removeItem("formId");
    localStorage.setItem("forceNewForm", "true");
    skipNextDirtyRef.current = true;
    setIsDirty(false);
    setUndoStack([]);
    setRedoStack([]);
    setFormId(null);
    setIsNewForm(true);
    setSelectedId(null);
    setFormUsage(EMPTY_FORM_USAGE);
    setForm({
      formId: null,
      companyId: null,
      name: "Untitled form",
      description: "",
      status: "active",
      settings: {
        acceptResponses: true,
        captcha: false,
        domainAllowlist: [],
      },
      theme: { brand: "#1A56DB" },
    });
    setFields([]);
    setFormSettings(DEFAULT_FORM_SETTINGS);
    setFormStyle(DEFAULT_FORM_STYLE);
  }

  function handleSelectSavedForm(e) {
    const nextFormId = e.target.value;
    if (!nextFormId || nextFormId === formId) return;

    if (isDirty && !window.confirm("You have unsaved changes. Switch to another form anyway?")) {
      return;
    }

    localStorage.removeItem("forceNewForm");
    localStorage.setItem("formId", nextFormId);
    setIsNewForm(false);
    setSelectedId(null);
    setFormId(nextFormId);
  }

  const handleAddField = (type, fieldName) => {
    pushUndoSnapshot(fields);

    const label = fieldName
      ? fieldName.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : BASIC_FIELD_TYPES.find((t) => t.type === type)?.label || "Field";

    let rawKey = fieldName || generateNameKey(label, nameKeys);
    if (rawKey === "stages") rawKey = "lead_stages";
    if (rawKey === "enquiry_for") rawKey = "enquiry_list";

    const key = rawKey;
    const base = {
      id: uid("fld"),
      type,
      label,
      nameKey: key,
      required: false,
      sort: fields.length,
    };

    const matched = convertedFieldTypes.find((t) => t.name === key);
    if (matched && matched.type === "radio") {
      base.options = matched.options;
    } else if (["dropdown", "radio", "checkbox"].includes(type)) {
      const apiFields = ["lead_source", "lead_stages", "lead_priority", "enquiry_list", "assignee"];
      if (type === "dropdown" && apiFields.includes(key)) {
        base.options = [];
        fetchDropdownOptionsApi(key).then((opts) => {
          setFields((prev) =>
            prev.map((f) => (f.id === base.id ? { ...f, options: opts } : f)),
          );
        });
      } else {
        base.options = [
          { label: "Option 1", value: "opt1" },
          { label: "Option 2", value: "opt2" },
        ];
      }
    }

    setFields((s) => [...s, base]);
    setSelectedId(base.id);
  };

  const duplicateField = (id) => {
    pushUndoSnapshot(fields);
    setFields((s) => {
      const idx = s.findIndex((f) => f.id === id);
      if (idx === -1) return s;
      const f = s[idx];
      const dup = {
        ...f,
        id: uid("fld"),
        label: `${f.label} (copy)`,
        nameKey: generateNameKey(`${f.nameKey}_copy`, nameKeys),
        sort: f.sort + 0.01,
      };
      const next = [...s.slice(0, idx + 1), dup, ...s.slice(idx + 1)];
      setSelectedId(dup.id);
      return next.map((x, i) => ({ ...x, sort: i }));
    });
  };

  const deleteField = (id) => {
    pushUndoSnapshot(fields);
    setFields((s) => s.filter((f) => f.id !== id).map((x, i) => ({ ...x, sort: i })));
    if (selectedId === id) setSelectedId(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    pushUndoSnapshot(fields);
    setFields((s) => {
      const ids = s.map((f) => f.id);
      const oldIndex = ids.indexOf(active.id);
      const newIndex = ids.indexOf(over.id);
      const arr = arrayMove(s, oldIndex, newIndex);
      return arr.map((x, i) => ({ ...x, sort: i }));
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, fields]);
    setUndoStack((u) => u.slice(0, -1));
    setFields(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, fields]);
    setRedoStack((r) => r.slice(0, -1));
    setFields(next);
  };

  const compiled = useMemo(
    () => ({
      theme: form.theme,
      settings: formSettings,
      fields: fields
        .slice()
        .sort((a, b) => a.sort - b.sort)
        .map((f) => ({
          id: f.id,
          type: f.type,
          label: f.label,
          nameKey: f.nameKey,
          placeholder: f.placeholder,
          required: !!f.required,
          options: f.options || undefined,
          min: f.min,
          max: f.max,
        })),
    }),
    [form, fields, formSettings],
  );

  useEffect(() => {
    localStorage.setItem("json", JSON.stringify(compiled, null, 2));
    if (skipNextDirtyRef.current) {
      skipNextDirtyRef.current = false;
      setIsDirty(false);
    } else {
      setIsDirty(true);
    }
  }, [compiled, form.name, form.description]);

  const applyDraftSettings = (patch) => {
    setFormSettings((prev) => ({ ...prev, ...patch }));

    const stylePatch = {};
    for (const [key, val] of Object.entries(patch)) {
      if (STYLE_SETTING_KEYS.has(key)) {
        stylePatch[key] = val;
      }
    }
    if (Object.keys(stylePatch).length > 0) {
      setFormStyle((prev) => ({ ...prev, ...stylePatch }));
    }
  };

  const handlePopupTriggerChange = (newTrigger) => {
    if (newTrigger === "delay") {
      applyDraftSettings({
        popup_trigger: "delay",
        scroll_percent: 50,
      });
    }
    if (newTrigger === "scroll") {
      applyDraftSettings({
        popup_trigger: "scroll",
        delay_sec: null,
        delay_ms: 2000,
      });
    }
  };

  const handleDisplayModeChange = (mode) => {
    const update = { display_mode: mode };
    if (mode !== "popup") {
      update.popup_trigger = null;
      update.delay_ms = 0;
    }
    applyDraftSettings(update);
  };

  const handleSaveSuccessMessage = () => {
    applyDraftSettings({
      success_title: tempSuccessTitle,
      success_description: tempSuccessDescription,
    });
    setShowSuccessModal(false);
  };

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(compiled, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(form.name || "form").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  function showEmbedScriptModal(targetFormId) {
    setEmbedScript(
      `<script src="${EMBED_SCRIPT_URL}" data-form-id="${targetFormId}" data-api-url="${LOCAL_FORM_API}"></script>`,
    );
    setShowEmbedModal(true);
  }

  const commitSaveForm = async ({ asNew = false, customName } = {}) => {
    const finalName = (asNew ? customName : form.name)?.trim();
    if (!finalName) {
      alert("Please enter a form name");
      return;
    }

    setIsSaving(true);
    try {
      const creatingNew = asNew || !formId;
      const targetId = creatingNew ? nanoid(16) : formId;

      await saveFormDefinitionApi({
        formId: targetId,
        name: finalName,
        description: form.description,
        compiled,
        is_lead_form: Number(formSettings.is_lead_form),
      });

      skipNextDirtyRef.current = true;
      setIsDirty(false);
      localStorage.removeItem("forceNewForm");
      localStorage.setItem("formId", targetId);

      if (creatingNew) {
        setForm((prev) => ({
          ...prev,
          formId: targetId,
          name: finalName,
        }));
        setFormId(targetId);
        setFormUsage(EMPTY_FORM_USAGE);
        setIsNewForm(false);
        showEmbedScriptModal(targetId);
      } else if (isNewForm) {
        showEmbedScriptModal(targetId);
        setIsNewForm(false);
      }

      await refreshFormsList();
      setConfirmModal({ open: false, mode: null });
      setSaveAsName("");
      alert(asNew ? "Saved as a new form successfully" : "Form saved successfully");
    } catch (err) {
      console.error(err);
      alert(err?.message || "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (formId && formUsage.isUsedOnWebsite) {
      setConfirmModal({ open: true, mode: "overwrite" });
      return;
    }
    commitSaveForm({ asNew: false });
  };

  const handleSaveAsClick = () => {
    setSaveAsName("");
    setConfirmModal({ open: true, mode: "save_as" });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedScript);
      setCopybtn(true);
      setTimeout(() => setCopybtn(false), 3000);
    } catch (error) {
      console.error("Failed to copy embed script", error);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-light-surface-container-low text-light-on-surface font-body overflow-hidden">
      <BuilderToolbar
        formId={formId}
        form={form}
        formsList={formsList}
        formUsage={formUsage}
        isDirty={isDirty}
        isSaving={isSaving}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        previewDevice={previewDevice}
        onSelectForm={handleSelectSavedForm}
        onNameChange={(name) => setForm((prev) => ({ ...prev, name }))}
        onNewForm={createNewForm}
        onTogglePreviewModal={() => setShowPreviewModal((s) => !s)}
        onSaveClick={handleSaveClick}
        onSaveAsClick={handleSaveAsClick}
        onOpenSettings={() => setShowSettings(true)}
        onOpenStyle={() => {
          setStyleSnapshot({ ...formStyle });
          setShowFormStyle(true);
        }}
        onOpenSuccessModal={() => {
          setTempSuccessTitle(formSettings.success_title || "");
          setTempSuccessDescription(formSettings.success_description || "");
          setShowSuccessModal(true);
        }}
        onExportJson={downloadJSON}
        onOpenEmbedModal={() => showEmbedScriptModal(formId)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onChangePreviewDevice={setPreviewDevice}
      />

      {/* Three-Pane Form Builder Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-w-0 min-h-0 overflow-hidden">
        <FieldsPaletteSidebar
          crmFieldTypes={convertedFieldTypes}
          basicFieldTypes={BASIC_FIELD_TYPES}
          onAddField={handleAddField}
          formStyle={formStyle}
          onStylePatch={applyDraftSettings}
        />

        <FormCanvas
          form={form}
          fields={fields}
          selectedId={selectedId}
          onSelectField={setSelectedId}
          onChangeFormMeta={(metaPatch) => setForm((prev) => ({ ...prev, ...metaPatch }))}
          onAddQuickField={() => handleAddField("short_text")}
          onDuplicateField={duplicateField}
          onDeleteField={deleteField}
          onPatchField={patchField}
          onDragEnd={handleDragEnd}
        />

        <LivePreviewPane
          form={form}
          fields={fields}
          formStyle={formStyle}
          formSettings={formSettings}
          previewDevice={previewDevice}
          showPreviewModal={showPreviewModal}
          onClosePreviewModal={() => setShowPreviewModal(false)}
        />
      </main>

      <FormSettingsModal
        open={showSettings}
        formSettings={formSettings}
        setFormSettings={setFormSettings}
        onClose={() => setShowSettings(false)}
        onDisplayModeChange={handleDisplayModeChange}
        onPopupTriggerChange={handlePopupTriggerChange}
        updateSettingsWithAlert={applyDraftSettings}
        updateSettingsSilent={applyDraftSettings}
        toMs={toMs}
      />

      <FormStyleModal
        open={showFormStyle}
        formStyle={formStyle}
        setFormStyle={setFormStyle}
        onClose={() => {
          if (styleSnapshot) {
            setFormStyle(styleSnapshot);
          }
          setStyleSnapshot(null);
          setShowFormStyle(false);
        }}
        onSave={() => {
          applyDraftSettings({
            background_color: formStyle.background_color,
            border_radius: formStyle.border_radius,
            box_shadow: formStyle.box_shadow,
            border_color: formStyle.border_color,
            title_color: formStyle.title_color,
            description_color: formStyle.description_color,
            title_align: formStyle.title_align,
            description_align: formStyle.description_align,
            Field_Color: formStyle.Field_Color,
          });
          setStyleSnapshot(null);
          setShowFormStyle(false);
        }}
      />

      <SaveConfirmModal
        open={confirmModal.open}
        mode={confirmModal.mode}
        formName={form.name}
        formUsage={formUsage}
        saveAsName={saveAsName}
        onSaveAsNameChange={setSaveAsName}
        saving={isSaving}
        onCancel={() => {
          setSaveAsName("");
          setConfirmModal({ open: false, mode: null });
        }}
        onConfirm={() =>
          commitSaveForm({
            asNew: confirmModal.mode === "save_as",
            customName: saveAsName,
          })
        }
      />

      <ShowSuccessModal
        open={showSuccessModal}
        title={tempSuccessTitle}
        description={tempSuccessDescription}
        onTitleChange={setTempSuccessTitle}
        onDescriptionChange={setTempSuccessDescription}
        onClose={() => setShowSuccessModal(false)}
        onSave={handleSaveSuccessMessage}
      />

      <EmbedScriptModal
        open={showEmbedModal}
        embedScript={embedScript}
        onClose={() => setShowEmbedModal(false)}
        onCopy={handleCopy}
        copied={copybtn}
      />
    </div>
  );
}
