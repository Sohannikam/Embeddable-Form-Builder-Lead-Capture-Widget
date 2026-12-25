import { useEffect } from "react";
import { fetchFormDefinitionApi } from "@api/allApi";

function toCssBorderRadius(val, fallback = "8px") {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "number") return `${val}px`;
  const str = String(val).trim();
  return /^\d+$/.test(str) ? `${str}px` : str;
}

function toBool(val, fallback = false) {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  const s = String(val).toLowerCase().trim();
  return s === "1" || s === "true" || s === "yes";
}

export const EMPTY_FORM_USAGE = {
  isUsedOnWebsite: false,
  isEmbedded: false,
  embedCount: 0,
  submissionCount: 0,
  lastEmbeddedUrl: null,
};

/**
 * Loads full form state (metadata, fields, settings, style, and usage status) when formId changes
 */
export function useHydratedValue({
  formId,
  setFormId,
  setForm,
  setFields,
  setFormSettings,
  setFormStyle,
  setFormUsage,
  setSelectedId,
  onHydrated,
}) {
  useEffect(() => {
    if (!formId) {
      setFormUsage?.(EMPTY_FORM_USAGE);
      return;
    }

    let isMounted = true;

    async function load() {
      try {
        const response = await fetchFormDefinitionApi(formId);
        if (!isMounted) return;

        if (response?.statusCode === 404) {
          localStorage.removeItem("formId");
          setFormId?.(null);
          setFormUsage?.(EMPTY_FORM_USAGE);
          return;
        }

        const data = response?.data;
        if (!response?.success || !data) return;

        const definition = data.definition || {};
        const rawSettings = definition.settings || {};

        setSelectedId?.(null);

        setForm?.((prev) => ({
          ...prev,
          formId: data.formId,
          name: data.name ?? prev.name,
          description: data.description ?? "",
          status: data.status ?? "active",
          theme: definition.theme ?? prev.theme,
        }));

        if (Array.isArray(definition.fields)) {
          setFields?.(
            definition.fields.map((f, idx) => ({
              ...f,
              required: toBool(f.required, false),
              sort: f.sort ?? idx,
            })),
          );
        }

        const normalizedBorderRadius = toCssBorderRadius(rawSettings.border_radius, "8px");

        setFormSettings?.((prev) => ({
          ...prev,
          ...rawSettings,
          border_radius: normalizedBorderRadius,
          show_cancel_button:
            rawSettings.show_cancel_button !== undefined
              ? toBool(rawSettings.show_cancel_button, false)
              : prev.show_cancel_button,
          enable_recaptcha:
            rawSettings.enable_recaptcha !== undefined
              ? toBool(rawSettings.enable_recaptcha, true)
              : prev.enable_recaptcha,
          is_lead_form:
            data.is_lead_form !== undefined
              ? Number(data.is_lead_form)
              : prev.is_lead_form,
        }));

        setFormStyle?.((prev) => ({
          ...prev,
          background_color: rawSettings.background_color ?? prev.background_color,
          border_radius: normalizedBorderRadius,
          box_shadow: rawSettings.box_shadow ?? prev.box_shadow,
          border_color: rawSettings.border_color ?? prev.border_color,
          title_color: rawSettings.title_color ?? prev.title_color,
          description_color: rawSettings.description_color ?? prev.description_color,
          title_align: rawSettings.title_align ?? prev.title_align,
          description_align: rawSettings.description_align ?? prev.description_align,
          Field_Color: rawSettings.Field_Color ?? prev.Field_Color,
        }));

        setFormUsage?.({
          isUsedOnWebsite: Boolean(data.isUsedOnWebsite),
          isEmbedded: Boolean(data.isEmbedded),
          embedCount: Number(data.embedCount ?? 0),
          submissionCount: Number(data.submissionCount ?? 0),
          lastEmbeddedUrl: data.lastEmbeddedUrl ?? null,
        });

        onHydrated?.();
      } catch (err) {
        console.error("Failed to fetch form settings", err);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [
    formId,
    setFormId,
    setForm,
    setFields,
    setFormSettings,
    setFormStyle,
    setFormUsage,
    setSelectedId,
    onHydrated,
  ]);
}
