import { fetchJson } from "@utils/fetchJson";
import { API_BASE_URL, LOCAL_FORM_API } from "@config/config";

export async function fetchDropdownOptionsApi(slug) {
  try {
    const response = await fetchJson(`${API_BASE_URL}/categorySlugList`, {
      method: "POST",
      body: JSON.stringify({ status: "active", slug }),
    });

    const list = response?.data?.[0]?.sublist || [];

    return list.map((item) => ({
      label: item.categoryName,
      value: item.category_id,
    }));
  } catch (err) {
    console.error("Dropdown fetch error:", err);
    return [];
  }
}

export async function fetchMenuDefinitions(menuID) {
  return fetchJson(`${API_BASE_URL}/getDefinations`, {
    method: "POST",
    body: JSON.stringify({ menuID }),
  });
}

/**
 * Save or update form definition
 */
export async function saveFormDefinitionApi({ formId, name, description, compiled, is_lead_form }) {
  const res = await fetchJson(`${LOCAL_FORM_API}/formconfig/save`, {
    method: "POST",
    body: JSON.stringify({
      formId,
      name,
      description,
      definition: compiled,
      is_lead_form,
    }),
  });

  if (!res?.success) {
    throw new Error(res?.msg || "Failed to save form definition");
  }

  return res;
}

/**
 * Save form settings
 */
export async function saveFormSettingsApi({ formId, patch }) {
  const res = await fetchJson(`${LOCAL_FORM_API}/formconfig/form/${encodeURIComponent(formId)}/settings`, {
    method: "PUT",
    body: JSON.stringify({ patch }),
  });

  if (!res?.success) {
    throw new Error(res?.msg || "Failed to update form settings");
  }

  return res;
}

/**
 * Fetch form definition
 */
export async function fetchFormDefinitionApi(formId) {
  return fetchJson(
    `${LOCAL_FORM_API}/formconfig/form/${encodeURIComponent(formId)}?includeInactive=true`,
    { suppressToastStatuses: [404] },
  );
}

/**
 * Fetch latest updated form metadata
 */
export async function fetchLastFormApi() {
  return fetchJson(`${LOCAL_FORM_API}/formconfig/forms/last`, {
    suppressToastStatuses: [404],
  });
}

/**
 * Fetch paginated forms list
 */
export async function fetchFormsListApi(page = 1, limit = 20) {
  return fetchJson(`${LOCAL_FORM_API}/formconfig/forms?page=${page}&limit=${limit}`);
}
