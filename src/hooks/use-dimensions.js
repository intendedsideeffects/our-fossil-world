/**
 * Measures the dimensions of a DOM element.
 * Updates width and height whenever the element is resized,
 * allowing charts to adapt to their available space.
 */

import { useLayoutEffect, useState } from "react";

export const useDimensions = (targetRef) => {
  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  });

  useLayoutEffect(() => {
    const element = targetRef.current;

    if (!element) return;

    // Measure the element's current dimensions.
    const updateDimensions = () => {
      setDimensions({
        width: element.offsetWidth,
        height: element.offsetHeight,
      });
    };

    updateDimensions();

    // Observe element size changes, including layout changes
    // that occur without resizing the browser window.
    const observer = new ResizeObserver(updateDimensions);

    observer.observe(element);

    // Disconnect the observer when the effect is cleaned up.
    return () => observer.disconnect();
  }, [targetRef]);

  return dimensions;
};
