import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    autoRaf: true,
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
});

// Sync Lenis with ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- 3D Viewer State ---
let scene, camera, renderer, controls, currentScene;
let mixer, clock, animationAction;
let reqAnimationId;

const modal = document.getElementById('three-modal');
const closeModalBtn = document.getElementById('closeModalBtn');
const canvasContainer = document.getElementById('three-canvas-container');
const clipSelect = document.getElementById('clipSelect');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');

// Document ready
document.addEventListener("DOMContentLoaded", () => {
    initAnimations();
});

function initAnimations() {
    initHeroAnimations();
    initHorizontalScroll();
    initStoryTelling();
    initPinnedSection();
    initBenefitsAndGallery();
    initCTA();
}

// --- Animation Sections ---

function initCTA() {
    gsap.from(".cta-title", {
        y: 50,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".cta-section",
            start: "top 80%",
        }
    });

    gsap.from(".cta-button", {
        scale: 0.8,
        opacity: 0,
        duration: 1,
        delay: 0.5,
        ease: "back.out(1.5)",
        scrollTrigger: {
            trigger: ".cta-section",
            start: "top 80%",
        }
    });
}

function initBenefitsAndGallery() {
    gsap.from(".benefit-item", {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power2.out",
        scrollTrigger: {
            trigger: ".benefits-grid",
            start: "top 80%",
        }
    });

    gsap.from(".benefit-icon", {
        rotation: -45,
        scale: 0.5,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "back.out(1.7)",
        scrollTrigger: {
            trigger: ".benefits-grid",
            start: "top 80%",
        }
    });

    gsap.from(".gallery-title", {
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power2.out",
        scrollTrigger: {
            trigger: ".gallery-section",
            start: "top 80%",
        }
    });

    const galleryItems = gsap.utils.toArray('.gallery-item');
    galleryItems.forEach((item) => {
        gsap.from(item, {
            y: 100,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
                trigger: item,
                start: "top 90%",
            }
        });
    });
}

function initPinnedSection() {
    const pinnedSection = document.querySelector('.pinned-section');
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: pinnedSection,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
        }
    });

    tl.to(".item-2", {
        clipPath: "polygon(0 0%, 100% 0%, 100% 100%, 0% 100%)",
        duration: 1,
        ease: "none"
    })
    .to(".item-3", {
        clipPath: "polygon(0 0%, 100% 0%, 100% 100%, 0% 100%)",
        duration: 1,
        ease: "none"
    });

    gsap.to(".pinned-text-container", {
        y: -50,
        scrollTrigger: {
            trigger: pinnedSection,
            start: "top top",
            end: "bottom bottom",
            scrub: 1
        }
    });
}

function initStoryTelling() {
    const storyTexts = gsap.utils.toArray('.reveal-text-story');
    storyTexts.forEach((text) => {
        gsap.fromTo(text, 
            { y: 100, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: { trigger: text, start: "top 85%" }
            }
        );
    });

    const storyImages = gsap.utils.toArray('.story-img');
    storyImages.forEach((img) => {
        const speed = parseFloat(img.getAttribute('data-speed')) || 1;
        gsap.fromTo(img, 
            { yPercent: -10 * speed },
            {
                yPercent: 20 * speed,
                ease: "none",
                scrollTrigger: {
                    trigger: img.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            }
        );
    });
}

function initHorizontalScroll() {
    gsap.to(".header-line", {
        width: "100%",
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: { trigger: ".featured-header", start: "top 80%" }
    });

    const horizontalSection = document.querySelector('.horizontal-scroll-container');
    const getScrollAmount = () => -(horizontalSection.scrollWidth - window.innerWidth);

    const tween = gsap.to(horizontalSection, {
        x: getScrollAmount,
        ease: "none"
    });

    ScrollTrigger.create({
        trigger: ".horizontal-scroll-wrapper",
        start: "top top",
        end: () => `+=${getScrollAmount() * -1}`,
        pin: true,
        animation: tween,
        scrub: 1,
        invalidateOnRefresh: true
    });

    const cards = document.querySelectorAll(".property-card");
    gsap.from(cards, {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: { trigger: ".featured-header", start: "top 60%" }
    });

    // Carousel Expansion and 3D Trigger Logic
// Carousel Expansion and 3D Trigger Logic
    cards.forEach(card => {
        // State 2: Hover Expansion
        card.addEventListener('mouseenter', () => {
            // Expand the hovered card to take more flex space
            gsap.to(card, { flex: 3, duration: 0.5, ease: "power2.out", overwrite: true });
            // Shrink the other cards to maintain the flex container
            gsap.to([...cards].filter(c => c !== card), { flex: 1, duration: 0.5, ease: "power2.out", overwrite: true });
        });

        card.addEventListener('mouseleave', () => {
            // Reset all cards to equal width when mouse leaves the carousel
            gsap.to(cards, { flex: 1, duration: 0.5, ease: "power2.out", overwrite: true });
        });

        // State 3: Click to 3D Viewer
        card.addEventListener('click', (e) => {
            // Prevent default anchor behavior if applicable
            e.preventDefault(); 
            
            const modelPath = card.getAttribute('data-model');
            
            if (modelPath) {
                console.log("State 3: Loading model ->", modelPath); // Debugging handshake
                
                // Stop the background smooth scroll
                lenis.stop(); 
                
                // Explicitly call the global function from the window object
                if (typeof window.open3DModal === 'function') {
                    window.open3DModal(modelPath);
                } else {
                    console.error("Handshake Failed: window.open3DModal is not defined.");
                }
            }
        });
    });
}

function initHeroAnimations() {
    const tl = gsap.timeline();
    tl.to(".reveal-text", {
        y: "0%",
        duration: 1.5,
        stagger: 0.2,
        ease: "power4.out",
        delay: 0.2
    })
    .to(".hero-subtitle", { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, "-=1")
    .to(".scroll-indicator", { opacity: 1, duration: 1, ease: "power2.inOut" }, "-=0.5");

    const video = document.getElementById("hero-video");
    function setupVideoScrub() {
        let videoDuration = video.duration || 10;
        ScrollTrigger.create({
            trigger: ".hero-section",
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
                if(video.readyState >= 1) {
                     video.currentTime = videoDuration * self.progress;
                }
            }
        });
    }

    if (video.readyState >= 1) setupVideoScrub();
    else video.addEventListener("loadedmetadata", setupVideoScrub);

    gsap.to(".hero-text-wrapper", {
        y: -150,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });
}

// --- 3D Viewer Logic ---

function init3DEnvironment() {
    if (scene) return; 

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    if (canvasContainer) canvasContainer.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    clock = new THREE.Clock();
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate3D() {
    reqAnimationId = requestAnimationFrame(animate3D);
    if (controls) controls.update();
    if (mixer) {
        const delta = clock.getDelta();
        mixer.update(delta);
    }
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

window.open3DModal = function(modelPath) {
    if(!modal) return;
    modal.classList.add('active');
    gsap.to(modal, { opacity: 1, duration: 0.5 });
    
    if (!scene) init3DEnvironment();
    loadModel(modelPath);
    animate3D();
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        gsap.to(modal, { opacity: 0, duration: 0.5, onComplete: () => {
            modal.classList.remove('active');
            disposeModel();
            cancelAnimationFrame(reqAnimationId);
            lenis.start();
        }});
    });
}

function loadModel(path) {
    const loader = new GLTFLoader();
    
    if (clipSelect) {
        clipSelect.style.display = 'none';
        clipSelect.innerHTML = '';
    }
    if (playBtn) playBtn.style.display = 'none';
    if (stopBtn) stopBtn.style.display = 'none';
    
    loader.load(path, (gltf) => {
        currentScene = gltf.scene;
        scene.add(currentScene);
        
        fitCameraToObject(camera, currentScene, 2, controls);
        
        const animations = gltf.animations;
        if (animations && animations.length > 0 && clipSelect && playBtn && stopBtn) {
            mixer = new THREE.AnimationMixer(currentScene);
            clipSelect.style.display = 'inline-block';
            playBtn.style.display = 'inline-block';
            stopBtn.style.display = 'inline-block';
            
            animations.forEach((clip, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.text = clip.name || `Animation ${index + 1}`;
                clipSelect.appendChild(option);
            });
            
            playBtn.onclick = () => {
                const clipIndex = parseInt(clipSelect.value);
                if (mixer && animations[clipIndex]) {
                    if (animationAction) animationAction.stop();
                    animationAction = mixer.clipAction(animations[clipIndex]);
                    animationAction.play();
                }
            };
            
            stopBtn.onclick = () => {
                if (animationAction) animationAction.stop();
            };
        }
    }, undefined, (error) => {
        console.error('An error happened loading the model:', error);
    });
}

function fitCameraToObject(camera, object, offset, orbitControls) {
    offset = offset || 1.25;
    const boundingBox = new THREE.Box3().setFromObject(object);
    const center = new THREE.Vector3();
    boundingBox.getCenter(center);
    const size = new THREE.Vector3();
    boundingBox.getSize(size);
    
    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= offset;
    
    camera.position.z = center.z + cameraZ;
    camera.position.y = center.y + (maxDim / 4);
    camera.position.x = center.x + (maxDim / 4);
    
    const minZ = boundingBox.min.z;
    const cameraToFarEdge = (minZ < 0) ? -minZ + cameraZ : cameraZ - minZ;
    camera.far = cameraToFarEdge * 3;
    camera.updateProjectionMatrix();
    
    if (orbitControls) {
        orbitControls.target = center;
        orbitControls.update();
    } else {
        camera.lookAt(center);
    }
}

function disposeModel() {
    if (currentScene) {
        scene.remove(currentScene);
        currentScene.traverse((child) => {
            if (child.isMesh) {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(material => material.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            }
        });
        currentScene = null;
    }
    if (mixer) {
        mixer.stopAllAction();
        mixer = null;
        animationAction = null;
    }
}