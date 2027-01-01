export const THEME_KEY = "interview-tracker-theme";

export const storedLight = () => {
  try {
    return localStorage.getItem(THEME_KEY) === "light";
  } catch {
    return false;
  }
};
