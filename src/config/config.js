export const LOCAL_FORM_API =
  process.env.REACT_APP_FORM_API_URL || 'http://localhost:3000';

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || `${LOCAL_FORM_API}/API`;

export const EMBED_SCRIPT_URL =
  process.env.REACT_APP_EMBED_SCRIPT_URL ||
  (typeof window !== 'undefined' ? `${window.location.origin}/embed.js` : '/embed.js');

export const APP_BASE_URL = LOCAL_FORM_API;
export const APP_NAME = 'Webtrix24 CRM';
