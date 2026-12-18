const MESSAGE_TYPE = "VITE_AUTO_HEIGHT";

function getContentHeight(root) {
  const rect = root.getBoundingClientRect();

  return Math.ceil(
    Math.max(
      root.scrollHeight,
      root.offsetHeight,
      rect.height
    )
  );
}

export function initWixAutoHeight() {
  if (
    typeof window === "undefined" ||
    window.parent === window
  ) {
    return;
  }

  document.documentElement.classList.add(
    "wix-auto-height"
  );

  const root = document.getElementById("root");

  if (!root) {
    return;
  }

  let lastHeight = 0;
  let animationFrame = null;
  let forcePending = false;
  let disposed = false;

  // =========================================
  // MEASURE AND SEND HEIGHT
  // =========================================

  const sendHeight = (force = false) => {
    if (disposed) {
      return;
    }

    forcePending = forcePending || force;

    if (animationFrame !== null) {
      return;
    }

    animationFrame =
      window.requestAnimationFrame(() => {
        animationFrame = null;

        const forceSend = forcePending;
        forcePending = false;

        const height = getContentHeight(root);

        if (
          !Number.isFinite(height) ||
          height <= 0
        ) {
          return;
        }

        if (
          !forceSend &&
          height === lastHeight
        ) {
          return;
        }

        lastHeight = height;

        window.parent.postMessage(
          {
            type: MESSAGE_TYPE,
            height,
            pathname: window.location.pathname,
          },
          "*"
        );
      });
  };

  const handleChange = () => sendHeight();

  const handleLoad = () => sendHeight(true);

  // =========================================
  // RESIZE OBSERVER
  // =========================================

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(handleChange)
      : null;

  if (resizeObserver) {
    resizeObserver.observe(root);
  }

  // =========================================
  // MUTATION OBSERVER
  // =========================================

  /*
    Detect changes caused by:

    - React rendering
    - Schedule loading
    - Schedule updates
    - FAQ accordion expansion
    - FAQ accordion collapse
    - Responsive layout changes
  */

  const mutationObserver =
    new MutationObserver(handleChange);

  mutationObserver.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
  });

  // =========================================
  // WINDOW EVENTS
  // =========================================

  window.addEventListener(
    "resize",
    handleChange
  );

  window.addEventListener(
    "orientationchange",
    handleLoad
  );

  window.addEventListener(
    "load",
    handleLoad
  );

  // =========================================
  // IMAGE AND MEDIA LOADING
  // =========================================

  document.addEventListener(
    "load",
    handleChange,
    true
  );

  document.addEventListener(
    "error",
    handleChange,
    true
  );

  // =========================================
  // INITIAL HEIGHT MEASUREMENTS
  // =========================================

  sendHeight(true);

  const timeoutIds = [
    50,
    100,
    250,
    500,
    1000,
    1500,
    2000,
    3000,
    5000,
  ].map((delay) =>
    window.setTimeout(
      handleLoad,
      delay
    )
  );

  // =========================================
  // FONT LOADING
  // =========================================

  if (document.fonts?.ready) {
    document.fonts.ready
      .then(handleLoad)
      .catch(() => {});
  }

  // =========================================
  // CLEANUP
  // =========================================

  return () => {
    disposed = true;

    if (resizeObserver) {
      resizeObserver.disconnect();
    }

    mutationObserver.disconnect();

    window.removeEventListener(
      "resize",
      handleChange
    );

    window.removeEventListener(
      "orientationchange",
      handleLoad
    );

    window.removeEventListener(
      "load",
      handleLoad
    );

    document.removeEventListener(
      "load",
      handleChange,
      true
    );

    document.removeEventListener(
      "error",
      handleChange,
      true
    );

    timeoutIds.forEach((id) => {
      window.clearTimeout(id);
    });

    if (animationFrame !== null) {
      window.cancelAnimationFrame(
        animationFrame
      );
    }

    document.documentElement.classList.remove(
      "wix-auto-height"
    );
  };
}