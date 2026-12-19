import { useMemo } from "react";

const MIN_TEXTURE_SIZE_HIGH = 4096;
const SMALL_SCREEN_PX = 900;

// "none": no WebGL 2. "low": 512² 8-bit heightmap, coarser mesh, no AA.
// Phones report large texture limits, so small touch screens are also "low".
export function useWebGLSupport() {
  return useMemo(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return "none";

    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    const smallTouchScreen =
      window.matchMedia("(pointer: coarse)").matches &&
      Math.min(window.screen.width, window.screen.height) < SMALL_SCREEN_PX;

    return maxTextureSize < MIN_TEXTURE_SIZE_HIGH || smallTouchScreen ? "low" : "high";
  }, []);
}
