// Fonctions utilitaires pour détecter l'appareil et le navigateur
export const detectDeviceType = (userAgent: string = ""): string => {
  if (/mobile/i.test(userAgent)) {
    return "Mobile";
  } else if (/tablet/i.test(userAgent)) {
    return "Tablet";
  } else if (/iPad/i.test(userAgent)) {
    return "Tablet";
  } else {
    return "Desktop";
  }
};

export const detectBrowser = (userAgent: string = ""): string => {
  if (/chrome|chromium/i.test(userAgent)) {
    return "Chrome";
  } else if (/firefox|fxios/i.test(userAgent)) {
    return "Firefox";
  } else if (/safari/i.test(userAgent)) {
    return "Safari";
  } else if (/opr\//i.test(userAgent)) {
    return "Opera";
  } else if (/edg/i.test(userAgent)) {
    return "Edge";
  } else {
    return "Unknown";
  }
};
