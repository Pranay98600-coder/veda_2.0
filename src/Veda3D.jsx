import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import vedaImg from "./assets/veda.png";

const Veda3DWrapper = ({ speaking }) => {
  const mountRef = useRef(null);
  const modelRef = useRef(null);
  const rendererRef = useRef(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.5, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight
    );
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Light
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(5, 10, 5);
    scene.add(light);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);

    // Load GLB model from public folder
    const loader = new GLTFLoader();
    loader.load(
      "/models/veda/veda.glb", // ✅ Path must be inside /public
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(1.5, 1.5, 1.5);
        model.position.set(0, 0, 0);
        scene.add(model);
        modelRef.current = model;
        setLoadFailed(false);
      },
      undefined,
      (error) => {
        console.error("Error loading model:", error);
        setLoadFailed(true);
        // Remove renderer canvas if present to allow fallback image to show
        try {
          if (rendererRef.current && mountRef.current) {
            mountRef.current.removeChild(rendererRef.current.domElement);
          }
        } catch (e) {}
      }
    );

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const animate = () => {
      requestAnimationFrame(animate);

      if (speaking && modelRef.current) {
        // make the head nod while speaking
        modelRef.current.rotation.y = Math.sin(Date.now() * 0.002) * 0.2;
        modelRef.current.rotation.x = Math.sin(Date.now() * 0.0015) * 0.05;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      try {
        if (rendererRef.current && mountRef.current) {
          mountRef.current.removeChild(rendererRef.current.domElement);
        }
      } catch (e) {}
    };
  }, [speaking]);

  return (
    <div ref={mountRef} style={{ width: "100%", height: "100%", position: "relative" }}>
      {loadFailed ? (
        <img
          src={vedaImg}
          alt="Veda"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: "70%",
            maxWidth: "360px",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </div>
  );
};

export default Veda3DWrapper;
