/* ==========================================================================
   PORTAFOLIO INTERACTIVO — CARRUSEL DE 3 HERRAMIENTAS REALES
   1) NitroSense Aero v2.6 · 2) Hardware Bench Check · 3) Mini Cisco Packet Tracer
   ========================================================================== */
(function () {
    "use strict";

    /* ----------------------------------------------------------------------
       0. CARRUSEL SUAVE (Solo botones/puntos; jamás se dispara al arrastrar nodos)
       ---------------------------------------------------------------------- */
    var slideMeta = [
        {
            label: "1 / 3 · NitroSense Aero v2.6",
            tags: ["BASH / LINUX", "LINUWU-SENSE", "CACHYOS"],
            desc: "Controlador térmico Frutiger Aero creado para mi Acer Nitro V15 en CachyOS. Regula al vuelo las turbinas y los perfiles de frecuencia del Core i9 y la RTX 5050."
        },
        {
            label: "2 / 3 · Hardware Bench Check",
            tags: ["PYTHON", "DIAGNÓSTICO", "BANCO DE PRUEBAS"],
            desc: "Utilidad visual pensada para agilizar las revisiones en taller técnico. Comprueba paso a paso la estabilidad de CPU, memoria RAM, salud SMART del NVMe, gráfica y voltajes."
        },
        {
            label: "3 / 3 · Mini Cisco Packet Tracer",
            tags: ["CISCO IOS", "REDES LAN", "INTERACTIVO"],
            desc: "Pequeño laboratorio inspirado en mis prácticas de redes en SMIX. Permite mover los equipos, cablear la topología y levantar el Router mediante comandos reales de Cisco IOS."
        }
    ];

    var currentSlide = 0;
    var track = document.getElementById("scriptsCarouselTrack");
    var slideLabelEl = document.getElementById("carouselSlideLabel");
    var prevBtn = document.getElementById("carouselPrev");
    var nextBtn = document.getElementById("carouselNext");
    var dots = document.querySelectorAll(".carousel-dot");
    var tagsWrap = document.getElementById("dynamicScriptTags");
    var descEl = document.getElementById("dynamicScriptDesc");

    function goToSlide(index) {
        if (!track) return;
        currentSlide = (index + slideMeta.length) % slideMeta.length;
        track.style.transform = "translateX(-" + currentSlide * 100 + "%)";

        var meta = slideMeta[currentSlide];
        if (slideLabelEl) slideLabelEl.textContent = meta.label;
        dots.forEach(function (d, i) {
            d.classList.toggle("active", i === currentSlide);
            d.setAttribute("aria-selected", i === currentSlide ? "true" : "false");
        });

        if (tagsWrap) {
            tagsWrap.innerHTML = meta.tags
                .map(function (t) {
                    return '<span class="tag-pill">' + t + "</span>";
                })
                .join("");
        }
        if (descEl) {
            descEl.textContent = meta.desc;
        }
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", function () {
            goToSlide(currentSlide - 1);
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener("click", function () {
            goToSlide(currentSlide + 1);
        });
    }
    dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
            var idx = parseInt(dot.getAttribute("data-slide") || "0", 10);
            goToSlide(idx);
        });
    });

    /* ----------------------------------------------------------------------
       1. SLIDE 1 — NITROSENSE AERO v2.6 (Control Térmico & Energía)
       ---------------------------------------------------------------------- */
    (function initNitroSenseAero() {
        var startBtn = document.getElementById("startAeroBtn");
        var overlay = document.getElementById("aeroStartOverlay");
        if (!startBtn || !overlay) return;

        var fanProfiles = {
            "1": {
                modeLabel: "🌿 AUTO (BIOS)",
                cpuRpm: 3980,
                gpuRpm: 4010,
                fanBar: 58,
                tempOffset: 0,
                msg: "Modo Auto (BIOS) activado vía Linuwu-Sense."
            },
            "2": {
                modeLabel: "❄️ BRISA (50%)",
                cpuRpm: 2850,
                gpuRpm: 2910,
                fanBar: 48,
                tempOffset: 2,
                msg: "Turbinas fijadas en Brisa suave al 50%."
            },
            "3": {
                modeLabel: "🌪️ TURBO (100%)",
                cpuRpm: 5820,
                gpuRpm: 6120,
                fanBar: 98,
                tempOffset: -6,
                msg: " Flujo máximo Turbo 100% activado en ambas turbinas."
            }
        };

        var powerProfiles = {
            "6": {
                perfLabel: "🌐 AERO 100%",
                cpuLoad: 44,
                gpuLoad: 38,
                freq: 4.85,
                gpuWatt: 62,
                cpuTemp: 63,
                gpuTemp: 54,
                msg: "Perfil Aero 100% activo · Frecuencia máxima en Core i9-13900H."
            },
            "7": {
                perfLabel: "💠 GAMING 90%",
                cpuLoad: 18,
                gpuLoad: 14,
                freq: 2.65,
                gpuWatt: 24,
                cpuTemp: 49,
                gpuTemp: 41,
                msg: "Perfil Gaming 90% (Sweet Spot) aplicado con eficiencia térmica."
            },
            "8": {
                perfLabel: "🍃 ECO FRESCO",
                cpuLoad: 8,
                gpuLoad: 0,
                freq: 0.85,
                gpuWatt: 3,
                cpuTemp: 43,
                gpuTemp: 37,
                msg: "Modo Eco activo · Consumo mínimo y silencio en batería."
            }
        };

        var activeFan = "1";
        var activePower = "7";
        var isStarted = false;
        var tickTimer = 0;

        var clockEl = document.getElementById("aeroClock");
        var cpuTempEl = document.getElementById("aeroCpuTemp");
        var cpuBarEl = document.getElementById("aeroCpuBar");
        var cpuPctEl = document.getElementById("aeroCpuPct");
        var cpuFreqEl = document.getElementById("aeroCpuFreq");
        var gpuTempEl = document.getElementById("aeroGpuTemp");
        var gpuBarEl = document.getElementById("aeroGpuBar");
        var gpuPctEl = document.getElementById("aeroGpuPct");
        var gpuWattEl = document.getElementById("aeroGpuWatt");
        var perfLabelEl = document.getElementById("aeroPerfLabel");
        var modeLabelEl = document.getElementById("aeroFanModeLabel");
        var cpuRpmEl = document.getElementById("aeroCpuRpm");
        var cpuFanBarEl = document.getElementById("aeroCpuFanBar");
        var gpuRpmEl = document.getElementById("aeroGpuRpm");
        var gpuFanBarEl = document.getElementById("aeroGpuFanBar");
        var statusMsgEl = document.getElementById("aeroStatusMsg");

        function updateClock() {
            if (!clockEl) return;
            var d = new Date();
            var hh = String(d.getHours()).padStart(2, "0");
            var mm = String(d.getMinutes()).padStart(2, "0");
            var ss = String(d.getSeconds()).padStart(2, "0");
            clockEl.textContent = hh + ":" + mm + ":" + ss;
        }

        function renderAero(jitter) {
            var f = fanProfiles[activeFan];
            var p = powerProfiles[activePower];
            var jT = jitter ? Math.floor(Math.random() * 3) - 1 : 0;
            var jR = jitter ? Math.floor(Math.random() * 60) - 30 : 0;
            var jL = jitter ? Math.floor(Math.random() * 5) - 2 : 0;

            var cTemp = Math.max(36, p.cpuTemp + f.tempOffset + jT);
            var gTemp = Math.max(33, p.gpuTemp + Math.round(f.tempOffset * 0.7) + jT);
            var cLoad = Math.min(100, Math.max(4, p.cpuLoad + jL));
            var gLoad = p.gpuLoad === 0 ? 0 : Math.min(100, Math.max(2, p.gpuLoad + jL));
            var cRpm = f.cpuRpm + jR;
            var gRpm = f.gpuRpm + jR;

            if (cpuTempEl) cpuTempEl.textContent = cTemp + "°C";
            if (cpuBarEl) cpuBarEl.style.width = Math.max(10, cLoad) + "%";
            if (cpuPctEl) cpuPctEl.textContent = cLoad + "%";
            if (cpuFreqEl) cpuFreqEl.textContent = p.freq.toFixed(2) + " GHz";

            if (gpuTempEl) gpuTempEl.textContent = gTemp + "°C";
            if (gpuBarEl) gpuBarEl.style.width = gLoad + "%";
            if (gpuPctEl) gpuPctEl.textContent = gLoad + "%";
            if (gpuWattEl) gpuWattEl.textContent = p.gpuWatt + " W";
            if (perfLabelEl) perfLabelEl.textContent = p.perfLabel;

            if (modeLabelEl) modeLabelEl.textContent = f.modeLabel;
            if (cpuRpmEl) cpuRpmEl.textContent = cRpm + " RPM";
            if (cpuFanBarEl) cpuFanBarEl.style.width = f.fanBar + "%";
            if (gpuRpmEl) gpuRpmEl.textContent = gRpm + " RPM";
            if (gpuFanBarEl) gpuFanBarEl.style.width = Math.min(100, f.fanBar + 3) + "%";
        }

        document.querySelectorAll("[data-aero-fan]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                activeFan = btn.getAttribute("data-aero-fan") || "1";
                document.querySelectorAll("[data-aero-fan]").forEach(function (b) {
                    b.classList.toggle("active", b === btn);
                });
                if (statusMsgEl) statusMsgEl.textContent = "🫧 " + fanProfiles[activeFan].msg;
                renderAero(false);
            });
        });

        document.querySelectorAll("[data-aero-pwr]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                activePower = btn.getAttribute("data-aero-pwr") || "7";
                document.querySelectorAll("[data-aero-pwr]").forEach(function (b) {
                    b.classList.toggle("active", b === btn);
                });
                if (statusMsgEl) statusMsgEl.textContent = "🫧 " + powerProfiles[activePower].msg;
                renderAero(false);
            });
        });

        startBtn.addEventListener("click", function () {
            if (isStarted) return;
            isStarted = true;
            overlay.classList.add("started");
            updateClock();
            renderAero(false);
            tickTimer = window.setInterval(function () {
                updateClock();
                renderAero(true);
            }, 1400);
        });

        updateClock();
    })();

    /* ----------------------------------------------------------------------
       2. SLIDE 2 — HARDWARE BENCH CHECK (Entorno gráfico moderno paso a paso)
       ---------------------------------------------------------------------- */
    (function initHardwareBench() {
        var startBtn = document.getElementById("startBenchBtn");
        var overlay = document.getElementById("benchStartOverlay");
        var rerunBtn = document.getElementById("benchRerunBtn");
        var statePill = document.getElementById("benchStatePill");
        var footerEl = document.getElementById("benchSummaryFooter");
        var summaryTextEl = document.getElementById("benchSummaryText");
        var rows = document.querySelectorAll(".bench-row");

        if (!startBtn || !overlay || !rows.length) return;

        var results = [
            "Estable · 46°C",
            "0 errores · Dual OK",
            "Salud 99% · SMART OK",
            "VRAM limpia · OK",
            "12.04V / 5.02V · OK"
        ];

        var running = false;

        function resetRows() {
            rows.forEach(function (row) {
                row.classList.remove("scanning", "passed");
                var bar = row.querySelector(".bench-progress-fill");
                var res = row.querySelector(".bench-mod-result");
                if (bar) bar.style.width = "0%";
                if (res) res.innerHTML = "<span>En espera</span>";
            });
            if (statePill) {
                statePill.classList.remove("done");
                statePill.textContent = "Analizando...";
            }
            if (footerEl) footerEl.classList.remove("complete");
            if (summaryTextEl) summaryTextEl.textContent = "Ejecutando comprobaciones eléctricas y de estabilidad...";
            if (rerunBtn) rerunBtn.style.display = "none";
        }

        function runDiagnosticSequence() {
            if (running) return;
            running = true;
            resetRows();

            var step = 0;
            function nextModule() {
                if (step >= rows.length) {
                    running = false;
                    if (statePill) {
                        statePill.classList.add("done");
                        statePill.textContent = "Salud Óptima · 5/5";
                    }
                    if (footerEl) footerEl.classList.add("complete");
                    if (summaryTextEl) {
                        summaryTextEl.innerHTML =
                            '<i class="fas fa-circle-check"></i> Diagnóstico completado: todos los componentes superaron la prueba sin fallos.';
                    }
                    if (rerunBtn) rerunBtn.style.display = "inline-block";
                    return;
                }

                var row = rows[step];
                var bar = row.querySelector(".bench-progress-fill");
                var res = row.querySelector(".bench-mod-result");
                row.classList.add("scanning");
                if (res) res.innerHTML = "<span>Verificando...</span>";

                requestAnimationFrame(function () {
                    if (bar) bar.style.width = "100%";
                });

                var idx = step;
                window.setTimeout(function () {
                    row.classList.remove("scanning");
                    row.classList.add("passed");
                    if (res) {
                        res.innerHTML = '<i class="fas fa-check"></i> <span>' + results[idx] + "</span>";
                    }
                    step++;
                    nextModule();
                }, 560);
            }

            nextModule();
        }

        startBtn.addEventListener("click", function () {
            overlay.classList.add("started");
            runDiagnosticSequence();
        });

        if (rerunBtn) {
            rerunBtn.addEventListener("click", runDiagnosticSequence);
        }
    })();

    /* ----------------------------------------------------------------------
       3. SLIDE 3 — MINI CISCO PACKET TRACER (Cero parpadeos + PDU + Equipos)
       ---------------------------------------------------------------------- */
    (function initMiniPacketTracer() {
        var startBtn = document.getElementById("startPtBtn");
        var overlay = document.getElementById("ptStartOverlay");
        var canvas = document.getElementById("ptCanvas");
        var svgLayer = document.getElementById("ptCablesSvg");
        var cableModeBtn = document.getElementById("ptCableModeBtn");
        var cutModeBtn = document.getElementById("ptCutModeBtn");
        var sendPduBtn = document.getElementById("ptSendPduBtn");
        var openRouterCliBtn = document.getElementById("ptOpenRouterCliBtn");
        var resetBtn = document.getElementById("ptResetBtn");
        var statusStripEl = document.getElementById("ptStatusStrip");
        var hintStatusEl = document.getElementById("ptHintStatus");

        var cliDrawer = document.getElementById("ptCliDrawer");
        var cliTitleEl = document.getElementById("ptCliTitle");
        var cliChipsEl = document.getElementById("ptCliChips");
        var cliLogEl = document.getElementById("ptCliLog");
        var cliPromptEl = document.getElementById("ptCliPrompt");
        var cliForm = document.getElementById("ptCliForm");
        var cliInput = document.getElementById("ptCliInput");
        var cliHintBtn = document.getElementById("ptCliHintBtn");
        var cliCloseBtn = document.getElementById("ptCliCloseBtn");

        var devicePanel = document.getElementById("ptDevicePanel");
        var panelTitleEl = document.getElementById("ptPanelTitle");
        var panelBodyEl = document.getElementById("ptPanelBody");
        var panelCloseBtn = document.getElementById("ptPanelCloseBtn");

        var step1El = document.getElementById("ptStep1");
        var step2El = document.getElementById("ptStep2");
        var step3El = document.getElementById("ptStep3");
        var winBadgeEl = document.getElementById("ptWinBadge");

        if (!startBtn || !overlay || !canvas || !svgLayer) return;

        var SVG_NS = "http://www.w3.org/2000/svg";
        var linksGroup = document.createElementNS(SVG_NS, "g");
        var elasticLine = document.createElementNS(SVG_NS, "line");
        elasticLine.setAttribute("stroke", "#0284c7");
        elasticLine.setAttribute("stroke-width", "2.4");
        elasticLine.setAttribute("stroke-dasharray", "6 5");
        elasticLine.style.display = "none";
        var fxGroup = document.createElementNS(SVG_NS, "g");
        svgLayer.appendChild(linksGroup);
        svgLayer.appendChild(elasticLine);
        svgLayer.appendChild(fxGroup);

        /* Bloqueo total de propagación táctil/puntero hacia el carrusel */
        ["pointerdown", "pointermove", "touchstart", "touchmove"].forEach(function (evName) {
            canvas.addEventListener(evName, function (e) {
                e.stopPropagation();
            });
        });

        var coreIds = ["pc1", "sw", "router", "server", "pc2"];
        var initialPositions = {
            pc1: { x: 12, y: 38, title: "PC-1", ip: "192.168.1.11", kind: "host" },
            sw: { x: 32, y: 58, title: "Switch", ip: "SW-2960", kind: "switch" },
            router: { x: 52, y: 36, title: "Router", ip: "g0/0 down", kind: "router" },
            server: { x: 72, y: 58, title: "Servidor", ip: "192.168.1.10", kind: "server" },
            pc2: { x: 88, y: 38, title: "PC-2", ip: "192.168.1.12", kind: "host" }
        };

        var extraTemplates = {
            laptop: {
                title: "Laptop",
                baseIp: "192.168.1.15",
                kind: "host",
                svg:
                    '<svg viewBox="0 0 36 36" fill="none">' +
                    '<rect x="6" y="7" width="24" height="15" rx="2.4" fill="#1e293b" stroke="#0284c7" stroke-width="1.5"/>' +
                    '<rect x="8.2" y="9.2" width="19.6" height="10.6" rx="1.2" fill="#38bdf8"/>' +
                    '<path d="M3 23.5h30l-2.4 3.5H5.4L3 23.5z" fill="#475569"/>' +
                    '<rect x="14" y="24.3" width="8" height="1.2" rx="0.6" fill="#bae6fd"/>' +
                    "</svg>"
            },
            firewall: {
                title: "Firewall",
                baseIp: "ASA-5506",
                kind: "firewall",
                svg:
                    '<svg viewBox="0 0 36 36" fill="none">' +
                    '<rect x="5" y="9" width="26" height="18" rx="3" fill="#ea580c" stroke="#9a3412" stroke-width="1.4"/>' +
                    '<line x1="5" y1="15" x2="31" y2="15" stroke="#fed7aa" stroke-width="1.3"/>' +
                    '<line x1="5" y1="21" x2="31" y2="21" stroke="#fed7aa" stroke-width="1.3"/>' +
                    '<line x1="14" y1="9" x2="14" y2="15" stroke="#fed7aa" stroke-width="1.3"/>' +
                    '<line x1="23" y1="15" x2="23" y2="21" stroke="#fed7aa" stroke-width="1.3"/>' +
                    '<line x1="14" y1="21" x2="14" y2="27" stroke="#fed7aa" stroke-width="1.3"/>' +
                    '<circle cx="27" cy="12" r="1.3" fill="#4ade80"/>' +
                    "</svg>"
            },
            wifi: {
                title: "Wi-Fi AP",
                baseIp: "AIR-AP",
                kind: "wifi",
                svg:
                    '<svg viewBox="0 0 36 36" fill="none">' +
                    '<path d="M10 13a11 11 0 0 1 16 0" stroke="#0284c7" stroke-width="1.8" stroke-linecap="round"/>' +
                    '<path d="M13 16.5a6.8 6.8 0 0 1 10 0" stroke="#0ea5e9" stroke-width="1.8" stroke-linecap="round"/>' +
                    '<rect x="7" y="21" width="22" height="7" rx="3.5" fill="#0369a1" stroke="#0284c7" stroke-width="1.3"/>' +
                    '<circle cx="13" cy="24.5" r="1.3" fill="#4ade80"/>' +
                    '<circle cx="18" cy="24.5" r="1.3" fill="#38bdf8"/>' +
                    "</svg>"
            },
            printer: {
                title: "Impresora",
                baseIp: "192.168.1.50",
                kind: "printer",
                svg:
                    '<svg viewBox="0 0 36 36" fill="none">' +
                    '<rect x="10" y="5" width="16" height="8" rx="1.2" fill="#f8fafc" stroke="#64748b" stroke-width="1.3"/>' +
                    '<rect x="5" y="12" width="26" height="13" rx="3" fill="#0284c7" stroke="#0369a1" stroke-width="1.4"/>' +
                    '<rect x="10" y="21" width="16" height="9" rx="1.2" fill="#ffffff" stroke="#64748b" stroke-width="1.3"/>' +
                    '<line x1="13" y1="24.5" x2="23" y2="24.5" stroke="#38bdf8" stroke-width="1.4"/>' +
                    '<circle cx="26.5" cy="16" r="1.3" fill="#4ade80"/>' +
                    "</svg>"
            }
        };

        var nodes = {};
        var extraCounter = 0;
        var cables = [];
        var toolMode = "none"; // 'none' | 'cable' | 'cut' | 'pdu'
        var firstSelectedNode = null;
        var pduSourceNode = null;
        var activeDeviceCli = null;
        var animatingPacket = false;

        var routerState = {
            iosMode: "user", // 'user' | 'priv' | 'config' | 'if'
            ipConfigured: false,
            ipAddress: "unassigned",
            subnetMask: "255.255.255.0",
            isUp: false
        };

        var serverServices = {
            http: true,
            dns: true,
            dhcp: true
        };

        var firewallAllow = true;
        var pingSucceeded = false;

        function setStatus(msg, tone) {
            if (hintStatusEl) hintStatusEl.textContent = msg;
            if (statusStripEl) {
                statusStripEl.classList.remove("is-error", "is-ok");
                if (tone === "error") statusStripEl.classList.add("is-error");
                if (tone === "ok") statusStripEl.classList.add("is-ok");
            }
        }

        function registerNodeElement(el, id, cfg, isExtra) {
            nodes[id] = {
                id: id,
                el: el,
                x: cfg.x,
                y: cfg.y,
                title: cfg.title,
                ip: cfg.ip,
                kind: cfg.kind,
                isExtra: Boolean(isExtra)
            };
            bindNodeInteractions(nodes[id]);
        }

        document.querySelectorAll("#ptCanvas .pt-node").forEach(function (el) {
            var id = el.getAttribute("data-node");
            if (initialPositions[id]) {
                registerNodeElement(el, id, initialPositions[id], false);
            }
        });

        /* Evita que dos nodos queden solapados uno encima de otro */
        function resolveOverlap(targetNode) {
            var ids = Object.keys(nodes);
            for (var pass = 0; pass < 4; pass++) {
                ids.forEach(function (otherId) {
                    if (otherId === targetNode.id) return;
                    var other = nodes[otherId];
                    var dx = targetNode.x - other.x;
                    var dy = (targetNode.y - other.y) * 0.62;
                    var dist = Math.sqrt(dx * dx + dy * dy);
                    var minDist = 12.5;
                    if (dist < minDist) {
                        var angle = dist > 0.01 ? Math.atan2(dy, dx) : (pass + 1) * 1.1;
                        targetNode.x = other.x + Math.cos(angle) * minDist;
                        targetNode.y = other.y + (Math.sin(angle) * minDist) / 0.62;
                    }
                });
                targetNode.x = Math.min(91, Math.max(9, targetNode.x));
                targetNode.y = Math.min(82, Math.max(18, targetNode.y));
            }
        }

        function positionNodes() {
            Object.keys(nodes).forEach(function (id) {
                var n = nodes[id];
                n.el.style.left = n.x + "%";
                n.el.style.top = n.y + "%";
            });
            updateCablePositions();
        }

        function getLinkState(link) {
            if (link.a === "router" || link.b === "router") {
                if (!routerState.ipConfigured || !routerState.isUp) return "down";
            }
            if (link.negotiating) return "amber";
            return "up";
        }

        function updateNodeChassisLeds() {
            Object.keys(nodes).forEach(function (id) {
                var ledEl = nodes[id].el.querySelector(".pt-node-led");
                if (!ledEl) return;
                ledEl.classList.remove("up", "down", "amber");
                var hasCable = cables.some(function (c) {
                    return c.a === id || c.b === id;
                });
                if (id === "router") {
                    ledEl.classList.add(routerState.ipConfigured && routerState.isUp ? "up" : "down");
                } else if (hasCable) {
                    var anyAmber = cables.some(function (c) {
                        return (c.a === id || c.b === id) && c.negotiating;
                    });
                    ledEl.classList.add(anyAmber ? "amber" : "up");
                }
            });
        }

        /* Construye los elementos SVG de cables solo cuando cambia la topología o estado */
        function rebuildCableDom() {
            linksGroup.innerHTML = "";

            cables.forEach(function (link, idx) {
                var state = getLinkState(link);
                var strokeColor = state === "up" ? "#0284c7" : state === "amber" ? "#d97706" : "#94a3b8";
                var ledColor = state === "up" ? "#10b981" : state === "amber" ? "#f59e0b" : "#ef4444";
                var haloColor =
                    state === "up"
                        ? "rgba(16, 185, 129, 0.28)"
                        : state === "amber"
                          ? "rgba(245, 158, 11, 0.30)"
                          : "rgba(239, 68, 68, 0.25)";

                var g = document.createElementNS(SVG_NS, "g");

                var hit = document.createElementNS(SVG_NS, "line");
                hit.setAttribute("class", "pt-cable-hit");
                hit.setAttribute("stroke", "transparent");
                hit.setAttribute("stroke-width", "14");
                hit.addEventListener("click", function (e) {
                    e.stopPropagation();
                    if (toolMode === "cut" || toolMode === "cable") {
                        cables.splice(idx, 1);
                        rebuildCableDom();
                        updateStepsUI();
                        setStatus("Cable desconectado correctamente.", "normal");
                    } else {
                        setStatus("Consejo: usa «Cortar» para desconectar cualquier cable con un clic.", "normal");
                    }
                });

                var line = document.createElementNS(SVG_NS, "line");
                line.setAttribute("stroke", strokeColor);
                line.setAttribute("stroke-width", "2.6");
                if (state === "down") line.setAttribute("stroke-dasharray", "5 4");

                var halo1 = document.createElementNS(SVG_NS, "circle");
                halo1.setAttribute("r", "8.2");
                halo1.setAttribute("fill", haloColor);

                var halo2 = document.createElementNS(SVG_NS, "circle");
                halo2.setAttribute("r", "8.2");
                halo2.setAttribute("fill", haloColor);

                var led1 = document.createElementNS(SVG_NS, "circle");
                led1.setAttribute("r", "4.6");
                led1.setAttribute("fill", ledColor);
                led1.setAttribute("stroke", "#ffffff");
                led1.setAttribute("stroke-width", "1.5");
                if (state === "up") led1.setAttribute("class", "pt-led-active");

                var led2 = document.createElementNS(SVG_NS, "circle");
                led2.setAttribute("r", "4.6");
                led2.setAttribute("fill", ledColor);
                led2.setAttribute("stroke", "#ffffff");
                led2.setAttribute("stroke-width", "1.5");
                if (state === "up") led2.setAttribute("class", "pt-led-active");

                g.appendChild(hit);
                g.appendChild(line);
                g.appendChild(halo1);
                g.appendChild(halo2);
                g.appendChild(led1);
                g.appendChild(led2);
                linksGroup.appendChild(g);

                link._els = { hit: hit, line: line, halo1: halo1, halo2: halo2, led1: led1, led2: led2 };
            });

            updateCablePositions();
            updateNodeChassisLeds();
        }

        /* Actualiza coordenadas de cables en sitio (0 parpadeos durante arrastre) */
        function updateCablePositions() {
            var rect = canvas.getBoundingClientRect();
            var w = rect.width || 800;
            var h = rect.height || 278;

            cables.forEach(function (link) {
                if (!link._els) return;
                var nA = nodes[link.a];
                var nB = nodes[link.b];
                if (!nA || !nB) return;

                var x1 = (nA.x / 100) * w;
                var y1 = (nA.y / 100) * h;
                var x2 = (nB.x / 100) * w;
                var y2 = (nB.y / 100) * h;

                [link._els.hit, link._els.line].forEach(function (ln) {
                    ln.setAttribute("x1", x1);
                    ln.setAttribute("y1", y1);
                    ln.setAttribute("x2", x2);
                    ln.setAttribute("y2", y2);
                });

                var dx = x2 - x1;
                var dy = y2 - y1;
                var len = Math.sqrt(dx * dx + dy * dy) || 1;
                var offset = Math.min(36, len * 0.28);

                var c1x = x1 + (dx / len) * offset;
                var c1y = y1 + (dy / len) * offset;
                var c2x = x2 - (dx / len) * offset;
                var c2y = y2 - (dy / len) * offset;

                link._els.halo1.setAttribute("cx", c1x);
                link._els.halo1.setAttribute("cy", c1y);
                link._els.led1.setAttribute("cx", c1x);
                link._els.led1.setAttribute("cy", c1y);

                link._els.halo2.setAttribute("cx", c2x);
                link._els.halo2.setAttribute("cy", c2y);
                link._els.led2.setAttribute("cx", c2x);
                link._els.led2.setAttribute("cy", c2y);
            });
        }

        /* Línea elástica en vivo siguiendo al cursor en modo Cablear */
        canvas.addEventListener("pointermove", function (e) {
            if (toolMode !== "cable" || !firstSelectedNode || !nodes[firstSelectedNode]) {
                elasticLine.style.display = "none";
                return;
            }
            var rect = canvas.getBoundingClientRect();
            var nA = nodes[firstSelectedNode];
            var x1 = (nA.x / 100) * (rect.width || 1);
            var y1 = (nA.y / 100) * (rect.height || 1);
            var x2 = e.clientX - rect.left;
            var y2 = e.clientY - rect.top;
            elasticLine.setAttribute("x1", x1);
            elasticLine.setAttribute("y1", y1);
            elasticLine.setAttribute("x2", x2);
            elasticLine.setAttribute("y2", y2);
            elasticLine.style.display = "block";
        });

        canvas.addEventListener("pointerleave", function () {
            elasticLine.style.display = "none";
        });

        function areCoreNodesConnected() {
            if (cables.length < 4) return false;
            var adj = {};
            Object.keys(nodes).forEach(function (id) {
                adj[id] = [];
            });
            cables.forEach(function (c) {
                if (adj[c.a] && adj[c.b]) {
                    adj[c.a].push(c.b);
                    adj[c.b].push(c.a);
                }
            });

            var visited = { pc1: true };
            var queue = ["pc1"];
            while (queue.length) {
                var cur = queue.shift();
                (adj[cur] || []).forEach(function (nb) {
                    if (!visited[nb]) {
                        visited[nb] = true;
                        queue.push(nb);
                    }
                });
            }
            return coreIds.every(function (id) {
                return Boolean(visited[id]);
            });
        }

        function findBfsPath(startId, targetId) {
            var adj = {};
            Object.keys(nodes).forEach(function (id) {
                adj[id] = [];
            });
            cables.forEach(function (c) {
                if (adj[c.a] && adj[c.b]) {
                    adj[c.a].push(c.b);
                    adj[c.b].push(c.a);
                }
            });

            var queue = [[startId]];
            var seen = {};
            seen[startId] = true;

            while (queue.length) {
                var path = queue.shift();
                var last = path[path.length - 1];
                if (last === targetId) return path;
                (adj[last] || []).forEach(function (nb) {
                    if (!seen[nb]) {
                        seen[nb] = true;
                        queue.push(path.concat(nb));
                    }
                });
            }
            return null;
        }

        function updateStepsUI() {
            var s1 = areCoreNodesConnected();
            var s2 = routerState.ipConfigured && routerState.isUp;
            var s3 = pingSucceeded && s1 && s2;

            if (step1El) step1El.classList.toggle("done", s1);
            if (step2El) step2El.classList.toggle("done", s2);
            if (step3El) step3El.classList.toggle("done", s3);
            if (winBadgeEl) winBadgeEl.classList.toggle("show", s1 && s2 && s3);
        }

        function clearNodeSelectionHighlights() {
            Object.keys(nodes).forEach(function (k) {
                nodes[k].el.classList.remove("selected-cable", "selected-pdu");
            });
        }

        function setToolMode(nextMode) {
            toolMode = nextMode;
            firstSelectedNode = null;
            pduSourceNode = null;
            elasticLine.style.display = "none";
            clearNodeSelectionHighlights();

            if (cableModeBtn) cableModeBtn.classList.toggle("active", toolMode === "cable");
            if (cutModeBtn) cutModeBtn.classList.toggle("active-cut", toolMode === "cut");
            if (sendPduBtn) sendPduBtn.classList.toggle("active-pdu", toolMode === "pdu");

            if (toolMode === "cable") {
                setStatus("Modo Cablear: clica un equipo origen y guía el cable hasta el destino.", "normal");
            } else if (toolMode === "cut") {
                setStatus("Modo Cortar: haz clic sobre cualquier cable azul/gris para desconectarlo.", "normal");
            } else if (toolMode === "pdu") {
                setStatus("Enviar Paquete PDU: clica un PC/Laptop de origen y luego el Servidor.", "normal");
            } else {
                setStatus("Arrastra equipos libremente o clica cualquiera para abrir su panel.", "normal");
            }
        }

        function toggleCable(a, b) {
            if (a === b) return;
            var existingIdx = cables.findIndex(function (c) {
                return (c.a === a && c.b === b) || (c.a === b && c.b === a);
            });
            if (existingIdx >= 0) {
                cables.splice(existingIdx, 1);
                rebuildCableDom();
                updateStepsUI();
                setStatus("Enlace desconectado.", "normal");
                return;
            }

            var isRouterLink = a === "router" || b === "router";
            var newLink = {
                a: a,
                b: b,
                negotiating: !isRouterLink
            };
            cables.push(newLink);
            rebuildCableDom();
            updateStepsUI();

            if (newLink.negotiating) {
                window.setTimeout(function () {
                    newLink.negotiating = false;
                    rebuildCableDom();
                }, 750);
            }

            if (areCoreNodesConnected() && toolMode === "cable") {
                setToolMode("none");
                setStatus("¡Topología conectada! Ahora clica el Router para levantar g0/0 en CLI.", "ok");
            } else {
                setStatus("Cable conectado. Sigue uniendo equipos o pulsa Esc para salir.", "normal");
            }
        }

        /* Vincula arrastre suave y clic para cada nodo (fijo o añadido) */
        function bindNodeInteractions(nodeObj) {
            var el = nodeObj.el;
            var dragging = false;
            var moved = false;
            var startClientX = 0;
            var startClientY = 0;
            var startPctX = 0;
            var startPctY = 0;

            el.addEventListener("pointerdown", function (e) {
                if (e.target && e.target.closest && e.target.closest(".pt-node-remove")) return;
                if (e.button && e.button !== 0) return;
                e.stopPropagation();
                dragging = true;
                moved = false;
                startClientX = e.clientX;
                startClientY = e.clientY;
                startPctX = nodeObj.x;
                startPctY = nodeObj.y;
                if (el.setPointerCapture) {
                    try {
                        el.setPointerCapture(e.pointerId);
                    } catch (err) {}
                }
            });

            el.addEventListener("pointermove", function (e) {
                if (!dragging) return;
                e.stopPropagation();
                var dx = e.clientX - startClientX;
                var dy = e.clientY - startClientY;
                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
                if (!moved) return;

                var rect = canvas.getBoundingClientRect();
                var nx = startPctX + (dx / (rect.width || 1)) * 100;
                var ny = startPctY + (dy / (rect.height || 1)) * 100;
                nodeObj.x = Math.min(91, Math.max(9, nx));
                nodeObj.y = Math.min(82, Math.max(18, ny));
                el.style.left = nodeObj.x + "%";
                el.style.top = nodeObj.y + "%";
                updateCablePositions();
            });

            el.addEventListener("pointerup", function (e) {
                if (!dragging) return;
                dragging = false;
                e.stopPropagation();
                if (moved) {
                    resolveOverlap(nodeObj);
                    el.style.left = nodeObj.x + "%";
                    el.style.top = nodeObj.y + "%";
                    updateCablePositions();
                    return;
                }
                handleNodeClick(nodeObj.id);
            });
        }

        /* Añadir dispositivos opcionales (+ Laptop, + Firewall, + Wi-Fi AP, + Impresora) */
        document.querySelectorAll("[data-add-device]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var type = btn.getAttribute("data-add-device");
                var tpl = extraTemplates[type];
                if (!tpl) return;
                var extraNodesCount = Object.keys(nodes).filter(function (k) {
                    return nodes[k].isExtra;
                }).length;
                if (extraNodesCount >= 4) {
                    setStatus("Máximo de 4 equipos extra en el lienzo alcanzado.", "normal");
                    return;
                }

                extraCounter++;
                var id = type + "_" + extraCounter;
                var ip =
                    type === "laptop"
                        ? "192.168.1." + (14 + extraCounter)
                        : type === "printer"
                          ? "192.168.1." + (50 + extraCounter)
                          : tpl.baseIp;

                var div = document.createElement("div");
                div.className = "pt-node";
                div.setAttribute("data-node", id);
                div.innerHTML =
                    '<button type="button" class="pt-node-remove" title="Quitar equipo">×</button>' +
                    '<span class="pt-node-led" data-led="' +
                    id +
                    '"></span>' +
                    tpl.svg +
                    '<span class="pt-node-title">' +
                    tpl.title +
                    "</span>" +
                    '<span class="pt-node-ip" data-ip-label="' +
                    id +
                    '">' +
                    ip +
                    "</span>";

                canvas.appendChild(div);
                var cfg = {
                    x: 22 + ((extraCounter * 19) % 56),
                    y: extraCounter % 2 === 0 ? 24 : 74,
                    title: tpl.title,
                    ip: ip,
                    kind: tpl.kind
                };
                registerNodeElement(div, id, cfg, true);
                resolveOverlap(nodes[id]);
                positionNodes();

                var rmBtn = div.querySelector(".pt-node-remove");
                if (rmBtn) {
                    rmBtn.addEventListener("click", function (ev) {
                        ev.stopPropagation();
                        cables = cables.filter(function (c) {
                            return c.a !== id && c.b !== id;
                        });
                        if (div.parentNode) div.parentNode.removeChild(div);
                        delete nodes[id];
                        rebuildCableDom();
                        updateStepsUI();
                    });
                }

                setStatus(tpl.title + " añadido al lienzo. Puedes arrastrarlo y cablearlo.", "normal");
            });
        });

        function handleNodeClick(id) {
            var n = nodes[id];
            if (!n) return;

            if (toolMode === "cable") {
                if (!firstSelectedNode) {
                    firstSelectedNode = id;
                    n.el.classList.add("selected-cable");
                    setStatus("Origen: " + n.title + ". Ahora clica el equipo destino.", "normal");
                } else {
                    var origin = firstSelectedNode;
                    if (nodes[origin]) nodes[origin].el.classList.remove("selected-cable");
                    firstSelectedNode = null;
                    elasticLine.style.display = "none";
                    if (origin !== id) toggleCable(origin, id);
                }
                return;
            }

            if (toolMode === "pdu") {
                if (!pduSourceNode) {
                    if (n.kind !== "host") {
                        setStatus("Elige primero un equipo emisor (PC-1, PC-2 o Laptop).", "error");
                        return;
                    }
                    pduSourceNode = id;
                    n.el.classList.add("selected-pdu");
                    setStatus("Emisor " + n.title + " listo. Ahora clica el Servidor para lanzar el sobre PDU.", "normal");
                } else {
                    var src = pduSourceNode;
                    clearNodeSelectionHighlights();
                    pduSourceNode = null;
                    setToolMode("none");
                    var dst = id === src ? "server" : id;
                    launchPduSimulation(src, dst, false);
                }
                return;
            }

            if (id === "router") {
                devicePanel.classList.remove("open");
                openCliFor("router");
            } else if (n.kind === "host") {
                cliDrawer.classList.remove("open");
                openHostPanel(id);
            } else if (id === "server") {
                cliDrawer.classList.remove("open");
                openServerPanel();
            } else {
                cliDrawer.classList.remove("open");
                openAuxDevicePanel(id);
            }
        }

        /* Paneles interactivos para PCs, Servidor y equipos auxiliares */
        function openHostPanel(hostId) {
            var host = nodes[hostId];
            if (!host || !devicePanel) return;
            panelTitleEl.textContent = host.title + " · Configuración IP";
            panelBodyEl.innerHTML =
                '<div class="pt-field-row">' +
                "<label>Dirección IPv4</label>" +
                '<input type="text" class="pt-ip-input" id="ptHostIpEdit" value="' +
                host.ip +
                '" />' +
                "</div>" +
                '<div class="pt-field-row">' +
                "<label>Máscara</label>" +
                '<span style="font-family:var(--font-mono)">255.255.255.0</span>' +
                "</div>" +
                '<div class="pt-field-row">' +
                "<label>Gateway</label>" +
                '<span style="font-family:var(--font-mono);color:#0284c7">192.168.1.1</span>' +
                "</div>" +
                '<div class="pt-action-row">' +
                '<button type="button" class="pt-primary-btn" id="ptQuickPingBtn">' +
                '<i class="fas fa-paper-plane"></i> Ping al Servidor' +
                "</button>" +
                '<button type="button" class="pt-secondary-btn" id="ptHostTermBtn">CMD</button>' +
                "</div>";

            devicePanel.classList.add("open");

            var ipInput = document.getElementById("ptHostIpEdit");
            if (ipInput) {
                ipInput.addEventListener("change", function () {
                    var v = ipInput.value.trim();
                    if (v) {
                        host.ip = v;
                        var lbl = host.el.querySelector("[data-ip-label]");
                        if (lbl) lbl.textContent = v;
                    }
                });
            }

            var quickPing = document.getElementById("ptQuickPingBtn");
            if (quickPing) {
                quickPing.addEventListener("click", function () {
                    devicePanel.classList.remove("open");
                    launchPduSimulation(hostId, "server", false);
                });
            }

            var termBtn = document.getElementById("ptHostTermBtn");
            if (termBtn) {
                termBtn.addEventListener("click", function () {
                    devicePanel.classList.remove("open");
                    openCliFor(hostId);
                });
            }
        }

        function openServerPanel() {
            if (!devicePanel) return;
            panelTitleEl.textContent = "Servidor · 192.168.1.10";

            function renderServices() {
                panelBodyEl.innerHTML =
                    '<div class="pt-svc-row"><span><strong>HTTP</strong> · Servidor Web :80</span>' +
                    '<button type="button" class="pt-svc-toggle ' +
                    (serverServices.http ? "" : "off") +
                    '" data-svc="http">' +
                    (serverServices.http ? "HTTP: ON" : "HTTP: OFF") +
                    "</button></div>" +
                    '<div class="pt-svc-row"><span><strong>DNS</strong> · Resolución :53</span>' +
                    '<button type="button" class="pt-svc-toggle ' +
                    (serverServices.dns ? "" : "off") +
                    '" data-svc="dns">' +
                    (serverServices.dns ? "DNS: ON" : "DNS: OFF") +
                    "</button></div>" +
                    '<div class="pt-svc-row"><span><strong>DHCP</strong> · Pool 192.168.1.0/24</span>' +
                    '<button type="button" class="pt-svc-toggle ' +
                    (serverServices.dhcp ? "" : "off") +
                    '" data-svc="dhcp">' +
                    (serverServices.dhcp ? "DHCP: ON" : "DHCP: OFF") +
                    "</button></div>";

                panelBodyEl.querySelectorAll("[data-svc]").forEach(function (b) {
                    b.addEventListener("click", function () {
                        var k = b.getAttribute("data-svc");
                        serverServices[k] = !serverServices[k];
                        renderServices();
                    });
                });
            }

            renderServices();
            devicePanel.classList.add("open");
        }

        function openAuxDevicePanel(id) {
            var n = nodes[id];
            if (!n || !devicePanel) return;
            panelTitleEl.textContent = n.title + " · Estado";
            var portsConnected = cables.filter(function (c) {
                return c.a === id || c.b === id;
            }).length;

            if (n.kind === "firewall") {
                panelBodyEl.innerHTML =
                    '<div class="pt-svc-row"><span>Política ICMP / LAN</span>' +
                    '<button type="button" class="pt-svc-toggle ' +
                    (firewallAllow ? "" : "off") +
                    '" id="ptFwToggle">' +
                    (firewallAllow ? "PERMIT" : "DENY") +
                    "</button></div>" +
                    "<div>Enlaces activos: <strong>" +
                    portsConnected +
                    "</strong></div>";
                var fwBtn = document.getElementById("ptFwToggle");
                if (fwBtn) {
                    fwBtn.addEventListener("click", function () {
                        firewallAllow = !firewallAllow;
                        openAuxDevicePanel(id);
                    });
                }
            } else if (n.kind === "switch") {
                panelBodyEl.innerHTML =
                    "<div>Modelo: <strong>Cisco Catalyst 2960 (L2)</strong></div>" +
                    "<div>Puertos con enlace activo: <strong>" +
                    portsConnected +
                    " / 24</strong></div>" +
                    "<div>VLAN 1 nativa · Reenvío MAC activo.</div>";
            } else if (n.kind === "wifi") {
                panelBodyEl.innerHTML =
                    "<div>SSID: <strong>Giomar-Net-5G</strong> · WPA3</div>" +
                    "<div>Enlaces troncales: <strong>" +
                    portsConnected +
                    "</strong></div>";
            } else {
                panelBodyEl.innerHTML =
                    "<div>IP Cola LPD: <strong>" +
                    n.ip +
                    "</strong></div>" +
                    "<div>Estado: <strong>En línea · 0 trabajos</strong></div>";
            }
            devicePanel.classList.add("open");
        }

        if (panelCloseBtn) {
            panelCloseBtn.addEventListener("click", function () {
                devicePanel.classList.remove("open");
            });
        }

        /* Animación visual del sobre PDU (ida y vuelta + destello rojo si falla + chispas verdes si llega) */
        function showImpactBurst(nodeId, success) {
            var n = nodes[nodeId];
            if (!n) return;
            var rect = canvas.getBoundingClientRect();
            var cx = (n.x / 100) * (rect.width || 800);
            var cy = (n.y / 100) * (rect.height || 278);

            var badge = document.createElementNS(SVG_NS, "g");
            var ring = document.createElementNS(SVG_NS, "circle");
            ring.setAttribute("cx", cx);
            ring.setAttribute("cy", cy - 22);
            ring.setAttribute("r", "11");
            ring.setAttribute("fill", success ? "#10b981" : "#ef4444");
            ring.setAttribute("stroke", "#ffffff");
            ring.setAttribute("stroke-width", "2");

            var mark = document.createElementNS(SVG_NS, "text");
            mark.setAttribute("x", cx);
            mark.setAttribute("y", cy - 18);
            mark.setAttribute("text-anchor", "middle");
            mark.setAttribute("fill", "#ffffff");
            mark.setAttribute("font-size", "12");
            mark.setAttribute("font-weight", "700");
            mark.textContent = success ? "✓" : "✕";

            badge.appendChild(ring);
            badge.appendChild(mark);

            if (success) {
                [-18, 18, -12, 12].forEach(function (ox, i) {
                    var sp = document.createElementNS(SVG_NS, "circle");
                    sp.setAttribute("cx", cx + ox);
                    sp.setAttribute("cy", cy - 22 + (i % 2 === 0 ? -12 : 10));
                    sp.setAttribute("r", "2.6");
                    sp.setAttribute("fill", i % 2 === 0 ? "#34d399" : "#38bdf8");
                    badge.appendChild(sp);
                });
            }

            fxGroup.appendChild(badge);
            window.setTimeout(function () {
                if (badge.parentNode) badge.parentNode.removeChild(badge);
            }, 1150);
        }

        function animateEnvelopeSegments(pathIds, colorHex, onDone) {
            if (!pathIds || pathIds.length < 2) {
                onDone();
                return;
            }
            animatingPacket = true;
            var rect = canvas.getBoundingClientRect();
            var w = rect.width || 800;
            var h = rect.height || 278;

            var env = document.createElementNS(SVG_NS, "g");
            var glow = document.createElementNS(SVG_NS, "circle");
            glow.setAttribute("r", "13");
            glow.setAttribute("fill", colorHex === "#10b981" ? "rgba(16,185,129,0.28)" : "rgba(14,165,233,0.28)");

            var box = document.createElementNS(SVG_NS, "rect");
            box.setAttribute("x", "-10");
            box.setAttribute("y", "-7");
            box.setAttribute("width", "20");
            box.setAttribute("height", "14");
            box.setAttribute("rx", "3");
            box.setAttribute("fill", "#ffffff");
            box.setAttribute("stroke", colorHex);
            box.setAttribute("stroke-width", "2");

            var flap = document.createElementNS(SVG_NS, "polyline");
            flap.setAttribute("points", "-9,-6 0,1 9,-6");
            flap.setAttribute("fill", "none");
            flap.setAttribute("stroke", colorHex);
            flap.setAttribute("stroke-width", "1.8");

            env.appendChild(glow);
            env.appendChild(box);
            env.appendChild(flap);
            fxGroup.appendChild(env);

            var seg = 0;
            var segStart = performance.now();
            var segDuration = 320;

            function tick(now) {
                var nFrom = nodes[pathIds[seg]];
                var nTo = nodes[pathIds[seg + 1]];
                if (!nFrom || !nTo) {
                    if (env.parentNode) env.parentNode.removeChild(env);
                    animatingPacket = false;
                    onDone();
                    return;
                }

                var t = Math.min(1, (now - segStart) / segDuration);
                var ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                var x = ((nFrom.x + (nTo.x - nFrom.x) * ease) / 100) * w;
                var y = ((nFrom.y + (nTo.y - nFrom.y) * ease) / 100) * h;
                env.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");

                if (t < 1) {
                    requestAnimationFrame(tick);
                } else {
                    seg++;
                    if (seg < pathIds.length - 1) {
                        segStart = performance.now();
                        requestAnimationFrame(tick);
                    } else {
                        if (env.parentNode) env.parentNode.removeChild(env);
                        animatingPacket = false;
                        onDone();
                    }
                }
            }

            requestAnimationFrame(tick);
        }

        function launchPduSimulation(srcId, dstId, fromCli) {
            if (animatingPacket) return;
            var toRouter = findBfsPath(srcId, "router");
            var toTarget = findBfsPath("router", dstId);

            if (!toRouter) {
                showImpactBurst(srcId, false);
                var msgNoWire = "Sin enlace hasta el Router: une los equipos con «Cablear».";
                setStatus(msgNoWire, "error");
                if (fromCli) appendCliLine("Request timed out. (" + msgNoWire + ")", "log-warn");
                return;
            }

            /* Si el puerto g0/0 del Router está apagado, el sobre viaja hasta el Router y rebota en rojo */
            if (!routerState.ipConfigured || !routerState.isUp) {
                setStatus("Enviando trama hacia el gateway (Router)...", "normal");
                animateEnvelopeSegments(toRouter, "#0284c7", function () {
                    showImpactBurst("router", false);
                    var bounceBounce = toRouter.slice().reverse().slice(0, 2);
                    animateEnvelopeSegments(bounceBounce, "#ef4444", function () {
                        var errMsg =
                            "Paquete rechazado en Router: la interfaz g0/0 sigue apagada (abre CLI Router y ejecuta «no shutdown»).";
                        setStatus(errMsg, "error");
                        if (fromCli) appendCliLine("Destination host unreachable · g0/0 administratively down.", "log-warn");
                    });
                });
                return;
            }

            if (!toTarget) {
                animateEnvelopeSegments(toRouter, "#0284c7", function () {
                    showImpactBurst("router", false);
                    setStatus("Falta conectar el Router con el destino (" + (nodes[dstId] ? nodes[dstId].title : dstId) + ").", "error");
                    if (fromCli) appendCliLine("Destination host unreachable.", "log-warn");
                });
                return;
            }

            var fullForward = toRouter.concat(toTarget.slice(1));
            if (fullForward.indexOf("firewall") >= 0 && !firewallAllow) {
                var fwIdx = fullForward.indexOf("firewall");
                animateEnvelopeSegments(fullForward.slice(0, fwIdx + 1), "#0284c7", function () {
                    showImpactBurst("firewall", false);
                    setStatus("Paquete filtrado por el Firewall (política DENY activa).", "error");
                });
                return;
            }

            setStatus("Sobre PDU en tránsito: " + fullForward.map(function (k) { return nodes[k].title; }).join(" → "), "normal");
            if (fromCli) appendCliLine("Haciendo ping a 192.168.1.10 con 32 bytes de datos...");

            animateEnvelopeSegments(fullForward, "#0284c7", function () {
                showImpactBurst(dstId, true);
                var returnPath = fullForward.slice().reverse();
                animateEnvelopeSegments(returnPath, "#10b981", function () {
                    showImpactBurst(srcId, true);
                    if (dstId === "server") {
                        pingSucceeded = true;
                        updateStepsUI();
                    }
                    setStatus("¡Comunicación exitosa! Paquete entregado a 192.168.1.10 y respuesta ICMP recibida.", "ok");
                    if (fromCli) {
                        appendCliLine("Respuesta desde 192.168.1.10: bytes=32 tiempo=2ms TTL=63", "log-ok");
                        appendCliLine("Estadísticas: enviados = 4, recibidos = 4, perdidos = 0 (0%)", "log-ok");
                    }
                });
            });
        }

        /* Consola Cisco IOS con chips de Pista clicables */
        function getRouterPrompt() {
            if (routerState.iosMode === "user") return "Router>";
            if (routerState.iosMode === "priv") return "Router#";
            if (routerState.iosMode === "config") return "Router(config)#";
            return "Router(config-if)#";
        }

        function appendCliLine(html, cls) {
            if (!cliLogEl) return;
            var div = document.createElement("div");
            if (cls) div.className = cls;
            div.innerHTML = html;
            cliLogEl.appendChild(div);
            cliLogEl.scrollTop = cliLogEl.scrollHeight;
        }

        function renderCliHintChips() {
            if (!cliChipsEl) return;
            cliChipsEl.innerHTML = "";
            var chips = [];

            if (activeDeviceCli === "router") {
                if (routerState.iosMode === "user") {
                    chips = ["enable", "show ip int brief"];
                } else if (routerState.iosMode === "priv") {
                    chips = ["conf t", "show ip int brief"];
                } else if (routerState.iosMode === "config") {
                    chips = ["int g0/0", "exit"];
                } else if (routerState.iosMode === "if") {
                    if (!routerState.ipConfigured) {
                        chips = ["ip add 192.168.1.1 255.255.255.0", "no sh"];
                    } else if (!routerState.isUp) {
                        chips = ["no sh", "do show ip int brief"];
                    } else {
                        chips = ["do show ip int brief", "end"];
                    }
                }
            } else if (activeDeviceCli) {
                chips = ["ping 192.168.1.10", "ipconfig"];
            }

            chips.forEach(function (cmdText) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "pt-cmd-chip";
                btn.textContent = "▶ " + cmdText;
                btn.title = "Clic para ejecutar «" + cmdText + "»";
                btn.addEventListener("click", function () {
                    executeCliRaw(cmdText);
                });
                cliChipsEl.appendChild(btn);
            });
        }

        function syncPrompt() {
            if (!cliPromptEl) return;
            if (activeDeviceCli === "router") {
                cliPromptEl.textContent = getRouterPrompt();
            } else if (activeDeviceCli && nodes[activeDeviceCli]) {
                cliPromptEl.textContent = nodes[activeDeviceCli].title + ">";
            }
            renderCliHintChips();
        }

        function openCliFor(device) {
            activeDeviceCli = device;
            cliDrawer.classList.add("open");
            cliLogEl.innerHTML = "";

            if (device === "router") {
                cliTitleEl.textContent = "Cisco IOS CLI — Router R1 (g0/0)";
                appendCliLine("Cisco IOS Software · Clica un comando rápido arriba o escríbelo abajo.");
                if (!routerState.isUp) {
                    appendCliLine("Estado g0/0: administratively down.", "log-hint");
                } else {
                    appendCliLine("Interfaz g0/0 activa (" + routerState.ipAddress + ").", "log-ok");
                }
            } else {
                var hNode = nodes[device];
                cliTitleEl.textContent = "Terminal — " + hNode.title + " (" + hNode.ip + ")";
                appendCliLine(hNode.title + " · Gateway 192.168.1.1");
                appendCliLine("Ejecuta «ping 192.168.1.10» o clica el botón rápido arriba.", "log-hint");
            }

            syncPrompt();
            cliInput.value = "";
            cliInput.focus();
        }

        function handleRouterCommand(raw) {
            var cmd = raw.trim().replace(/\s+/g, " ");
            var low = cmd.toLowerCase();
            appendCliLine(getRouterPrompt() + " " + cmd);
            if (!low) return;

            if (
                low === "show ip interface brief" ||
                low === "show ip int brief" ||
                low === "sh ip int br" ||
                low === "do show ip interface brief" ||
                low === "do show ip int brief" ||
                low === "do sh ip int br"
            ) {
                var st = routerState.isUp ? "up" : "administratively down";
                var pr = routerState.isUp ? "up" : "down";
                appendCliLine("Interface      IP-Address      Status                Protocol");
                appendCliLine("Gig0/0         " + routerState.ipAddress.padEnd(15, " ") + " " + st + " / " + pr);
                return;
            }

            if (routerState.iosMode === "user") {
                if (low === "enable" || low === "en") {
                    routerState.iosMode = "priv";
                } else {
                    appendCliLine("% Usa «enable» para entrar en modo privilegiado.", "log-warn");
                }
            } else if (routerState.iosMode === "priv") {
                if (low === "configure terminal" || low === "conf t" || low === "config t") {
                    routerState.iosMode = "config";
                    appendCliLine("Enter configuration commands, one per line.");
                } else if (low === "disable" || low === "exit") {
                    routerState.iosMode = "user";
                } else {
                    appendCliLine("% Usa «conf t» para configurar el Router.", "log-warn");
                }
            } else if (routerState.iosMode === "config") {
                if (
                    low === "interface g0/0" ||
                    low === "int g0/0" ||
                    low === "interface gigabitethernet0/0" ||
                    low === "int gig0/0"
                ) {
                    routerState.iosMode = "if";
                } else if (low === "exit" || low === "end") {
                    routerState.iosMode = "priv";
                } else {
                    appendCliLine("% Selecciona la interfaz con «int g0/0».", "log-warn");
                }
            } else if (routerState.iosMode === "if") {
                if (
                    low.indexOf("ip address ") === 0 ||
                    low.indexOf("ip addr ") === 0 ||
                    low.indexOf("ip add ") === 0
                ) {
                    var parts = cmd.split(" ");
                    var ip = parts[2] || "192.168.1.1";
                    var mask = parts[3] || "255.255.255.0";
                    routerState.ipAddress = ip;
                    routerState.subnetMask = mask;
                    routerState.ipConfigured = true;
                    appendCliLine("IP " + ip + " (" + mask + ") configurada en g0/0.", "log-ok");
                } else if (low === "no shutdown" || low === "no sh" || low === "no shut") {
                    if (!routerState.ipConfigured) {
                        routerState.ipAddress = "192.168.1.1";
                        routerState.ipConfigured = true;
                    }
                    routerState.isUp = true;
                    var rIpLabel = document.getElementById("ptRouterIpLabel");
                    if (rIpLabel) rIpLabel.textContent = routerState.ipAddress;
                    appendCliLine("%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up", "log-ok");
                    appendCliLine("%LINEPROTO-5-UPDOWN: Line protocol on g0/0, changed state to up", "log-ok");
                    rebuildCableDom();
                    updateStepsUI();
                    setStatus("¡Router levantado (g0/0 UP)! Ahora lanza un Paquete o Ping desde un PC.", "ok");
                } else if (low === "shutdown" || low === "shut") {
                    routerState.isUp = false;
                    var rIpDown = document.getElementById("ptRouterIpLabel");
                    if (rIpDown) rIpDown.textContent = "g0/0 down";
                    appendCliLine("%LINK-5-CHANGED: Interface g0/0, administratively down", "log-warn");
                    rebuildCableDom();
                    updateStepsUI();
                } else if (low === "end") {
                    routerState.iosMode = "priv";
                } else if (low === "exit") {
                    routerState.iosMode = "config";
                } else {
                    appendCliLine("% Prueba «ip add 192.168.1.1 255.255.255.0» y «no sh».", "log-warn");
                }
            }

            syncPrompt();
        }

        function handleHostCliCommand(hostId, raw) {
            var cmd = raw.trim();
            var low = cmd.toLowerCase();
            var hNode = nodes[hostId];
            appendCliLine((hNode ? hNode.title : "PC") + "> " + cmd);
            if (!low) return;

            if (low === "ipconfig") {
                appendCliLine("IPv4 Address . . . : " + (hNode ? hNode.ip : "192.168.1.11"));
                appendCliLine("Subnet Mask  . . . : 255.255.255.0");
                appendCliLine("Default Gateway  . : 192.168.1.1");
                return;
            }

            if (low.indexOf("ping") === 0) {
                var target = cmd.split(/\s+/)[1] || "";
                if (target !== "192.168.1.10") {
                    appendCliLine("Apunta al Servidor con: ping 192.168.1.10", "log-warn");
                    return;
                }
                launchPduSimulation(hostId, "server", true);
                return;
            }

            appendCliLine("Comandos: ping 192.168.1.10 | ipconfig", "log-warn");
        }

        function executeCliRaw(val) {
            if (activeDeviceCli === "router") {
                handleRouterCommand(val);
            } else if (activeDeviceCli) {
                handleHostCliCommand(activeDeviceCli, val);
            }
        }

        cliForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var val = cliInput.value;
            cliInput.value = "";
            executeCliRaw(val);
        });

        cliHintBtn.addEventListener("click", function () {
            if (activeDeviceCli === "router") {
                var nextCmd = "";
                var explain = "";
                if (routerState.iosMode === "user") {
                    nextCmd = "enable";
                    explain = "Pista: «enable» entra al modo privilegiado (pulsa Enter ↵).";
                } else if (routerState.iosMode === "priv") {
                    nextCmd = "conf t";
                    explain = "Pista: «conf t» abre la configuración global (pulsa Enter ↵).";
                } else if (routerState.iosMode === "config") {
                    nextCmd = "int g0/0";
                    explain = "Pista: «int g0/0» entra en la interfaz del Router (pulsa Enter ↵).";
                } else if (routerState.iosMode === "if" && !routerState.ipConfigured) {
                    nextCmd = "ip add 192.168.1.1 255.255.255.0";
                    explain = "Pista: asigna la IP del gateway (pulsa Enter ↵).";
                } else if (routerState.iosMode === "if" && !routerState.isUp) {
                    nextCmd = "no sh";
                    explain = "Pista: «no sh» enciende la interfaz g0/0 (pulsa Enter ↵).";
                } else {
                    nextCmd = "do show ip int brief";
                    explain = "¡Router listo! Clica PC-1 o «Enviar Paquete» para comunicar con el Servidor.";
                }
                appendCliLine(explain, "log-hint");
                cliInput.value = nextCmd;
                cliInput.focus();
            } else if (activeDeviceCli) {
                appendCliLine("Pista: lanza el ping al Servidor 192.168.1.10 (pulsa Enter ↵).", "log-hint");
                cliInput.value = "ping 192.168.1.10";
                cliInput.focus();
            }
        });

        cliCloseBtn.addEventListener("click", function () {
            cliDrawer.classList.remove("open");
            activeDeviceCli = null;
        });

        if (cableModeBtn) {
            cableModeBtn.addEventListener("click", function () {
                cliDrawer.classList.remove("open");
                devicePanel.classList.remove("open");
                setToolMode(toolMode === "cable" ? "none" : "cable");
            });
        }

        if (cutModeBtn) {
            cutModeBtn.addEventListener("click", function () {
                cliDrawer.classList.remove("open");
                devicePanel.classList.remove("open");
                setToolMode(toolMode === "cut" ? "none" : "cut");
            });
        }

        if (sendPduBtn) {
            sendPduBtn.addEventListener("click", function () {
                cliDrawer.classList.remove("open");
                devicePanel.classList.remove("open");
                setToolMode(toolMode === "pdu" ? "none" : "pdu");
            });
        }

        if (openRouterCliBtn) {
            openRouterCliBtn.addEventListener("click", function () {
                setToolMode("none");
                devicePanel.classList.remove("open");
                openCliFor("router");
            });
        }

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && toolMode !== "none") {
                setToolMode("none");
            }
        });

        function resetLab() {
            cables = [];
            fxGroup.innerHTML = "";
            setToolMode("none");
            cliDrawer.classList.remove("open");
            devicePanel.classList.remove("open");
            activeDeviceCli = null;

            Object.keys(nodes).forEach(function (id) {
                if (nodes[id].isExtra) {
                    if (nodes[id].el.parentNode) nodes[id].el.parentNode.removeChild(nodes[id].el);
                    delete nodes[id];
                }
            });
            extraCounter = 0;

            routerState.iosMode = "user";
            routerState.ipConfigured = false;
            routerState.ipAddress = "unassigned";
            routerState.isUp = false;
            firewallAllow = true;
            serverServices.http = true;
            serverServices.dns = true;
            serverServices.dhcp = true;
            pingSucceeded = false;

            var rIpLabel = document.getElementById("ptRouterIpLabel");
            if (rIpLabel) rIpLabel.textContent = "g0/0 down";

            Object.keys(initialPositions).forEach(function (id) {
                if (nodes[id]) {
                    nodes[id].x = initialPositions[id].x;
                    nodes[id].y = initialPositions[id].y;
                    nodes[id].ip = initialPositions[id].ip;
                    var ipLbl = nodes[id].el.querySelector("[data-ip-label]");
                    if (ipLbl) ipLbl.textContent = initialPositions[id].ip;
                }
            });

            rebuildCableDom();
            positionNodes();
            updateStepsUI();
            setStatus("Laboratorio reiniciado. Pulsa «Cablear» para conectar la red.", "normal");
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", resetLab);
        }

        startBtn.addEventListener("click", function () {
            overlay.classList.add("started");
            positionNodes();
            rebuildCableDom();
        });

        window.addEventListener("resize", updateCablePositions);
        positionNodes();
        rebuildCableDom();
        updateStepsUI();
    })();
})();
