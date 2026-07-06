document.addEventListener('DOMContentLoaded', () => {
    // 1. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    
    // We want the character to float on the right side of the screen
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 10;
    camera.position.y = 0;
    camera.position.x = 0;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); // Transparent background
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Style the canvas to float over the site
    renderer.domElement.style.position = 'fixed';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.width = '100vw';
    renderer.domElement.style.height = '100vh';
    renderer.domElement.style.pointerEvents = 'none'; // so we can click things behind it
    renderer.domElement.style.zIndex = '50';
    
    document.body.appendChild(renderer.domElement);

    // 2. Add Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xa855f7, 2); // Purple light matching theme
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x6366f1, 2, 50); // Indigo light
    pointLight.position.set(-5, -5, 5);
    scene.add(pointLight);

    // 3. Build the Procedural 3D Robot Character
    const robot = new THREE.Group();

    // Material for the robot shell (Glassy/Metallic)
    const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        metalness: 0.3,
        roughness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
    });

    const glowMat = new THREE.MeshBasicMaterial({ color: 0x6366f1 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });

    // Head
    const headGeom = new THREE.BoxGeometry(1.2, 1, 1.2);
    const head = new THREE.Mesh(headGeom, shellMat);
    head.position.y = 1.6;
    robot.add(head);

    // Eyes
    const eyeGeom = new THREE.PlaneGeometry(0.3, 0.15);
    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.3, 1.6, 0.61);
    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.3, 1.6, 0.61);
    robot.add(leftEye, rightEye);

    // Body
    const bodyGeom = new THREE.CylinderGeometry(0.7, 0.5, 1.5, 32);
    const body = new THREE.Mesh(bodyGeom, shellMat);
    body.position.y = 0;
    robot.add(body);

    // Core Glow (Chest)
    const coreGeom = new THREE.SphereGeometry(0.3, 16, 16);
    const core = new THREE.Mesh(coreGeom, glowMat);
    core.position.set(0, 0.2, 0.4);
    core.scale.set(1, 1, 0.5);
    robot.add(core);

    // Floating Arms
    const armGeom = new THREE.CapsuleGeometry(0.2, 0.8, 16, 16);
    const leftArm = new THREE.Mesh(armGeom, shellMat);
    leftArm.position.set(-1.2, 0, 0);
    leftArm.rotation.z = Math.PI / 4;
    
    const rightArm = new THREE.Mesh(armGeom, shellMat);
    rightArm.position.set(1.2, 0, 0);
    rightArm.rotation.z = -Math.PI / 4;

    robot.add(leftArm, rightArm);

    // Floating Base/Engine
    const baseGeom = new THREE.TorusGeometry(0.6, 0.1, 16, 50);
    const base = new THREE.Mesh(baseGeom, glowMat);
    base.position.y = -1;
    base.rotation.x = Math.PI / 2;
    robot.add(base);

    // Add robot to scene
    scene.add(robot);

    // Initial position - place to the right side of the screen
    robot.position.x = 3.5;
    robot.position.y = 0;
    
    if (window.innerWidth < 768) {
        robot.position.x = 0; // Center on mobile
        robot.position.y = 2; // Move up a bit so it doesn't block text
        robot.scale.set(0.7, 0.7, 0.7); // scale down
    }

    // 4. Animation Loop
    let clock = new THREE.Clock();
    let scrollY = window.scrollY;

    // Track scroll
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        
        if (window.innerWidth < 768) {
            robot.position.x = 0;
            robot.scale.set(0.7, 0.7, 0.7);
        } else {
            robot.position.x = 3.5;
            robot.scale.set(1, 1, 1);
        }
    });

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Idle Animation (Floating and rotating base)
        robot.position.y = Math.sin(time * 2) * 0.2; // Float up and down
        base.rotation.y = time * 2; // Spin the thruster ring
        base.scale.setScalar(1 + Math.sin(time * 10) * 0.05); // Pulsate thruster

        // Arm idle movement
        leftArm.rotation.z = (Math.PI / 4) + Math.sin(time * 1.5) * 0.1;
        rightArm.rotation.z = -(Math.PI / 4) + Math.sin(time * 1.5 + Math.PI) * 0.1;

        // --- Scroll Animation Logic ---
        // Character rotates based on scroll
        // Move character dynamically down or change angle as they scroll down
        const maxScroll = document.body.scrollHeight - window.innerHeight;
        const scrollProgress = Math.min(scrollY / maxScroll, 1); // 0 to 1

        // Rotate the robot to follow scroll (Do a cool spin)
        robot.rotation.y = scrollProgress * Math.PI * 4; // 2 full spins

        // Look at cursor (optional subtle interactivity)
        // ...

        renderer.render(scene, camera);
    }
    
    animate();
});
