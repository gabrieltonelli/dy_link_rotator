/**
 * Netlify Edge Function for Link Rotation
 * 
 * This function intercepts all requests, picks a link based on the configured strategy,
 * persists the choice using a cookie, and redirects the user.
 */

import { getCookies, setCookie } from "https://deno.land/std@0.148.0/http/cookie.ts";

export default async (request, context) => {
  const url = new URL(request.url);

  // Skip favicon and common assets
  if (url.pathname === "/favicon.ico" || url.pathname.startsWith("/.netlify/")) {
    return;
  }

  // Load configuration from environment variables
  const linkListRaw = Netlify.env.get("LINK_LIST") || "https://google.com,https://github.com,https://openai.com";
  const links = linkListRaw.split(",").map(l => l.trim()).filter(l => l.length > 0);
  const strategy = Netlify.env.get("ROTATION_STRATEGY") || "random";
  const cookieName = Netlify.env.get("USER_COOKIE_NAME") || "link_rotator_persisted_link";
  const cookieMaxAge = parseInt(Netlify.env.get("COOKIE_MAX_AGE") || "2592000", 10);

  if (links.length === 0) {
    return new Response("No links configured in LINK_LIST environment variable.", { status: 500 });
  }

  // Check for persistence cookie
  const cookies = getCookies(request.headers);
  let targetLink = cookies[cookieName];
  let isNewUser = false;

  if (!targetLink || !links.includes(targetLink)) {
    isNewUser = true;

    // Selection logic
    if (strategy === "round_robin") {
      // Stateless Round Robin: Use current timestamp as a seed
      // This is a common pattern for "stateless" sequential selection
      // It rotates the links roughly every N requests across all users
      // A more precise round robin would require a database (e.g. Redis)
      const timestamp = Math.floor(Date.now() / 1000); 
      const index = timestamp % links.length;
      targetLink = links[index];
    } else {
      // Default: "random"
      const randomIndex = Math.floor(Math.random() * links.length);
      targetLink = links[randomIndex];
    }
  }

  // Logging (CSV format in console, which Netlify captures)
  const timestamp = new Date().toISOString();
  const ip = request.headers.get("x-nf-client-connection-ip") || "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";
  const logEntry = `"${timestamp}","${ip}","${targetLink}","${isNewUser ? 'NEW' : 'PERSISTED'}","${userAgent}"`;
  
  // Output to console as requested (Netlify Logs will contain this)
  console.log(`ACCESS_LOG: ${logEntry}`);

  // Create redirect response
  const response = new Response(null, {
    status: 302,
    headers: {
      "Location": targetLink,
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });

  // Set persistence cookie if it's a new user or the previous link is invalid
  if (isNewUser) {
    setCookie(response.headers, {
      name: cookieName,
      value: targetLink,
      maxAge: cookieMaxAge,
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    });
  }

  return response;
};

export const config = {
  path: "/*"
};
