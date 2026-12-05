// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

// Remplace la couleur de tous les matériaux d'un modèle glTF (silhouette monochrome)
AFRAME.registerComponent("tint", {
  schema: { color: { type: "color", default: "#62003A" } },
  init() {
    this.el.addEventListener("model-loaded", () => {
      this.el.object3D.traverse((obj) => {
        if (!obj.isMesh) return;
        const materials = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        materials.forEach((material) => {
          material.color.set(this.data.color);
        });
      });
    });
  },
});
