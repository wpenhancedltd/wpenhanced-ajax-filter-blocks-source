export const loadExternalResources = (containerRef, jsUrl, cssUrl) => {
    if (cssUrl && !document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        containerRef.appendChild(link);
    }

    if (jsUrl && !document.querySelector(`script[src="${jsUrl}"]`)) {
        const script = document.createElement('script');
        script.src = jsUrl;
        script.type = 'text/javascript';
        script.async = true;
        containerRef.appendChild(script);
    }
};
