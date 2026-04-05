var nowURL = new URL(window.location.href);
var proxy_host = nowURL.host;
var proxy_protocol = nowURL.protocol;
var proxy_host_with_schema = proxy_protocol + "//" + proxy_host + "/";
var original_website_url_str = window.location.href.substring(proxy_host_with_schema.length);
var original_website_url = new URL(original_website_url_str);
var original_website_host = original_website_url.host;
var original_website_host_with_schema = original_website_url.protocol + "//" + original_website_host + "/";
var replaceUrlObj = "__location__goproxyex__";
var replaceUrlAliases = ["__location__goproxyex__", "__location__yproxy__"];
var trackedAttributeNames = {
    href: true,
    src: true,
    action: true,
    srcset: true,
    poster: true,
    data: true
};
var nativeSetAttribute = HTMLElement.prototype.setAttribute;
var nativeGetAttribute = HTMLElement.prototype.getAttribute;
var nativeLocationDescriptors = {};
var nativeLocationAssign = null;
var nativeLocationReplace = null;
var nativeLocationToString = null;

if (typeof Location !== "undefined" && Location.prototype) {
    ["href", "origin", "protocol", "host", "hostname", "port", "pathname", "search", "hash"].forEach(function (name) {
        nativeLocationDescriptors[name] = Object.getOwnPropertyDescriptor(Location.prototype, name);
    });
    nativeLocationAssign = Location.prototype.assign;
    nativeLocationReplace = Location.prototype.replace;
    nativeLocationToString = Location.prototype.toString;
}

function changeURL(relativePath) {
    if (relativePath == null) return null;

    var relativePath_str = "";
    if (relativePath instanceof URL) {
        relativePath_str = relativePath.href;
    } else {
        relativePath_str = relativePath.toString();
    }

    try {
        if (relativePath_str.startsWith("data:") || relativePath_str.startsWith("mailto:") || relativePath_str.startsWith("javascript:") || relativePath_str.startsWith("chrome") || relativePath_str.startsWith("edge")) return relativePath_str;
    } catch (error) {
        console.log("Change URL Error **************************************:");
        console.log(relativePath_str);
        console.log(typeof relativePath_str);
        return relativePath_str;
    }

    var pathAfterAdd = "";
    if (relativePath_str.startsWith("blob:")) {
        pathAfterAdd = "blob:";
        relativePath_str = relativePath_str.substring("blob:".length);
    }

    try {
        var currentOriginalWebsiteHostWithSchema = getCurrentOriginalWebsiteHostWithSchema();
        var currentOriginalWebsiteHost = getCurrentOriginalWebsiteHost();
        var startWithLs = [proxy_host_with_schema, proxy_host + "/", proxy_host];
        startWithLs.forEach(function (x) {
            if (relativePath_str.startsWith(x)) relativePath_str = relativePath_str.substring(x.length);
        });
        startWithLs.forEach(function (x) {
            var prefixed = "/" + x;
            if (relativePath_str.startsWith(prefixed)) relativePath_str = relativePath_str.substring(prefixed.length);
        });

        var enhancedStartRm = [currentOriginalWebsiteHostWithSchema.substring(0, currentOriginalWebsiteHostWithSchema.length - 1), currentOriginalWebsiteHost];
        enhancedStartRm.forEach(function (x) {
            var prefixed = "/" + x;
            if (relativePath_str.startsWith(prefixed)) relativePath_str = relativePath_str.substring(prefixed.length);
        });
    } catch (error) {
    }

    try {
        var currentProxyURLString = getCurrentProxyURLString();
        var currentOriginalURLString = getCurrentOriginalURLString();
        var currentOriginalWebsiteHost = getCurrentOriginalWebsiteHost();
        var absolutePath = new URL(relativePath_str, currentOriginalURLString).href;
        absolutePath = absolutePath.replaceAll(currentProxyURLString, currentOriginalURLString);
        absolutePath = absolutePath.replaceAll(encodeURI(currentProxyURLString), encodeURI(currentOriginalURLString));
        absolutePath = absolutePath.replaceAll(encodeURIComponent(currentProxyURLString), encodeURIComponent(currentOriginalURLString));

        absolutePath = absolutePath.replaceAll(proxy_host, currentOriginalWebsiteHost);
        absolutePath = absolutePath.replaceAll(encodeURI(proxy_host), encodeURI(currentOriginalWebsiteHost));
        absolutePath = absolutePath.replaceAll(encodeURIComponent(proxy_host), encodeURIComponent(currentOriginalWebsiteHost));

        absolutePath = proxy_host_with_schema + absolutePath;
        absolutePath = pathAfterAdd + absolutePath;
        return absolutePath;
    } catch (error) {
        console.log("Exception occured: " + error.message + getCurrentOriginalURLString() + "   " + relativePath_str);
        return relativePath_str;
    }
}

function getOriginalUrl(url) {
    if (url == null) return null;
    if (url.startsWith(proxy_host_with_schema)) return url.substring(proxy_host_with_schema.length);
    return url;
}

function getCurrentProxyURLString() {
    try {
        var hrefDescriptor = nativeLocationDescriptors.href;
        if (hrefDescriptor && hrefDescriptor.get) {
            return hrefDescriptor.get.call(window.location);
        }
    } catch (error) {
    }
    return window.location.href;
}

function getCurrentOriginalURLString() {
    var currentProxyURLString = getCurrentProxyURLString();
    if (currentProxyURLString.startsWith(proxy_host_with_schema)) {
        return currentProxyURLString.substring(proxy_host_with_schema.length);
    }
    return original_website_url_str;
}

function getCurrentOriginalURL() {
    try {
        return new URL(getCurrentOriginalURLString());
    } catch (error) {
        return new URL(original_website_url_str);
    }
}

function getCurrentOriginalWebsiteHost() {
    return getCurrentOriginalURL().host;
}

function getCurrentOriginalWebsiteHostWithSchema() {
    var currentOriginalURL = getCurrentOriginalURL();
    return currentOriginalURL.protocol + "//" + currentOriginalURL.host + "/";
}

function getOriginalURLFromLocationObject(locationObject) {
    try {
        var hrefDescriptor = nativeLocationDescriptors.href;
        if (hrefDescriptor && hrefDescriptor.get) {
            var nativeHref = hrefDescriptor.get.call(locationObject);
            return new URL(getOriginalUrl(nativeHref));
        }
    } catch (error) {
    }
    return getCurrentOriginalURL();
}

function getRawAttribute(element, name) {
    return nativeGetAttribute.call(element, name);
}

function setRawAttributeIfChanged(element, name, value) {
    if (value == null) return;
    if (getRawAttribute(element, name) === value) return;
    nativeSetAttribute.call(element, name, value);
}

function defineLocationAliases(target) {
    var seen = {};
    replaceUrlAliases.forEach(function (aliasName) {
        if (!aliasName || seen[aliasName]) return;
        seen[aliasName] = true;

        try {
            Object.defineProperty(target, aliasName, {
                get: function () {
                    return new ProxyLocation(window.location);
                },
                set: function (value) {
                    window.location.href = changeURL(value);
                },
                configurable: true
            });
        } catch (error) {
        }
    });
}

function nativeLocationInject() {
    if (typeof Location === "undefined" || !Location.prototype) return;

    if (typeof nativeLocationAssign === "function") {
        try {
            Location.prototype.assign = function (url) {
                return nativeLocationAssign.call(this, changeURL(url));
            };
        } catch (error) {
        }
    }

    if (typeof nativeLocationReplace === "function") {
        try {
            Location.prototype.replace = function (url) {
                return nativeLocationReplace.call(this, changeURL(url));
            };
        } catch (error) {
        }
    }

    ["href", "origin", "protocol", "host", "hostname", "port", "pathname", "search", "hash"].forEach(function (name) {
        var descriptor = nativeLocationDescriptors[name];
        if (!descriptor || !descriptor.get) return;

        try {
            Object.defineProperty(Location.prototype, name, {
                get: function () {
                    if (name === "href") {
                        return getOriginalUrl(descriptor.get.call(this));
                    }

                    return getOriginalURLFromLocationObject(this)[name];
                },
                set: function (value) {
                    if (!descriptor.set) return;
                    if (name === "href") {
                        descriptor.set.call(this, changeURL(value));
                        return;
                    }

                    if (name === "origin") {
                        return;
                    }

                    var currentOriginalURL = getOriginalURLFromLocationObject(this);
                    currentOriginalURL[name] = value;
                    descriptor.set.call(this, proxy_host_with_schema + currentOriginalURL.href);
                },
                configurable: true
            });
        } catch (error) {
        }
    });

    if (typeof nativeLocationToString === "function") {
        try {
            Location.prototype.toString = function () {
                var hrefDescriptor = nativeLocationDescriptors.href;
                if (!hrefDescriptor || !hrefDescriptor.get) {
                    return nativeLocationToString.call(this);
                }
                return getOriginalUrl(hrefDescriptor.get.call(this));
            };
        } catch (error) {
        }
    }
}

function networkInject() {
    var originalOpen = XMLHttpRequest.prototype.open;
    var originalFetch = window.fetch;

    XMLHttpRequest.prototype.open = function (method, url, async, user, password) {
        url = changeURL(url);
        return originalOpen.apply(this, arguments);
    };

    window.fetch = function (input, init) {
        var url;
        if (typeof input === "string") {
            url = input;
        } else if (input instanceof Request) {
            url = input.url;
        } else {
            url = input;
        }

        url = changeURL(url);
        if (typeof input === "string") {
            return originalFetch(url, init);
        }

        var newRequest = new Request(url, input);
        return originalFetch(newRequest, init);
    };
}

function windowOpenInject() {
    var originalOpen = window.open;
    window.open = function (url, name, specs) {
        var modifiedUrl = changeURL(url);
        return originalOpen.call(window, modifiedUrl, name, specs);
    };
}

function appendChildInject() {
    var originalAppendChild = Node.prototype.appendChild;
    Node.prototype.appendChild = function (child) {
        try {
            if (child.src) {
                child.src = changeURL(child.src);
            }
            if (child.href) {
                child.href = changeURL(child.href);
            }
        } catch (error) {
        }
        return originalAppendChild.call(this, child);
    };
}

function elementPropertyInject() {
    HTMLElement.prototype.setAttribute = function (name, value) {
        if (trackedAttributeNames[name]) {
            value = changeURL(value);
        }
        setRawAttributeIfChanged(this, name, value);
    };

    HTMLElement.prototype.getAttribute = function (name) {
        var val = getRawAttribute(this, name);
        if (trackedAttributeNames[name]) {
            return getOriginalUrl(val);
        }
        return val;
    };

    var setList = [
        [HTMLAnchorElement, "href"],
        [HTMLScriptElement, "src"],
        [HTMLImageElement, "src"],
        [HTMLLinkElement, "href"],
        [HTMLIFrameElement, "src"],
        [HTMLVideoElement, "src"],
        [HTMLAudioElement, "src"],
        [HTMLSourceElement, "src"],
        [HTMLObjectElement, "data"],
        [HTMLFormElement, "action"]
    ];

    setList.forEach(function (item) {
        var whichElement = item[0];
        var whichProperty = item[1];
        if (!whichElement || !whichElement.prototype) return;

        var descriptor = Object.getOwnPropertyDescriptor(whichElement.prototype, whichProperty);
        if (!descriptor || !descriptor.get || !descriptor.set) return;

        Object.defineProperty(whichElement.prototype, whichProperty, {
            get: function () {
                var real = descriptor.get.call(this);
                return getOriginalUrl(real);
            },
            set: function (val) {
                descriptor.set.call(this, changeURL(val));
            },
            configurable: true
        });
    });
}

function ProxyLocation(originalLocation) {
    this.originalLocation = originalLocation;
}

ProxyLocation.prototype.reload = function (forcedReload) {
    this.originalLocation.reload(forcedReload);
};
ProxyLocation.prototype.replace = function (url) {
    this.originalLocation.replace(changeURL(url));
};
ProxyLocation.prototype.assign = function (url) {
    this.originalLocation.assign(changeURL(url));
};

Object.defineProperties(ProxyLocation.prototype, {
    href: {
        get: function () { return getCurrentOriginalURLString(); },
        set: function (url) { this.originalLocation.href = changeURL(url); }
    },
    protocol: {
        get: function () { return getCurrentOriginalURL().protocol; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.protocol = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    host: {
        get: function () { return getCurrentOriginalURL().host; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.host = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    hostname: {
        get: function () { return getCurrentOriginalURL().hostname; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.hostname = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    port: {
        get: function () { return getCurrentOriginalURL().port; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.port = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    pathname: {
        get: function () { return getCurrentOriginalURL().pathname; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.pathname = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    search: {
        get: function () { return getCurrentOriginalURL().search; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.search = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    hash: {
        get: function () { return getCurrentOriginalURL().hash; },
        set: function (value) {
            var currentOriginalURL = getCurrentOriginalURL();
            currentOriginalURL.hash = value;
            this.originalLocation.href = proxy_host_with_schema + currentOriginalURL.href;
        }
    },
    origin: {
        get: function () { return getCurrentOriginalURL().origin; }
    }
});

ProxyLocation.prototype.toString = function () {
    return getCurrentOriginalURLString();
};

function documentLocationInject() {
    Object.defineProperty(document, "URL", {
        get: function () {
            return getCurrentOriginalURLString();
        }
    });
    defineLocationAliases(document);
}

function windowLocationInject() {
    defineLocationAliases(window);
}

function historyInject() {
    var originalPushState = History.prototype.pushState;
    var originalReplaceState = History.prototype.replaceState;
    var originalBack = History.prototype.back;
    var originalForward = History.prototype.forward;
    var originalGo = History.prototype.go;

    History.prototype.pushState = function (state, title, url) {
        if (!url) return originalPushState.apply(this, arguments);

        var currentOriginalHref = getCurrentOriginalURL().href;
        if (url.startsWith("/" + currentOriginalHref)) url = url.substring(("/" + currentOriginalHref).length);
        if (url.startsWith("/" + currentOriginalHref.substring(0, currentOriginalHref.length - 1))) url = url.substring(("/" + currentOriginalHref).length - 1);

        return originalPushState.apply(this, [state, title, changeURL(url)]);
    };

    History.prototype.replaceState = function (state, title, url) {
        if (!url) return originalReplaceState.apply(this, arguments);

        var url_str = url.toString();
        var currentOriginalHref = getCurrentOriginalURL().href;
        if (url_str.startsWith("/" + currentOriginalHref)) url_str = url_str.substring(("/" + currentOriginalHref).length);
        if (url_str.startsWith("/" + currentOriginalHref.substring(0, currentOriginalHref.length - 1))) url_str = url_str.substring(("/" + currentOriginalHref).length - 1);
        if (url_str.startsWith("/" + currentOriginalHref.replace("://", ":/"))) url_str = url_str.substring(("/" + currentOriginalHref.replace("://", ":/")).length);
        if (url_str.startsWith("/" + currentOriginalHref.substring(0, currentOriginalHref.length - 1).replace("://", ":/"))) url_str = url_str.substring(("/" + currentOriginalHref).replace("://", ":/").length - 1);

        return originalReplaceState.apply(this, [state, title, changeURL(url_str)]);
    };

    History.prototype.back = function () {
        return originalBack.apply(this, arguments);
    };

    History.prototype.forward = function () {
        return originalForward.apply(this, arguments);
    };

    History.prototype.go = function (delta) {
        return originalGo.apply(this, [delta]);
    };
}

function obsPage() {
    var yProxyObserver = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
            if (mutation.type === "attributes") {
                convertElement(mutation.target);
                return;
            }

            mutation.addedNodes.forEach(function (node) {
                traverseAndConvert(node);
            });
        });
    });
    yProxyObserver.observe(document.documentElement || document.body, {
        attributes: true,
        attributeFilter: ["href", "src", "action", "srcset", "poster", "data", "integrity"],
        childList: true,
        subtree: true
    });
}

function traverseAndConvert(node) {
    if (!node) return;
    convertElement(node);
    if (!node.querySelectorAll) return;
    node.querySelectorAll("*").forEach(function (child) {
        convertElement(child);
    });
}

function convertElement(element) {
    if (!(element instanceof HTMLElement)) return;
    removeIntegrityAttributesFromElement(element);
    covToAbs(element);
}

function covToAbs(element) {
    if (!(element instanceof HTMLElement)) return;

    if (element.hasAttribute("href")) {
        try { setRawAttributeIfChanged(element, "href", changeURL(getRawAttribute(element, "href"))); } catch (error) {}
    }

    if (element.hasAttribute("src")) {
        try { setRawAttributeIfChanged(element, "src", changeURL(getRawAttribute(element, "src"))); } catch (error) {}
    }

    if (element.tagName === "FORM" && element.hasAttribute("action")) {
        try { setRawAttributeIfChanged(element, "action", changeURL(getRawAttribute(element, "action"))); } catch (error) {}
    }

    if (element.tagName === "SOURCE" && element.hasAttribute("srcset")) {
        try { setRawAttributeIfChanged(element, "srcset", changeURL(getRawAttribute(element, "srcset"))); } catch (error) {}
    }

    if ((element.tagName === "VIDEO" || element.tagName === "AUDIO") && element.hasAttribute("poster")) {
        try { setRawAttributeIfChanged(element, "poster", changeURL(getRawAttribute(element, "poster"))); } catch (error) {}
    }

    if (element.tagName === "OBJECT" && element.hasAttribute("data")) {
        try { setRawAttributeIfChanged(element, "data", changeURL(getRawAttribute(element, "data"))); } catch (error) {}
    }
}

function removeIntegrityAttributesFromElement(element) {
    if (element.hasAttribute("integrity")) {
        element.removeAttribute("integrity");
    }
}

function loopAndConvertToAbs() {
    document.querySelectorAll("*").forEach(function (ele) {
        convertElement(ele);
    });
}

function replaceContentPaths(content) {
    return content.replace(/https?:\/\/[^\s'"]+/g, function (match) {
        return proxy_host_with_schema + match;
    });
}

function replaceLocationKeywords(content) {
    content = content.replaceAll("window.location", "window." + replaceUrlObj);
    content = content.replaceAll("document.location", "document." + replaceUrlObj);
    return content;
}

function parseAndInsertDoc(htmlString) {
    var parser = new DOMParser();
    var tempDoc = parser.parseFromString(htmlString, "text/html");
    var allElements = tempDoc.querySelectorAll("*");

    allElements.forEach(function (element) {
        covToAbs(element);
        removeIntegrityAttributesFromElement(element);

        if (element.tagName === "SCRIPT" && element.textContent && !element.src) {
            element.textContent = replaceLocationKeywords(replaceContentPaths(element.textContent));
        }

        if (element.tagName === "STYLE" && element.textContent) {
            element.textContent = replaceContentPaths(element.textContent);
        }

        if (element.tagName === "META") {
            if (element.hasAttribute("charset")) {
                element.setAttribute("charset", "utf-8");
            }
            var httpEquiv = element.getAttribute("http-equiv");
            if (httpEquiv && httpEquiv.toLowerCase() === "content-type") {
                element.setAttribute("content", "text/html;charset=utf-8");
            }
        }
    });

    var modifiedHtml = tempDoc.documentElement.outerHTML;
    document.open();
    document.write("<!DOCTYPE html>" + modifiedHtml);
    document.close();
}

networkInject();
windowOpenInject();
elementPropertyInject();
appendChildInject();
nativeLocationInject();
documentLocationInject();
windowLocationInject();
historyInject();

window.addEventListener("load", function () {
    loopAndConvertToAbs();
    obsPage();
});

window.addEventListener("error", function (event) {
    var element = event.target || event.srcElement;
    if (!element || element.tagName !== "SCRIPT") return;
    if (element.alreadyChanged) return;

    removeIntegrityAttributesFromElement(element);
    covToAbs(element);

    var newScript = document.createElement("script");
    newScript.src = element.src;
    newScript.async = element.async;
    newScript.defer = element.defer;
    newScript.alreadyChanged = true;
    document.head.appendChild(newScript);
}, true);
