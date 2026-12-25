import { useEffect, useState } from "react";
import { fetchLastFormApi } from "@api/allApi";

export function useFormId() {
  const [formId, setFormId] = useState(null);
  const [isNewForm, setIsNewForm] = useState(false);

  useEffect(() => {
    async function init() {
      const forceNew = localStorage.getItem("forceNewForm") === "true";

      if (forceNew) {
        setIsNewForm(true);
        return;
      }

      const localId = localStorage.getItem("formId");
      if (localId) {
        setFormId(localId);
        return;
      }

      try {
        const response = await fetchLastFormApi();
        const latestFormId = response?.data?.formId;

        if (response?.success && latestFormId) {
          setFormId(latestFormId);
          localStorage.setItem("formId", latestFormId);
        }
      } catch (e) {
        console.log("Backend unavailable");
      }
    }

    init();
  }, []);

  return {
    formId,
    setFormId,
    isNewForm,
    setIsNewForm,
  };
}
