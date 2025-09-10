import { Request } from "express";
import { UAParser } from "ua-parser-js";

export interface DeviceInfo {
  deviceType: string;
  browser: string;
  os: string;
  platform: string;
}

export interface SessionInfo {
  userAgent: string;
  ipAddress: string;
  deviceInfo: DeviceInfo;
}

export const getClientInfo = (req: Request): SessionInfo => {
  const userAgent = req.get("User-Agent") || "Unknown";
  const ipAddress = getClientIP(req);

  return {
    userAgent,
    ipAddress,
    deviceInfo: parseUserAgent(userAgent),
  };
};

export const getClientIP = (req: Request): string => {
  // Essaye plusieurs headers pour obtenir l'IP réelle
  const ip =
    req.ip ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    //  (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
    "Unknown";

  // Nettoie l'IP (enlève ::ffff: pour IPv4)
  return ip.replace("::ffff:", "");
};

export const parseUserAgent = (userAgent: string): DeviceInfo => {
  // Correction ici : utiliser new UAParser()
  const parser = new UAParser(userAgent);
  const ua = parser.getResult();

  return {
    deviceType: detectDeviceType(ua),
    browser: ua.browser.name || "Unknown",
    os: ua.os.name || "Unknown",
    platform: ua.device.type ? ua.device.type : "Desktop",
  };
};

export const detectDeviceType = (ua: any): string => {
  if (ua.device?.type === "mobile") return "Mobile";
  if (ua.device?.type === "tablet") return "Tablet";
  if (ua.device?.model?.includes("iPad")) return "Tablet";
  return "Desktop";
};

// Fonction pour obtenir la localisation approximative (optionnel)
export const getLocationFromIP = async (
  ip: string
): Promise<{ country?: string; city?: string; region?: string }> => {
  if (
    ip === "Unknown" ||
    ip === "127.0.0.1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.")
  ) {
    return {};
  }

  try {
    const response = await fetch(
      `http://ip-api.com/json/${ip}?fields=country,city,regionName`
    );
    const data = await response.json();

    if (data.status === "success") {
      return {
        country: data.country,
        city: data.city,
        region: data.regionName,
      };
    }
  } catch (error) {
    console.error("Error fetching location from IP:", error);
  }

  return {};
};
