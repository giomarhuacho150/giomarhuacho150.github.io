/* ==========================================================================
   GIOMAR HUACHO — app.js
   1) Agua cristalina clásica (estilo original con bordes suaves sin rebotes)
   2) Dynamic Island (píldora deslizante Liquid Glass)
   3) Inclinación 3D + reflejo radial cristalino (Apple TV / visionOS)
   4) Lightbox (zoom suave, Esc o clic fuera) + Reveal
   ========================================================================== */
(function () {
    "use strict";

    /* ======================================================================
       1. MOTOR DE AGUA CRISTALINA CLÁSICA (512 px · Refracción + Brillo + Bordes Suaves)
       ====================================================================== */
    var WATER = {
        texelPx: 2.6, // resolución alta (512) para anillos cristalinos nítidos como el original
        maxSim: 512,
        wave: 1.78, // propagación clásica de anillos concéntricos limpios
        dampV: 0.982, // caída fluida y natural sin cortarse de golpe
        dampH: 0.991,
        spongeTexels: 28.0, // absorción sedosa en los bordes para evitar rebotes molestos
        normalScale: 14.0, // pendiente cristalina clásica
        refract: 0.036, // perturbance clásica (~0.04) sobre FONDO.jpg vivo
        shine: 0.52, // destello especular cristalino sobre las crestas de agua
        moveRadius: 0.020, // radio fino al deslizar el ratón
        moveStrength: 0.14, // amplitud equilibrada y brillante
        cardStrength: 0.055, // onda delicada bajo tarjetas de cristal
        clickRadius: 0.034, // gota limpia al hacer clic sobre el agua
        clickStrength: 0.34,
        idleMs: 2800
    };

    var VERT = [
        "attribute vec2 aPos;",
        "varying vec2 vUv;",
        "void main() {",
        "  vUv = aPos * 0.5 + 0.5;",
        "  gl_Position = vec4(aPos, 0.0, 1.0);",
        "}"
    ].join("\n");

    var COMMON = [
        "#ifdef GL_FRAGMENT_PRECISION_HIGH",
        "precision highp float;",
        "#else",
        "precision mediump float;",
        "#endif",
        "varying vec2 vUv;",
        "uniform sampler2D uState;",
        "uniform vec2 uTexel;",
        "#ifdef PACKED",
        "float decodeF(vec2 c) { return (c.x + c.y / 255.0) * 4.0 - 2.0; }",
        "vec2 encodeF(float v) {",
        "  float n = clamp(v * 0.25 + 0.5, 0.0, 1.0) * 255.0;",
        "  float hi = floor(n);",
        "  return vec2(hi / 255.0, n - hi);",
        "}",
        "vec2 readS(vec2 uv) { vec4 t = texture2D(uState, uv); return vec2(decodeF(t.rg), decodeF(t.ba)); }",
        "vec4 writeS(vec2 s) { return vec4(encodeF(s.x), encodeF(s.y)); }",
        "#else",
        "vec2 readS(vec2 uv) { return texture2D(uState, uv).rg; }",
        "vec4 writeS(vec2 s) { return vec4(s, 0.0, 1.0); }",
        "#endif"
    ].join("\n");

    var DROP_FRAG = [
        "uniform vec2 uCenter;",
        "uniform float uRadius;",
        "uniform float uStrength;",
        "uniform float uAspect;",
        "void main() {",
        "  vec2 s = readS(vUv);",
        "  vec2 d = vUv - uCenter;",
        "  d.x *= uAspect;",
        "  float drop = max(0.0, 1.0 - length(d) / uRadius);",
        "  drop = 0.5 - cos(drop * 3.14159265) * 0.5;",
        "  s.x = clamp(s.x + drop * uStrength, -0.65, 0.65);",
        "  gl_FragColor = writeS(s);",
        "}"
    ].join("\n");

    var UPDATE_FRAG = [
        "uniform vec2 uSimSize;",
        "uniform float uWave;",
        "uniform float uDampV;",
        "uniform float uDampH;",
        "uniform float uSponge;",
        "void main() {",
        "  vec2 s = readS(vUv);",
        "  float n = readS(vUv + vec2(0.0, uTexel.y)).x;",
        "  float so = readS(vUv - vec2(0.0, uTexel.y)).x;",
        "  float e = readS(vUv + vec2(uTexel.x, 0.0)).x;",
        "  float w = readS(vUv - vec2(uTexel.x, 0.0)).x;",
        "  float avg = (n + so + e + w) * 0.25;",
        "  s.y += (avg - s.x) * uWave;",
        "  s.y *= uDampV;",
        "  s.x += s.y;",
        "  s.x *= uDampH;",
        "  vec2 px = vUv * uSimSize;",
        "  float edge = min(min(px.x, uSimSize.x - px.x), min(px.y, uSimSize.y - px.y));",
        "  float sponge = smoothstep(1.5, uSponge, edge);",
        "  s *= mix(0.45, 1.0, sponge) * step(1.5, edge);",
        "  s = clamp(s, -1.2, 1.2);",
        "  gl_FragColor = writeS(s);",
        "}"
    ].join("\n");

    /* Óptica clásica de agua cristalina (refracción limpia + reflejo especular brillante) */
    var RENDER_FRAG = [
        "uniform sampler2D uBg;",
        "uniform vec2 uCover;",
        "uniform float uAspect;",
        "uniform float uRefract;",
        "uniform float uNormalScale;",
        "uniform float uShine;",
        "float H(vec2 uv) {",
        "#ifdef MANUAL_BILINEAR",
        "  vec2 p = uv / uTexel - 0.5;",
        "  vec2 f = fract(p);",
        "  vec2 b = (floor(p) + 0.5) * uTexel;",
        "  float a = readS(b).x;",
        "  float c = readS(b + vec2(uTexel.x, 0.0)).x;",
        "  float d = readS(b + vec2(0.0, uTexel.y)).x;",
        "  float g = readS(b + uTexel).x;",
        "  return mix(mix(a, c, f.x), mix(d, g, f.x), f.y);",
        "#else",
        "  return readS(uv).x;",
        "#endif",
        "}",
        "void main() {",
        "  float hL = H(vUv - vec2(uTexel.x, 0.0));",
        "  float hR = H(vUv + vec2(uTexel.x, 0.0));",
        "  float hD = H(vUv - vec2(0.0, uTexel.y));",
        "  float hU = H(vUv + vec2(0.0, uTexel.y));",
        "  vec2 grad = vec2(hR - hL, hU - hD) * uNormalScale;",
        "  vec3 nrm = normalize(vec3(-grad, 1.0));",
        "  vec2 screenShift = vec2(nrm.x / max(uAspect, 0.4), nrm.y) * uRefract;",
        "  vec2 sUv = vUv + screenShift;",
        "  vec2 bgUv = vec2((sUv.x - 0.5) * uCover.x + 0.5, (1.0 - 0.22) * (1.0 - uCover.y) + sUv.y * uCover.y);",
        "  vec3 col = texture2D(uBg, clamp(bgUv, 0.0005, 0.9995)).rgb;",
        "  vec3 reflected = reflect(vec3(0.0, 0.0, -1.0), nrm);",
        "  vec3 sunDir = normalize(vec3(-0.52, 0.68, 0.52));",
        "  float spec = pow(max(0.0, dot(reflected, sunDir)), 26.0);",
        "  float waveMask = smoothstep(0.008, 0.14, length(nrm.xy));",
        "  float caustic = max(0.0, dot(nrm.xy, normalize(vec2(-0.55, 0.82)))) * 0.14;",
        "  col += vec3(0.84, 0.98, 1.0) * caustic + vec3(1.0) * (spec * waveMask * uShine);",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"
    ].join("\n");

    function createWaterEngine(canvas) {
        var ctxOpts = {
            alpha: false,
            depth: false,
            stencil: false,
            antialias: false,
            premultipliedAlpha: false,
            preserveDrawingBuffer: false
        };

        var gl = canvas.getContext("webgl2", ctxOpts);
        var isGL2 = !!gl;
        if (!gl) gl = canvas.getContext("webgl", ctxOpts) || canvas.getContext("experimental-webgl", ctxOpts);
        if (!gl) return null;

        var candidates = [];
        if (isGL2) {
            if (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")) {
                candidates.push({ internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, linear: true, packed: false });
            }
            candidates.push({ internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, linear: false, packed: true });
        } else {
            var hf = gl.getExtension("OES_texture_half_float");
            var hfLinear = gl.getExtension("OES_texture_half_float_linear");
            gl.getExtension("EXT_color_buffer_half_float");
            gl.getExtension("WEBGL_color_buffer_float");
            if (hf) {
                candidates.push({ internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, linear: !!hfLinear, packed: false });
            }
            var fl = gl.getExtension("OES_texture_float");
            var flLinear = gl.getExtension("OES_texture_float_linear");
            if (fl) {
                candidates.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.FLOAT, linear: !!flLinear, packed: false });
            }
            candidates.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE, linear: false, packed: true });
        }

        var quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        function compile(type, src) {
            var sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
                gl.deleteShader(sh);
                return null;
            }
            return sh;
        }

        function program(defines, fragBody) {
            var vs = compile(gl.VERTEX_SHADER, VERT);
            var fs = compile(gl.FRAGMENT_SHADER, defines + COMMON + "\n" + fragBody);
            if (!vs || !fs) return null;
            var p = gl.createProgram();
            gl.attachShader(p, vs);
            gl.attachShader(p, fs);
            gl.bindAttribLocation(p, 0, "aPos");
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
            var cache = {};
            p.u = function (name) {
                if (!(name in cache)) cache[name] = gl.getUniformLocation(p, name);
                return cache[name];
            };
            return p;
        }

        function makeTarget(mode, w, h) {
            var tex = gl.createTexture();
            var filter = mode.linear ? gl.LINEAR : gl.NEAREST;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, mode.internal, w, h, 0, mode.format, mode.type, null);
            var fbo = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            if (!ok) {
                gl.deleteFramebuffer(fbo);
                gl.deleteTexture(tex);
                return null;
            }
            return { tex: tex, fbo: fbo };
        }

        function destroyTarget(t) {
            if (!t) return;
            gl.deleteFramebuffer(t.fbo);
            gl.deleteTexture(t.tex);
        }

        var mode = null;
        var progs = null;
        var A = null;
        var B = null;
        var simW = 0;
        var simH = 0;

        function buildPrograms(m) {
            var defs = (m.packed ? "#define PACKED\n" : "") + (!m.linear ? "#define MANUAL_BILINEAR\n" : "");
            var drop = program(defs, DROP_FRAG);
            var update = program(defs, UPDATE_FRAG);
            var render = program(defs, RENDER_FRAG);
            return drop && update && render ? { drop: drop, update: update, render: render } : null;
        }

        function simSizeFor(cssW, cssH) {
            var w = Math.max(128, Math.min(WATER.maxSim, Math.round(cssW / WATER.texelPx)));
            var h = Math.max(96, Math.round(w * (cssH / Math.max(cssW, 1))));
            return [w, h];
        }

        var initSize = simSizeFor(window.innerWidth || 1280, window.innerHeight || 800);
        for (var i = 0; i < candidates.length && !mode; i++) {
            var c = candidates[i];
            var tA = makeTarget(c, initSize[0], initSize[1]);
            var tB = tA ? makeTarget(c, initSize[0], initSize[1]) : null;
            var pr = tA && tB ? buildPrograms(c) : null;
            if (tA && tB && pr) {
                mode = c;
                progs = pr;
                A = tA;
                B = tB;
                simW = initSize[0];
                simH = initSize[1];
            } else {
                destroyTarget(tA);
                destroyTarget(tB);
            }
        }
        if (!mode) return null;

        function clearTargets() {
            if (mode.packed) gl.clearColor(127 / 255, 128 / 255, 127 / 255, 128 / 255);
            else gl.clearColor(0, 0, 0, 1);
            [A, B].forEach(function (t) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
                gl.clear(gl.COLOR_BUFFER_BIT);
            });
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        clearTargets();

        function resizeSim(cssW, cssH) {
            var s = simSizeFor(cssW, cssH);
            if (s[0] === simW && s[1] === simH) return;
            var nA = makeTarget(mode, s[0], s[1]);
            var nB = nA ? makeTarget(mode, s[0], s[1]) : null;
            if (!nA || !nB) {
                destroyTarget(nA);
                destroyTarget(nB);
                return;
            }
            destroyTarget(A);
            destroyTarget(B);
            A = nA;
            B = nB;
            simW = s[0];
            simH = s[1];
            clearTargets();
        }

        function drawQuad() {
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        function swap() {
            var t = A;
            A = B;
            B = t;
        }

        function bindState(p) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, A.tex);
            gl.uniform1i(p.u("uState"), 0);
            gl.uniform2f(p.u("uTexel"), 1 / simW, 1 / simH);
        }

        var bgTex = null;
        var imgAspect = 576 / 1024;
        var cover = [1, 1];
        var viewAspect = 1;

        function setBackground(img) {
            bgTex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, bgTex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            imgAspect = (img.naturalWidth || 576) / (img.naturalHeight || 1024);
        }

        function resize() {
            var w = window.innerWidth || 1;
            var h = window.innerHeight || 1;
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.max(1, Math.round(w * dpr));
            canvas.height = Math.max(1, Math.round(h * dpr));
            viewAspect = w / h;
            cover = viewAspect > imgAspect ? [1, imgAspect / viewAspect] : [viewAspect / imgAspect, 1];
            resizeSim(w, h);
        }

        function step() {
            var p = progs.update;
            gl.bindFramebuffer(gl.FRAMEBUFFER, B.fbo);
            gl.viewport(0, 0, simW, simH);
            gl.useProgram(p);
            bindState(p);
            gl.uniform2f(p.u("uSimSize"), simW, simH);
            gl.uniform1f(p.u("uWave"), WATER.wave);
            gl.uniform1f(p.u("uDampV"), WATER.dampV);
            gl.uniform1f(p.u("uDampH"), WATER.dampH);
            gl.uniform1f(p.u("uSponge"), WATER.spongeTexels);
            drawQuad();
            swap();
        }

        function drop(clientX, clientY, radius, strength) {
            var p = progs.drop;
            gl.bindFramebuffer(gl.FRAMEBUFFER, B.fbo);
            gl.viewport(0, 0, simW, simH);
            gl.useProgram(p);
            bindState(p);
            gl.uniform2f(p.u("uCenter"), clientX / (window.innerWidth || 1), 1 - clientY / (window.innerHeight || 1));
            gl.uniform1f(p.u("uRadius"), radius);
            gl.uniform1f(p.u("uStrength"), strength);
            gl.uniform1f(p.u("uAspect"), viewAspect);
            drawQuad();
            swap();
        }

        function render() {
            if (!bgTex) return;
            var p = progs.render;
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.useProgram(p);
            bindState(p);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, bgTex);
            gl.uniform1i(p.u("uBg"), 1);
            gl.uniform2f(p.u("uCover"), cover[0], cover[1]);
            gl.uniform1f(p.u("uAspect"), viewAspect);
            gl.uniform1f(p.u("uRefract"), WATER.refract);
            gl.uniform1f(p.u("uNormalScale"), WATER.normalScale);
            gl.uniform1f(p.u("uShine"), WATER.shine);
            drawQuad();
        }

        return {
            gl: gl,
            mode: (isGL2 ? "webgl2" : "webgl1") + (mode.packed ? "-rgba8" : "-half-float"),
            setBackground: setBackground,
            resize: resize,
            step: step,
            drop: drop,
            render: render,
            clear: clearTargets
        };
    }

    function initWater() {
        var bg = document.querySelector(".ripple-background");
        var btn = document.getElementById("toggle-water");
        if (!bg) return;

        var stored = null;
        try {
            stored = localStorage.getItem("waterEffect");
        } catch (e) {}
        var enabled = stored !== "off";

        function syncButton(available) {
            if (!btn) return;
            btn.classList.toggle("off", !enabled || !available);
            btn.setAttribute("aria-pressed", enabled && available ? "true" : "false");
            btn.title = !available
                ? "El efecto agua no está disponible en este navegador"
                : enabled
                  ? "Pausar el efecto agua"
                  : "Activar el efecto agua";
        }

        var canvas = document.createElement("canvas");
        canvas.className = "water-canvas";
        canvas.setAttribute("aria-hidden", "true");
        bg.insertAdjacentElement("afterend", canvas);

        var engine = null;
        try {
            engine = createWaterEngine(canvas);
        } catch (e) {
            engine = null;
        }

        if (!engine) {
            canvas.remove();
            syncButton(false);
            if (btn) {
                btn.addEventListener("click", function () {
                    enabled = !enabled;
                    try {
                        localStorage.setItem("waterEffect", enabled ? "on" : "off");
                    } catch (e) {}
                    syncButton(false);
                });
            }
            return;
        }

        var ready = false;
        var rafId = 0;
        var lastTime = 0;
        var acc = 0;
        var activeUntil = 0;
        var dropCount = 0;

        window.__water = {
            mode: engine.mode,
            isReady: function () {
                return ready;
            },
            isEnabled: function () {
                return enabled;
            },
            drops: function () {
                return dropCount;
            },
            triggerDrop: function (x, y) {
                if (!enabled || !ready) return;
                dropCount++;
                engine.drop(x, y, WATER.clickRadius, WATER.clickStrength);
                wake();
            }
        };
        canvas.dataset.mode = engine.mode;

        function frame(now) {
            rafId = 0;
            if (!enabled || !ready) return;
            var dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
            lastTime = now;
            acc += dt;
            var n = 0;
            while (acc >= 1 / 60 && n < 3) {
                engine.step();
                acc -= 1 / 60;
                n++;
            }
            engine.render();
            if (now < activeUntil) {
                rafId = requestAnimationFrame(frame);
            } else {
                lastTime = 0;
                acc = 0;
                engine.clear();
                engine.render();
            }
        }

        function wake() {
            activeUntil = performance.now() + WATER.idleMs;
            if (!rafId && enabled && ready) {
                rafId = requestAnimationFrame(frame);
            }
        }

        function applyState() {
            syncButton(true);
            canvas.classList.toggle("is-off", !enabled);
            if (!enabled && rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
                lastTime = 0;
                acc = 0;
            }
            engine.clear();
            if (ready) engine.render();
        }

        var img = new Image();
        img.decoding = "async";
        img.onload = function () {
            try {
                engine.setBackground(img);
            } catch (e) {
                canvas.remove();
                syncButton(false);
                return;
            }
            engine.resize();
            engine.render();
            ready = true;
            requestAnimationFrame(function () {
                canvas.classList.add("is-ready");
                if (enabled) {
                    engine.drop((window.innerWidth || 1200) * 0.5, (window.innerHeight || 800) * 0.44, 0.028, 0.18);
                    wake();
                }
            });
        };
        img.src = "FONDO.jpg";

        var resizeTimer = 0;
        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (!ready) return;
                engine.resize();
                engine.render();
            }, 100);
        });

        canvas.addEventListener("webglcontextlost", function (e) {
            e.preventDefault();
            ready = false;
            canvas.classList.remove("is-ready");
        });

        var strictBlock =
            ".island-nav, .water-pill-btn, .scroll-explore-btn, .lightbox-modal, .scripts-hero-card, a, button, input";
        var glassCard = ".ios-glass";
        var lastX = -1e4;
        var lastY = -1e4;
        var lastT = 0;

        window.addEventListener(
            "pointermove",
            function (e) {
                if (!enabled || !ready || e.pointerType === "touch" || e.buttons !== 0) return;
                var now = performance.now();
                var dx = e.clientX - lastX;
                var dy = e.clientY - lastY;
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 9 || now - lastT < 20) return;
                lastX = e.clientX;
                lastY = e.clientY;
                lastT = now;

                var t = e.target;
                if (t && t.closest && t.closest(strictBlock)) return;

                var overCard = t && t.closest && t.closest(glassCard);
                var cap = overCard ? WATER.cardStrength : WATER.moveStrength;
                var base = overCard ? 0.035 : 0.085;
                var strength = Math.min(cap, base + dist * 0.0014);

                dropCount++;
                engine.drop(e.clientX, e.clientY, WATER.moveRadius, strength);
                wake();
            },
            { passive: true }
        );

        window.addEventListener(
            "pointerdown",
            function (e) {
                if (!enabled || !ready) return;
                var t = e.target;
                if (t && t.closest && (t.closest(strictBlock) || t.closest(glassCard))) return;
                dropCount++;
                engine.drop(e.clientX, e.clientY, WATER.clickRadius, WATER.clickStrength);
                wake();
            },
            { passive: true }
        );

        if (btn) {
            btn.addEventListener("click", function () {
                enabled = !enabled;
                try {
                    localStorage.setItem("waterEffect", enabled ? "on" : "off");
                } catch (e) {}
                applyState();
            });
        }

        applyState();
    }

    /* ======================================================================
       2. DYNAMIC ISLAND — píldora deslizante elástica
       ====================================================================== */
    function initIsland() {
        var links = document.querySelector(".island-links");
        if (!links) return;
        var items = links.querySelectorAll(".island-link");
        var active = links.querySelector(".island-link.active");
        var glider = document.createElement("span");
        glider.className = "island-glider";
        glider.setAttribute("aria-hidden", "true");
        links.insertBefore(glider, links.firstChild);

        function moveTo(el) {
            if (!el) {
                glider.style.opacity = "0";
                return;
            }
            glider.style.opacity = "1";
            glider.style.width = el.offsetWidth + "px";
            glider.style.transform = "translateX(" + el.offsetLeft + "px)";
        }

        glider.style.transition = "none";
        moveTo(active);
        links.classList.add("has-glider");
        void glider.offsetWidth;
        glider.style.transition = "";

        items.forEach(function (el) {
            el.addEventListener("mouseenter", function () {
                moveTo(el);
            });
            el.addEventListener("focus", function () {
                moveTo(el);
            });
        });
        links.addEventListener("mouseleave", function () {
            moveTo(active);
        });
        links.addEventListener("focusout", function (e) {
            if (!links.contains(e.relatedTarget)) moveTo(active);
        });
        window.addEventListener("resize", function () {
            moveTo(active);
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                glider.style.transition = "none";
                moveTo(active);
                void glider.offsetWidth;
                glider.style.transition = "";
            });
        }
    }

    /* ======================================================================
       3. INCLINACIÓN 3D + REFLEJO RADIAL CRISTALINO (Apple TV / visionOS)
       Desactivado automáticamente en pantallas táctiles y sobre el carrusel.
       ====================================================================== */
    function initCardTilt() {
        var canHover =
            window.matchMedia &&
            window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!canHover) return;

        var selector = [
            ".about-card",
            ".cv-photo-card",
            ".cv-badges-card",
            ".cv-main-card",
            ".cert-showcase-card",
            ".project-card.showcase-card",
            ".contact-card"
        ].join(", ");

        var cards = document.querySelectorAll(selector);
        cards.forEach(function (card) {
            if (card.classList.contains("scripts-hero-card")) return;
            card.classList.add("tilt-surface");

            /* Las tarjetas muy altas usan un ángulo ligeramente menor para máxima suavidad */
            var maxDeg = card.classList.contains("cv-main-card") ? 2.4 : 3.5;

            card.addEventListener("pointerenter", function (e) {
                if (e.pointerType && e.pointerType !== "mouse") return;
                card.classList.add("is-tilting");
                card.style.setProperty("--glare-o", "1");
            });

            card.addEventListener("pointermove", function (e) {
                if (e.pointerType && e.pointerType !== "mouse") return;
                var rect = card.getBoundingClientRect();
                if (!rect.width || !rect.height) return;

                var px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                var py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

                var ry = ((px - 0.5) * 2 * maxDeg).toFixed(2) + "deg";
                var rx = ((0.5 - py) * 2 * maxDeg).toFixed(2) + "deg";

                card.style.setProperty("--rx", rx);
                card.style.setProperty("--ry", ry);
                card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
                card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
                card.style.setProperty("--glare-o", "1");
            });

            card.addEventListener("pointerleave", function () {
                card.classList.remove("is-tilting");
                card.style.setProperty("--rx", "0deg");
                card.style.setProperty("--ry", "0deg");
                card.style.setProperty("--glare-o", "0");
            });
        });
    }

    /* ======================================================================
       4. LIGHTBOX (clic fuera o Esc para cerrar)
       ====================================================================== */
    function initLightbox() {
        var modal = document.querySelector(".lightbox-modal");
        if (!modal) return;
        var modalImg = modal.querySelector("img");
        var closeBtn = modal.querySelector(".lightbox-close-btn");
        var lastTrigger = null;

        function open(trigger) {
            var src = trigger.getAttribute("data-lightbox");
            if (!src || !modalImg) return;
            lastTrigger = trigger;
            modalImg.src = src;
            modalImg.alt = trigger.getAttribute("data-alt") || "Vista ampliada";
            modal.classList.add("on");
            document.documentElement.style.overflow = "hidden";
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        }

        function close() {
            if (!modal.classList.contains("on")) return;
            modal.classList.remove("on");
            document.documentElement.style.overflow = "";
            if (lastTrigger) lastTrigger.focus({ preventScroll: true });
        }

        document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
            trigger.addEventListener("click", function (e) {
                e.preventDefault();
                open(trigger);
            });
            if (trigger.tagName !== "BUTTON") {
                trigger.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        open(trigger);
                    }
                });
            }
        });

        modal.addEventListener("click", close);
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") close();
        });
    }

    /* ======================================================================
       5. REVEAL SUAVE AL HACER SCROLL
       ====================================================================== */
    function initReveal() {
        var items = document.querySelectorAll(".reveal");
        if (!items.length) return;
        if (!("IntersectionObserver" in window)) {
            items.forEach(function (el) {
                el.classList.add("active");
            });
            return;
        }
        var io = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("active");
                        io.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
        );
        items.forEach(function (el) {
            io.observe(el);
        });
    }

    function boot() {
        initWater();
        initIsland();
        initCardTilt();
        initLightbox();
        initReveal();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
