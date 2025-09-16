import { useEffect } from "react";

const GA_ID = import.meta.env.VITE_GA_ID;

export const GoogleAnalytics = () => {
  useEffect(() => {
    if (!GA_ID) return;

    // Charger la librairie gtag
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    // Init gtag
    window.dataLayer = window.dataLayer || [];
    function gtag(...args: any[]) {
      (window.dataLayer as any).push(args);
    }

    gtag("js", new Date());
    gtag("config", GA_ID);
  }, []);

  return null;
};

