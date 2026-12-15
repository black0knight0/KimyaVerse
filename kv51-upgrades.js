/* KimyaVerse 51 – sozlu sohbet, tek mesaj kutusu, oyun birlestirme */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var voiceOpen = false, voiceMuted = false, recognizer = null, dictateRecognizer = null, speaking = false, currentImage = null;
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var commitClick = false, selectedAnswer = null, voiceRequestInProgress = false, voiceSession = 0, voiceFocus = null, voiceFetch = null, voiceAudioEl = null, voiceAudioUrl = null, voicePlaySeq = 0, voiceContext = null, voiceBufferSource = null;
  var voiceListenTimer = 0, interruptedAnswer = "";
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function status(t) { if ($("kv51ComposerStatus")) $("kv51ComposerStatus").textContent = t || ""; }
  function isReply(s) { return s && s !== "Yanıt hazırlanıyor…" && !s.startsWith("AI yanıtı alınamadı:"); }
  function initComposer() {
    var field = $("mainAsk"), bot = $("bot"), main = $("mainChat");
    if (!field || !bot || !main || $("kv51ComposerStatus")) return;
    var original = field.closest(".chatinput");
    if (!original) return;
    if ($("kv50BotVoice")) {
      var heading = $("kv50BotVoice").querySelector("h3");
      if (heading) heading.textContent = "KimyaBot · Kimya düzeyini seç";
      var legacyAuto = $("kv50AutoVoice");
      if (legacyAuto) { legacyAuto.checked = false; legacyAuto.disabled = true; }
    }
    original.classList.add("kv51-composer");
    var submit = original.querySelector("button");
    var line = el("div", "kv51-input-line");
    original.insertBefore(line, field);
    line.appendChild(field);
    field.placeholder = "Soru sorun";
    field.setAttribute("aria-label", "KimyaBot mesajın");
    var tray = el("div", "kv51-image-tray");
    tray.hidden = true;
    original.insertBefore(tray, line);
    var controls = el("div", "kv51-controls");
    var plus = el("button", "kv51-icon kv51-plus", "+");
    plus.type = "button"; plus.title = "Görsel ekle"; plus.setAttribute("aria-label", "Görsel ekle");
    var mic = el("button", "kv51-icon kv51-mic", "♩");
    mic.type = "button"; mic.title = "Konuştuğumu yaz (gönderme)"; mic.setAttribute("aria-label", "Mikrofonla dikte");
    mic.innerHTML = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v5m-4 0h8"/></svg>';
    var wave = el("button", "kv51-icon kv51-wave", "◉");
    wave.type = "button"; wave.title = "Sesli sohbeti aç"; wave.setAttribute("aria-label", "Sesli sohbeti aç");
    wave.innerHTML = '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 10v4M6 6v12M10 3v18M14 7v10M18 4v16M22 10v4"/></svg>';
    var upload = el("input");
    upload.type = "file"; upload.accept = "image/jpeg,image/png,image/webp"; upload.hidden = true;
    if (submit) {
      submit.classList.add("kv51-send");
      submit.textContent = "↑";
      submit.title = "Mesajı gönder";
      submit.setAttribute("aria-label", "Mesajı gönder");
    }
    controls.append(plus, mic, wave);
    if (submit) controls.append(submit);
    original.append(controls, upload);
    original.append(el("small", "kv51-status", ""));
    original.lastChild.id = "kv51ComposerStatus";
    plus.onclick = function () { upload.click(); };
    upload.onchange = function () {
      var file = upload.files && upload.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 4 * 1024 * 1024) {
        status("PNG, JPG veya WebP görseli seç (en fazla 4 MB)."); upload.value = ""; return;
      }
      if (currentImage && currentImage.url) URL.revokeObjectURL(currentImage.url);
      currentImage = { name: file.name, file: file, url: URL.createObjectURL(file) };
      tray.replaceChildren();
      var img = el("img"); img.src = currentImage.url; img.alt = "Seçilen görsel";
      var text = el("span", "", file.name);
      var clear = el("button", "", "Kaldır"); clear.type = "button";
      clear.onclick = function () {
        if (currentImage && currentImage.url) URL.revokeObjectURL(currentImage.url);
        currentImage = null; tray.hidden = true; upload.value = ""; tray.replaceChildren();
        status("");
      };
      tray.append(img, text, clear); tray.hidden = false;
      status("Görsel eklendi. Görseli yorumlama, KimyaBot sunucusunun görsel desteği açılınca çalışacak.");
    };
    mic.onclick = startDictation;
    wave.onclick = openVoice;
    var tellImageLimit = function (e) {
      if (!currentImage) return;
      e.preventDefault(); e.stopImmediatePropagation();
      status("Görselin önizlemesi hazır, ancak mevcut KimyaBot yalnızca metin işliyor. Görseli analiz etmek için sunucu desteği gerekli.");
    };
    if (submit) submit.addEventListener("click", tellImageLimit, true);
    field.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && currentImage) {
        e.preventDefault(); e.stopImmediatePropagation(); tellImageLimit(e);
      }
    }, true);
  }
  function stopDictation() {
    if (dictateRecognizer) { try { dictateRecognizer.abort(); } catch (_) {} dictateRecognizer = null; }
    var mic = document.querySelector("#bot .kv51-mic");
    if (mic) mic.classList.remove("kv51-recording");
  }
  function startDictation() {
    var field = $("mainAsk"), mic = document.querySelector("#bot .kv51-mic");
    if (!field) return;
    if (dictateRecognizer) { stopDictation(); status("Dikte durduruldu."); return; }
    if (!Recognition) { status("Bu tarayıcı dikteyi desteklemiyor. Klavyenin mikrofonunu kullanabilirsin."); return; }
    try {
      dictateRecognizer = new Recognition();
      dictateRecognizer.lang = "tr-TR";
      dictateRecognizer.interimResults = false;
      dictateRecognizer.continuous = false;
      dictateRecognizer.onresult = function (e) {
        var transcript = Array.from(e.results).map(function (r) { return r[0] ? r[0].transcript : ""; }).join(" ").trim();
        if (transcript) { field.value = (field.value.trim() ? field.value.trim() + " " : "") + transcript; field.focus(); status("Metin yazıldı. Göndermek için mavi oka bas."); }
      };
      dictateRecognizer.onerror = function (e) { status("Mikrofon hatası: " + (e.error || "izin reddedildi")); };
      dictateRecognizer.onend = function () { dictateRecognizer = null; if (mic) mic.classList.remove("kv51-recording"); };
      if (mic) mic.classList.add("kv51-recording");
      status("Dinliyorum… Konuşman yalnızca kutuya yazılacak.");
      dictateRecognizer.start();
    } catch (e) { stopDictation(); status("Mikrofon başlatılamadı: " + (e.message || e)); }
  }
  function createVoiceModal() {
    if ($("kv51VoiceModal")) return;
    var modal = el("section", "kv51-voice-modal");
    modal.id = "kv51VoiceModal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "KimyaBot sesli sohbet");
    modal.innerHTML = '<div class="kv51-voice-top"><span class="kv51-voice-pill">KimyaBot · Sesli sohbet</span><span>Türkçe</span></div>' +
      '<div class="kv51-voice-mid"><div class="kv51-orb" aria-hidden="true"></div><div class="kv51-voice-state" id="kv51VoiceState" role="status"></div>' +
      '<p class="kv51-voice-answer" id="kv51VoiceAnswer" aria-live="polite" hidden></p>' +
      '<form class="kv51-voice-form" hidden><input aria-label="KimyaBot mesajın" placeholder="Sorunu yaz" required maxlength="1000"><button type="submit">Gönder</button></form></div>' +
      '<div class="kv51-voice-bottom"><button class="kv51-mute" type="button" aria-label="Mikrofonu kapat" aria-pressed="false">♩</button>' +
      '<button class="kv51-interrupt" type="button" hidden>Araya gir</button>' +
      '<button class="kv51-close" type="button" aria-label="Sesli sohbetten çık">✕</button></div>';
    document.body.append(modal);
    var form = modal.querySelector("form");
    var input = form.querySelector("input");
    form.onsubmit = function (event) {
      event.preventDefault();
      if (!input.value.trim() || voiceRequestInProgress) return;
      var message = input.value.trim();
      input.value = "";
      askVoice(message);
    };
    modal.querySelector(".kv51-close").onclick = closeVoice;
    modal.querySelector(".kv51-interrupt").onclick = function () {
      modal.querySelector(".kv51-close").focus();
      interruptVoice();
    };
    modal.querySelector(".kv51-mute").onclick = function () {
      if (!voiceOpen) return;
      voiceMuted = !voiceMuted;
      form.hidden = !voiceMuted;
      if (voiceMuted) {
        abortVoiceRecognition();
        stopVoiceAudio();
        interruptedAnswer = "";
        voiceState("Mikrofon kapalı. Yazarak devam edebilirsin.");
        input.focus();
      } else if (!voiceRequestInProgress) {
        listenVoice();
      }
      this.textContent = voiceMuted ? "×" : "♩";
      this.setAttribute("aria-label", voiceMuted ? "Mikrofonu aç" : "Mikrofonu kapat");
      this.setAttribute("aria-pressed", String(voiceMuted));
    };
    modal.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeVoice();
      } else if (event.key === "Tab") {
        var controls = Array.from(modal.querySelectorAll("button, input")).filter(function (control) {
          return !control.closest("[hidden]") && !control.disabled;
        });
        var first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
  }
  function unlockVoiceAudio() {
    if (!voiceContext) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) try { voiceContext = new Ctx(); } catch (_) {}
    }
    if (voiceContext && voiceContext.state !== "running") {
      voiceContext.resume().catch(function () {});
    }
  }
  function voiceState(t) { if ($("kv51VoiceState")) $("kv51VoiceState").textContent = t; }
  function abortVoiceRecognition() {
    clearTimeout(voiceListenTimer);
    var x = recognizer; recognizer = null;
    if (x) { x.onend = null; x.onerror = null; x.onresult = null; try { x.abort(); } catch (_) {} }
  }
  var activeInterruptMonitor = null, playingAnswer = "";
  function stopInterruptMonitor() {
    var monitor = activeInterruptMonitor;
    activeInterruptMonitor = null;
    if (!monitor) return;
    cancelAnimationFrame(monitor.frame);
    if (monitor.source) monitor.source.disconnect();
    if (monitor.stream) monitor.stream.getTracks().forEach(function (track) { track.stop(); });
  }
  function interruptVoice() {
    if (!playingAnswer || !voiceOpen || voiceMuted) return;
    interruptedAnswer = playingAnswer;
    stopVoiceAudio();
    listenVoice();
  }
  async function startInterruptMonitor(seq) {
    if (activeInterruptMonitor || !navigator.mediaDevices?.getUserMedia || voiceContext?.state !== "running") return;
    var monitor = { frame: 0, source: null, stream: null };
    activeInterruptMonitor = monitor;
    function current() {
      return activeInterruptMonitor === monitor && seq === voicePlaySeq &&
        voiceOpen && !voiceMuted && speaking;
    }
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: {
        echoCancellation: true, noiseSuppression: true, autoGainControl: true
      }});
      if (!current()) {
        stream.getTracks().forEach(function (track) { track.stop(); });
        return;
      }
      monitor.stream = stream;
      var analyser = voiceContext.createAnalyser();
      analyser.fftSize = 1024;
      monitor.source = voiceContext.createMediaStreamSource(stream);
      monitor.source.connect(analyser); // The microphone is never routed to speakers.
      var samples = new Float32Array(analyser.fftSize);
      var noiseFloor = 0.012, loudSince = null;
      var warmupUntil = performance.now() + 100;
      function sample(now) {
        if (!current()) return;
        analyser.getFloatTimeDomainData(samples);
        var power = 0;
        for (var i = 0; i < samples.length; i++) power += samples[i] * samples[i];
        var rms = Math.sqrt(power / samples.length);
        if (now >= warmupUntil && rms > Math.max(0.028, noiseFloor * 2.8)) {
          if (loudSince === null) loudSince = now;
          if (now - loudSince >= 95) {
            interruptVoice();
            return;
          }
        } else {
          loudSince = null;
          if (rms < 0.04) noiseFloor += (rms - noiseFloor) * 0.04;
        }
        monitor.frame = requestAnimationFrame(sample);
      }
      monitor.frame = requestAnimationFrame(sample);
    } catch (_) {
      if (current()) stopInterruptMonitor();
    }
  }
  function showVoicePlayback(answer, seq) {
    playingAnswer = answer;
    $("kv51VoiceModal").querySelector(".kv51-interrupt").hidden = false;
    voiceState("KimyaBot konuşuyor…");
    startInterruptMonitor(seq);
  }
  function normalizeVoiceWords(text) {
    return text.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }
  function matchesPlaybackEcho(transcript, answer) {
    var words = normalizeVoiceWords(transcript);
    return words.split(" ").length >= 4 && (" " + normalizeVoiceWords(answer) + " ").includes(" " + words + " ");
  }
  function stopVoiceAudio() {
    stopInterruptMonitor();
    playingAnswer = "";
    var interrupt = $("kv51VoiceModal")?.querySelector(".kv51-interrupt");
    if (interrupt) interrupt.hidden = true;
    voicePlaySeq++;
    if (voiceFetch) { voiceFetch.abort(); voiceFetch = null; }
    if (voiceBufferSource) {
      voiceBufferSource.onended = null;
      try { voiceBufferSource.stop(); } catch (_) {}
      try { voiceBufferSource.disconnect(); } catch (_) {}
      voiceBufferSource = null;
    }
    if (voiceAudioEl) {
      voiceAudioEl.onended = null;
      try { voiceAudioEl.pause(); voiceAudioEl.removeAttribute("src"); voiceAudioEl.load(); } catch (_) {}
      voiceAudioEl = null;
    }
    if (voiceAudioUrl) { URL.revokeObjectURL(voiceAudioUrl); voiceAudioUrl = null; }
    speaking = false;
  }
  async function speakBotAnswer(answer) {
    if (!voiceOpen || voiceMuted) return;
    var readable = String(answer || "").replace(/[*#_\x60]/g, "").trim();
    if (!readable) return;
    abortVoiceRecognition(); stopVoiceAudio();
    var seq=voicePlaySeq, controller=new AbortController();
    voiceFetch=controller; speaking=true; playingAnswer=readable; interruptedAnswer="";
    var button=$("kv51VoiceModal")?.querySelector(".kv51-interrupt"); if(button)button.hidden=false;
    var client=typeof kv17AuthClient!=="undefined"?kv17AuthClient:null;
    function current(){return seq===voicePlaySeq&&voiceOpen&&!voiceMuted&&!controller.signal.aborted}
    // Short first segment reduces time to first sound; later segments are prefetched during playback.
    var words=readable.split(/\s+/), chunks=[], part="";
    for(var word of words){var limit=chunks.length?400:150;if(part&&(part.length+word.length+1>limit)){chunks.push(part);part=word}else part+=(part?" ":"")+word}
    if(part)chunks.push(part);
    async function getChunk(text){
      var child=new AbortController(), cancel=()=>child.abort(), timer=setTimeout(cancel,10000);
      if(controller.signal.aborted)cancel();else controller.signal.addEventListener("abort",cancel,{once:true});
      try{
        if(!client?.functions)throw Error("Ses bağlantısı bulunamadı");
        var response=await client.functions.invoke("kimyabot-ses",{body:{text},signal:child.signal});
        if(response.error)throw response.error;
        if(!(response.data instanceof Blob)||response.data.size<100||response.data.size>10000000)throw Error("Geçersiz ses");
        return {blob:response.data};
      }catch(error){return {error}}finally{clearTimeout(timer);controller.signal.removeEventListener("abort",cancel)}
    }
    async function playChunk(blob){
      var buffer=null;
      if(voiceContext?.state==="running"){try{buffer=await voiceContext.decodeAudioData(await blob.arrayBuffer())}catch(_){}}
      if(!current())return;
      await new Promise((resolve,reject)=>{
        var done=false;
        function finish(error){if(done)return;done=true;controller.signal.removeEventListener("abort",cancel);if(error)reject(error);else resolve()}
        function cancel(){finish()}
        controller.signal.addEventListener("abort",cancel,{once:true});
        if(buffer){
          try{var source=voiceContext.createBufferSource();source.buffer=buffer;source.connect(voiceContext.destination);voiceBufferSource=source;source.onended=()=>{try{source.disconnect()}catch(_){}if(voiceBufferSource===source)voiceBufferSource=null;finish()};source.start();voiceState("KimyaBot konuşuyor…");return}catch(_){}
        }
        var url=URL.createObjectURL(blob), audio=new Audio(url);voiceAudioUrl=url;voiceAudioEl=audio;
        audio.onended=()=>{URL.revokeObjectURL(url);if(voiceAudioUrl===url)voiceAudioUrl=null;if(voiceAudioEl===audio)voiceAudioEl=null;finish()};
        audio.onerror=()=>finish(Error("Ses oynatılamadı"));
        audio.play().then(()=>{if(current())voiceState("KimyaBot konuşuyor…")}).catch(finish);
      });
    }
    voiceState("Ses hazırlanıyor… Araya girmek için konuş veya düğmeye bas.");
    startInterruptMonitor(seq);
    try{
      var pending=getChunk(chunks[0]);
      for(var i=0;i<chunks.length;i++){
        var data=await pending;if(!current())return;if(data.error)throw data.error;
        if(i+1<chunks.length)pending=getChunk(chunks[i+1]);
        await playChunk(data.blob);if(!current())return;
      }
      if(current()){stopVoiceAudio();listenVoice()}
    }catch(_){if(current()){stopVoiceAudio();listenVoice("Ses oynatılamadı. Yanıtı okuyabilir ya da yeni bir soru sorabilirsin.")}}
    finally{if(voiceFetch===controller)voiceFetch=null}
  }
  function openVoice() {
    createVoiceModal();
    stopDictation();
    if (voiceOpen) return;
    voiceFocus = document.activeElement;
    voiceSession++;
    voiceOpen = true;
    voiceMuted = false;
    voiceRequestInProgress = false;
    // The AudioContext is unlocked by this actual user click before requests begin.
    unlockVoiceAudio();
    stopVoiceAudio();
    var modal = $("kv51VoiceModal");
    if (modal) {
      modal.hidden = false;
      var answer = $("kv51VoiceAnswer");
      answer.textContent = "";
      answer.hidden = true;
      modal.querySelector("form").hidden = true;
      modal.querySelector("button[type='submit']").disabled = false;
      modal.querySelector(".kv51-close").focus();
      var mute = modal.querySelector(".kv51-mute");
      if (mute) {
        mute.textContent = "♩";
        mute.setAttribute("aria-label", "Mikrofonu kapat");
        mute.setAttribute("aria-pressed", "false");
      }
    }
    if (!Recognition) {
      modal.querySelector(".kv51-mute").click();
      voiceState("Bu tarayıcı mikrofonu desteklemiyor. Yazarak devam edebilirsin.");
    }
    else listenVoice();
  }
  function closeVoice() {
    if (!voiceOpen) return;
    voiceOpen = false;
    voiceSession++;
    interruptedAnswer = "";
    abortVoiceRecognition();
    stopVoiceAudio();
    $("kv51VoiceModal").hidden = true;
    if (voiceFocus?.isConnected) voiceFocus.focus();
    voiceFocus = null;
  }
  window.addEventListener("pagehide", closeVoice);
  function voiceInputUnavailable(message) {
    if (!voiceMuted) $("kv51VoiceModal").querySelector(".kv51-mute").click();
    voiceState(message);
  }
  function listenVoice(statusMessage) {
    if (!voiceOpen || voiceMuted || speaking || voiceRequestInProgress || recognizer || !Recognition) return;
    clearTimeout(voiceListenTimer);
    var session = voiceSession;
    function retry() {
      voiceState("Dinliyorum…");
      voiceListenTimer = setTimeout(function () {
        if (session === voiceSession) listenVoice();
      }, 450);
    }
    try {
      var r = new Recognition(); recognizer = r;
      r.lang = "tr-TR"; r.continuous = false; r.interimResults = false; r.maxAlternatives = 1;
      voiceState(statusMessage || (interruptedAnswer ? "Seni dinliyorum…" : "Dinliyorum… Kimya sorunu söyle."));
      r.onresult = function (e) {
        if (recognizer !== r) return;
        var transcript = Array.from(e.results).map(function (x) { return x[0] ? x[0].transcript : ""; }).join(" ").trim();
        if (!transcript) return;
        var echo = interruptedAnswer && matchesPlaybackEcho(transcript, interruptedAnswer);
        interruptedAnswer = "";
        abortVoiceRecognition();
        if (echo) {
          retry();
          return;
        }
        askVoice(transcript);
      };
      r.onerror = function (e) {
        if (recognizer !== r) return;
        recognizer = null;
        interruptedAnswer = "";
        if (e.error === "aborted" || e.error === "no-speech") retry();
        else if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          voiceInputUnavailable("Mikrofon izni verilmedi. Yazarak devam edebilir veya tarayıcıdan izin verebilirsin.");
        } else {
          voiceInputUnavailable("Sesli giriş kullanılamıyor. Yazarak devam edebilir veya mikrofonu yeniden açabilirsin.");
        }
      };
      r.onend = function () {
        if (recognizer !== r) return;
        recognizer = null;
        interruptedAnswer = "";
        retry();
      };
      r.start();
    } catch (_) {
      recognizer = null;
      voiceInputUnavailable("Mikrofon başlatılamadı. Yazarak devam edebilirsin.");
    }
  }
  async function askVoice(message) {
    if (!voiceOpen || voiceRequestInProgress) return;
    var field = $("mainAsk");
    if (!field || typeof window.askBot !== "function") return;
    var session = voiceSession;
    var submit = $("kv51VoiceModal").querySelector("button[type='submit']");
    var result = $("kv51VoiceAnswer");
    var draft = field.value;
    var answer;
    voiceRequestInProgress = true;
    submit.disabled = true;
    result.hidden = true;
    voiceState("KimyaBot düşünüyor…");
    try {
      var request;
      field.value = message;
      try { request = window.askBot("main"); }
      finally { field.value = draft; }
      answer = await request;
    } catch (_) {
      answer = "";
    } finally {
      if (session === voiceSession) {
        voiceRequestInProgress = false;
        submit.disabled = false;
      }
    }
    if (session !== voiceSession) return;
    if (!isReply(answer)) {
      var retryMessage = "Yanıt alınamadı. Hesabını ve bağlantını kontrol edip tekrar dene.";
      if (voiceMuted) voiceState(retryMessage);
      else listenVoice(retryMessage);
      return;
    }
    result.textContent = answer;
    result.hidden = false;
    if (voiceMuted) voiceState("Mikrofon kapalı.");
    else await speakBotAnswer(answer);
  }
  function initGames() {
    if ($('kv75Catalog')) return;
    var oldGrid = $("gameCards"), holder = $("kv47Games"), extraGrid = $("kv47GameGrid");
    if (!oldGrid || !holder || !extraGrid) return;
    if (oldGrid.contains(holder)) return;
    var top = holder.querySelector(".kv47-games-top");
    var selector = $("kv47GameGrade");
    if (selector) {
      var bar = el("div", "kv51-class-filter");
      var lab = el("label", "", "Oyunları sınıfa göre filtrele:");
      lab.appendChild(selector);
      bar.appendChild(lab); oldGrid.before(bar);
    }
    oldGrid.append(holder);
    ["stoich", "acids", "periodic"].forEach(function (id) {
      var card = extraGrid.querySelector('[data-kv47-game="' + id + '"]');
      if (card) card.remove();
    });
    Array.from(extraGrid.querySelectorAll(".kv47-game-card")).forEach(function (card, i) {
      if (card.querySelector(".kv51-cover")) return;
      var cover = el("div", "kv51-cover");
      var graphic = card.querySelector(".kv47-glyph");
      var tag = el("span", "", graphic ? graphic.textContent : "⚛");
      cover.style.background = "radial-gradient(circle at 70% 30%,hsla(" + (195 + i * 17 % 110) + ",83%,58%,.5),transparent 45%),radial-gradient(circle at 20% 85%,#5c46b75f,transparent 46%),linear-gradient(145deg,#19365e,#0a1433)";
      cover.append(tag); card.prepend(cover);
    });
    buildClassGames(oldGrid);
    function refreshCards() {
      ["stoich", "acids", "periodic"].forEach(function (id) {
        var duplicate = extraGrid.querySelector('[data-kv47-game="' + id + '"]');
        if (duplicate) duplicate.remove();
      });
      Array.from(extraGrid.querySelectorAll(".kv47-game-card")).forEach(function (card, i) {
        if (card.querySelector(".kv51-cover")) return;
        var art = el("div", "kv51-cover");
        var glyph = card.querySelector(".kv47-glyph");
        art.style.background = "radial-gradient(circle at 70% 30%,hsla(" + (195 + i * 17 % 110) + ",83%,58%,.5),transparent 45%),radial-gradient(circle at 20% 85%,#5c46b75f,transparent 46%),linear-gradient(145deg,#19365e,#0a1433)";
        art.append(el("span", "", glyph ? glyph.textContent : "⚛"));
        card.prepend(art);
      });
    }
    new MutationObserver(refreshCards).observe(extraGrid, { childList: true });
    var classCards = $("kv51ClassGames");
    new MutationObserver(function () {
      if (!oldGrid.contains(holder)) oldGrid.append(holder);
      if (classCards && !oldGrid.contains(classCards)) oldGrid.append(classCards);
    }).observe(oldGrid, { childList: true });
  }
  var classroomGames = [
    { id:"class-bingo", title:"Periyodik Bingo", desc:"Akıllı tahtada elementleri söyle, öğrenciler bingo kartını işaretlesin.", grade:9, glyph:"BİNGO" },
    { id:"class-tabu", title:"Kimya Tabu", desc:"Yasak kelimeleri kullanmadan kimya kavramını takımına anlat.", grade:10, glyph:"TABU" },
    { id:"class-relay", title:"Takım Rölesi", desc:"Sınıf takımları açık uçlu sorularla tahtada puan toplasın.", grade:11, glyph:"VS" }
  ];
  function buildClassGames(grid) {
    if ($("kv51ClassGames")) return;
    var box = el("div"); box.id = "kv51ClassGames"; box.style.display = "contents"; grid.append(box);
    classroomGames.forEach(function (g, i) {
      var card = el("button", "kv47-game-card");
      card.type = "button"; card.setAttribute("data-kv51-class", g.id);
      var cover = el("div", "kv51-cover");
      cover.style.background = "radial-gradient(circle at 70% 30%,#517fe285,transparent 47%),radial-gradient(circle at 15% 80%,#b166ca65,transparent 48%),linear-gradient(140deg,#153960,#0b1331)";
      cover.append(el("span", "", g.glyph)); card.append(cover);
      card.append(el("small", "", "SINIF İÇİ · TAKIM OYUNU"), el("strong", "", g.title), el("p", "", g.desc), el("span", "kv47-launch", "Oyunu aç →"));
      card.onclick = function () { launchClassGame(g.id); };
      box.append(card);
    });
  }
  var bingoPool = ["H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca","Fe","Cu","Zn","Ag","Au","Br","I","Ni","Co","Ti","Cr","Mn","Pb"];
  var tabuDeck = [
    ["Atom","Proton","Nötron","Elektron"],["Molekül","Atom","Bağ","Oksijen"],["Periyot","Tablo","Yatay","Grup"],["İyon","Elektron","Yük","Katyon"],
    ["Asit","pH","Ekşi","Hidrojen"],["Baz","pH","Sabun","Hidroksit"],["İzotop","Nötron","Proton","Kütle"],["Katalizör","Hız","Tepkime","Enzim"],
    ["Elektron","Negatif","Proton","Kabuk"],["Metal","İletken","Parlak","Elektron"],["Çözelti","Çözücü","Çözünen","Su"],["Mol","Avogadro","Tanecik","6,02"]
  ];
  var relayDeck = [
    ["Na simgesi hangi elementindir?","Sodyum."],["Aynı elementin izotoplarında hangi parçacığın sayısı aynıdır?","Proton sayısı."],
    ["Periyodik tablonun yatay satırına ne denir?","Periyot."],["Suyun molekül formülü nedir?","H₂O."],
    ["Nötr bir atomda proton ve elektron sayıları nasıldır?","Eşittir."],["Asitlerin 25 °C'de yaklaşık pH aralığı nedir?","7'den küçüktür."],
    ["Fe hangi elementtir?","Demir."],["Bir kimyasal tepkimede atom sayısı korunur mu?","Evet; atom türleri ve sayıları korunur."],
    ["CO₂ içindeki karbon sayısı kaçtır?","1."],["Elektrolit ne sağlar?","Çözeltide iyon hareketiyle elektrik iletimini sağlar."],
    ["NaCl hangi iyonlardan oluşur?","Na⁺ ve Cl⁻."],["İndirgenme elektron alımı mıdır?","Evet."]
  ];
  function shuffled(a) {
    var arr = a.slice(); for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    } return arr;
  }
  function classShell(title, desc) {
    if (typeof window.go === "function") window.go("play");
    $("playTitle").textContent = title; $("playSubtitle").textContent = desc;
    var root = $("playContent"); root.className = "gameboard kv50-arcade";
    root.replaceChildren();
    var panel = el("article", "kv50-stage");
    var heading = el("h2", "", title), sub = el("p", "", desc), area = el("div");
    area.id = "kv51ClassArea";
    panel.append(heading, sub, area);
    root.append(panel); return area;
  }
  function launchClassGame(id) {
    if (id === "class-bingo") return bingo();
    if (id === "class-tabu") return tabu();
    if (id === "class-relay") return relay();
  }
  function bingo() {
    var area = classShell("Periyodik Bingo", "Öğretmen elementin adını söyler; kartında simgesini bulup işaretle.");
    var card = el("div"); card.style.cssText = "display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:20px 0";
    var symbols = shuffled(bingoPool).slice(0,25);
    var marked = new Set(), buttons = [];
    symbols.forEach(function (s, i) {
      var b = el("button", "", s);
      b.type = "button"; b.style.cssText = "min-height:58px;border-radius:10px;border:1px solid #5074b2;background:#19345e;color:white;font-weight:800;font-size:18px";
      b.onclick = function () {
        if (marked.has(i)) { marked.delete(i); b.style.background = "#19345e"; }
        else { marked.add(i); b.style.background = "#2d806c"; }
        var lines = [];
        for (var r = 0; r < 5; r++) { lines.push([0,1,2,3,4].map(function (c) { return r*5+c; })); lines.push([0,1,2,3,4].map(function (c) { return c*5+r; })); }
        lines.push([0,6,12,18,24],[4,8,12,16,20]);
        result.textContent = lines.some(function (line) { return line.every(function (x) { return marked.has(x); }); }) ? "BİNGO! Bir satır, sütun veya çapraz tamamlandı." : marked.size + " / 25 işaretli";
      }; card.append(b); buttons.push(b);
    });
    var result = el("p", "kv47-feedback", "Sınıf içinde oynanır; otomatik lig XP vermez.");
    var again = el("button", "btn alt", "Yeni bingo kartı"); again.onclick = bingo;
    area.append(card,result,again);
  }
  function tabu() {
    var area = classShell("Kimya Tabu", "Kelimeyi takım arkadaşına yasak sözcükleri kullanmadan anlat. Akıllı tahta için gizleme ve grup puanları.");
    var deck = shuffled(tabuDeck), index = 0, time = 60, clock = null, revealed = false, running = false;
    var teams = [{name:"Grup 1",score:0},{name:"Grup 2",score:0}], active = 0;
    if (typeof window.kv53TabuCleanup === "function") window.kv53TabuCleanup();
    var heading = el("div","kv53-tabu-header");
    var current = el("strong","kv53-tabu-current");
    var addTeam = el("button","btn ghost kv53-tabu-add","＋ Grup ekle"); addTeam.type="button";
    heading.append(current,addTeam);
    var groups = el("div","kv53-tabu-groups"); groups.setAttribute("aria-label","Oynayan gruplar");
    var panel = el("div","kv47-feedback kv53-tabu-panel");
    var word = el("h2","kv53-tabu-word");
    var forbidden = el("p","kv53-tabu-forbidden");
    var indicator = el("p","kv53-tabu-timer");
    var coverTip = el("p","kv53-tabu-tip","Kelime gizli başlar. Anlatacak kişi hazır olunca “Göster”e basıp sonra tekrar gizleyebilir.");
    var info = el("p","kv53-tabu-info");
    panel.append(word,forbidden,indicator,coverTip);
    var start = el("button","btn","60 saniyeyi başlat"); start.type="button";
    var toggle = el("button","btn alt kv53-tabu-toggle","Kelimeyi göster");toggle.type="button";
    var correct = el("button","btn alt","Bildik +1");correct.type="button";
    var pass = el("button","btn ghost","Pas");pass.type="button";
    var nextTeam = el("button","btn ghost","Sıradaki gruba geç");nextTeam.type="button";
    var again = el("button","btn ghost","Yeniden başla");again.type="button";
    var actions = el("div","actionrow kv53-tabu-actions");actions.append(start,toggle,correct,pass,nextTeam,again);
    area.append(heading,groups,panel,actions,info);
    function clearClock(){if(clock!==null){clearInterval(clock);clock=null;}}
    function renderGroups(){
      groups.replaceChildren();
      teams.forEach(function(team,i){
        var b=el("button","kv53-tabu-group"+(i===active?" is-active":""),team.name+" · "+team.score+" puan");
        b.type="button"; b.disabled=running;b.setAttribute("aria-pressed",String(i===active));
        b.onclick=function(){if(running)return;active=i;info.textContent=team.name+" seçildi.";render();};
        groups.append(b);
      });
    }
    function render(){
      var item=deck[index % deck.length];
      word.textContent = revealed ? item[0] : "Kelime gizli";
      forbidden.textContent = revealed ? "YASAK: "+item.slice(1).join(" · ") : "Yasaklı kelimeler gizlendi";
      toggle.textContent = revealed ? "Kelimeyi gizle" : "Kelimeyi göster";
      toggle.setAttribute("aria-pressed",String(revealed));
      current.textContent="Sıra: "+teams[active].name;
      indicator.textContent=time+" saniye · "+teams[active].name+": "+teams[active].score+" puan"+(running?" · Süre işliyor":"");
      start.disabled=running; correct.disabled=!running; pass.disabled=!running;
      nextTeam.disabled=running; addTeam.disabled=running || teams.length>=6;
      renderGroups();
    }
    function advance(){
      index++;
      if(index>=deck.length){deck=shuffled(tabuDeck);index=0;}
      revealed=false;render();
    }
    function finishTurn(){
      if(!running)return;
      clearClock();running=false;revealed=false;
      var finished=teams[active].name;
      active=(active+1)%teams.length;
      time=60;
      info.textContent=finished+" turu bitti. Sıradaki "+teams[active].name+".";
      render();
    }
    start.onclick=function(){
      if(running)return;
      running=true;time=60;revealed=false;info.textContent=teams[active].name+" için süre başladı.";
      clock=setInterval(function(){time=Math.max(0,time-1);if(time===0)finishTurn();else indicator.textContent=time+" saniye · "+teams[active].name+": "+teams[active].score+" puan · Süre işliyor";},1000);
      render();
    };
    toggle.onclick=function(){revealed=!revealed;render();};
    correct.onclick=function(){
      if(!running)return;
      teams[active].score++;info.textContent=teams[active].name+" +1 puan kazandı.";advance();
    };
    pass.onclick=function(){if(!running)return;info.textContent="Pas geçildi. Sıradaki kelime gizlendi.";advance();};
    nextTeam.onclick=function(){
      if(running)return;active=(active+1)%teams.length;time=60;revealed=false;
      info.textContent="Sıra "+teams[active].name+" grubuna geçti.";render();
    };
    addTeam.onclick=function(){
      if(running||teams.length>=6)return;
      teams.push({name:"Grup "+(teams.length+1),score:0});
      info.textContent="Grup "+teams.length+" eklendi.";render();
    };
    again.onclick=function(){
      clearClock();running=false;revealed=false;deck=shuffled(tabuDeck);index=0;time=60;active=0;
      teams.forEach(function(t){t.score=0;});
      info.textContent="Oyun sıfırlandı.";render();
    };
    window.kv53TabuCleanup=function(){clearClock();running=false;};
    window.addEventListener("hashchange",function cleanup(){
      if(location.hash!=="#play"){clearClock();window.removeEventListener("hashchange",cleanup);}
    });
    info.textContent="Önce grup seç, ardından süreyi başlat. Yeni kelimeler gizli gelir.";
    render();
  }
  function relay() {
    var area = classShell("Takım Rölesi", "Öğretmen soruyu okur, takımlar cevap verir; puanları birlikte kaydedin.");
    var questions = shuffled(relayDeck), step = 0, scores = [0,0,0,0], teamCount = 2;
    var teams = el("div", "actionrow");
    var ask = el("h2"), answer = el("p","kv47-feedback"); answer.hidden = true;
    var scoreRow = el("div", "actionrow");
    var countLabel = el("label", "", "Takım sayısı: ");
    var count = el("select"); [2,3,4].forEach(function (n) { var opt=el("option","",n+" takım"); opt.value=n;count.append(opt); });
    count.onchange = function () { teamCount=Number(count.value); drawScores(); };
    countLabel.append(count); teams.append(countLabel);
    var reveal = el("button","btn alt","Cevabı göster"); reveal.onclick = function () { answer.hidden=false; };
    var next = el("button","btn","Sıradaki soru"); next.onclick = function () { step=(step+1)%questions.length; renderQ(); };
    function renderQ() { ask.textContent="Soru "+(step+1)+": "+questions[step][0]; answer.textContent="Örnek cevap: "+questions[step][1];answer.hidden=true; }
    function drawScores() { scoreRow.replaceChildren();for(var i=0;i<teamCount;i++){(function(i){var box=el("div","kv47-feedback");var label=el("strong","", "Takım "+(i+1)+" · "+scores[i]+" puan");var yes=el("button","btn small","+10");var no=el("button","btn ghost small","−5");yes.onclick=function(){scores[i]+=10;drawScores()};no.onclick=function(){scores[i]-=5;drawScores()};box.append(label,el("br"),yes,no);scoreRow.append(box);})(i);} }
    var actions = el("div","actionrow");actions.append(reveal,next);
    area.append(teams,ask,answer,scoreRow,actions);drawScores();renderQ();
    area.append(el("p","kv47-mini-note","Takım puanları bu oyun içinde tutulur; Supabase lig XP değildir."));
  }
  function initChooseThenCheck() {
    var root = $("playContent");
    if (!root || root.dataset.kv51Observer) return;
    root.dataset.kv51Observer = "yes";
    function prepare() {
      var verify = $("kv50Verify");
      var tiles = $("kv50HuntTiles"), bins = $("kv50SortBins");
      if (verify && (tiles || bins) && !verify.dataset.kv51Check) {
        verify.hidden = false; verify.disabled = true; verify.dataset.kv51Check="yes";
        verify.addEventListener("click", function () {
          if (!selectedAnswer) return;
          commitClick=true;
          try { selectedAnswer.click(); } finally { commitClick=false; selectedAnswer=null; }
        });
      }
      var choices = root.querySelector("#kv47QuestionZone .kv47-options");
      if (choices && !choices.dataset.kv51Check) {
        choices.dataset.kv51Check = "yes";
        var button = el("button", "btn", "Kontrol et"); button.type = "button"; button.disabled = true;
        button.onclick = function () {
          if (!selectedAnswer) return;
          var chosen=selectedAnswer; selectedAnswer=null; commitClick=true;
          try { chosen.click(); } finally { commitClick=false; button.disabled=true; }
        };
        choices.after(button);
      }
      if (verify && !root.querySelector(".kv51-hint")) {
        var hint=el("button","kv51-hint","İpucu"); hint.type="button";
        hint.onclick=function () {
          var msg=$("kv50GameMessage");if (!msg) return;
          var clue = tiles ? "Elementin simgesini ve Türkçe adını eşleştir. Benzer harflere dikkat et." :
                     bins ? "Önce kartın türünü belirle, sonra uygun kategoriye yerleştir." :
                     "Verilen hedef ile mevcut değerleri karşılaştır. Birimleri de kontrol et.";
          msg.textContent = "İpucu: " + clue;
        };
        verify.before(hint);
      }
      if (choices && !root.querySelector(".kv51-choicehint")) {
        var h=el("button","kv51-hint kv51-choicehint","İpucu");
        h.type="button";
        h.onclick=function () { var f=$("kv47Feedback");if (f){f.hidden=false;f.textContent="İpucu: Önce soru kökündeki kavramı bul; diğer seçenekleri onunla karşılaştır."; } };
        var check=choices.nextElementSibling;if(check)check.after(h);
      }
    }
    var observer=new MutationObserver(prepare);
    observer.observe(root,{childList:true,subtree:true});
    document.addEventListener("click",function (e) {
      if (commitClick) return;
      var option=e.target.closest("#kv50HuntTiles .kv50-tile,#kv50SortBins button,#kv47QuestionZone .kv47-options button");
      if (!option || !root.contains(option)) return;
      e.preventDefault();e.stopImmediatePropagation();
      var container=option.parentElement;
      if (container) Array.from(container.querySelectorAll("button")).forEach(function (b) { b.classList.remove("selected"); });
      option.classList.add("selected");selectedAnswer=option;
      var check=$("kv50Verify");
      if (check && root.querySelector("#kv50HuntTiles,#kv50SortBins")) check.disabled=false;
      else {var other=root.querySelector("#kv47QuestionZone .kv47-options + button");if(other)other.disabled=false;}
    },true);
    prepare();
  }
  function initPeriodic() {
    var popup=document.querySelector(".kv50-info-popup");
    if (!popup || popup.dataset.kv51Extra) return;
    popup.dataset.kv51Extra="yes";
    var examples={
      H:["Renksiz, hafif gazdır.","Örnek: su (H₂O) molekülünde bulunur."],
      He:["Soy gazdır, kolay tepkimeye girmez.","Örnek: helyum balonları ve düşük sıcaklık soğutması."],
      Li:["Çok hafif bir alkali metaldir.","Örnek: şarj edilebilir pillerde lityum bileşikleri."],
      C:["Elmas ve grafit farklı biçimleridir.","Örnek: kurşun kalemde grafit, canlılarda organik moleküller."],
      N:["Atmosferin büyük kısmını oluşturur.","Örnek: bitki gübrelerinde azotlu bileşikler."],
      O:["Solunumda ve yanmada rol oynar.","Örnek: hastanelerde oksijen gazı."],
      Na:["Alkali metaldir, saf hâli suyla şiddetli tepkime verir.","Örnek: sofra tuzunda Na⁺ iyonu."],
      Mg:["Hafif, gümüş renkli metaldir.","Örnek: alaşımlar ve klorofilin merkezindeki Mg."],
      Al:["Hafif ve korozyona dayanıklı metaldir.","Örnek: içecek kutuları, uçak gövdeleri."],
      Si:["Yarı iletken özelliği önemlidir.","Örnek: bilgisayar çipleri ve güneş panelleri."],
      S:["Sarı renkli bir ametaldir.","Örnek: kauçuğun vulkanizasyonu."],
      Cl:["Halojendir; element hâli zehirlidir.","Örnek: su arıtmada klor içeren bileşikler."],
      Ca:["Toprak alkali metaldir.","Örnek: kemikteki kalsiyum içeren mineraller."],
      Fe:["Manyetik özellik gösterebilir; çeliğin ana bileşenidir.","Örnek: inşaat demiri, köprüler ve otomobil parçaları."],
      Cu:["Isı ve elektriği çok iyi iletir.","Örnek: elektrik kabloları, bakır borular."],
      Zn:["Çeliği paslanmaya karşı korumada kullanılır.","Örnek: galvaniz kaplama."],
      Ag:["Çok iyi elektrik iletkenidir.","Örnek: takılar ve bazı elektrik bağlantıları."],
      Au:["Kolay oksitlenmez, iyi iletkendir.","Örnek: takılar ve elektronik bağlantı uçları."],
      Ne:["Soy gazdır; ışık tüplerinde parlar.","Örnek: neon tabelaları."],
      Ar:["Kimyasal olarak oldukça kararlıdır.","Örnek: kaynak sırasında koruyucu gaz."],
      I:["Halojen sınıfındadır.","Örnek: iyotlu tuzda iyodür/iyodat bileşikleri."],
      Pb:["Yoğun ve toksik bir metaldir.","Örnek: kurşun-asit aküler."]
    };
    var observer=new MutationObserver(function () {
      if (!popup.classList.contains("visible") || popup.querySelector(".kv51-morefacts")) return;
      var sym=popup.querySelector(".kv50-info-symbol");
      var facts=sym && examples[sym.textContent.trim()];
      if (!facts) return;
      var extra=el("div","kv51-morefacts");
      facts.forEach(function (f,i) {
        var p=el("p","kv51-fact");
        var b=el("b","",i===0?"Önemli özellik: ":"Günlük örnek: ");
        p.append(b,document.createTextNode(f)); extra.append(p);
      });
      popup.append(extra);
    });
    observer.observe(popup,{childList:true});
  }

  function initFooter() {
    var footer = document.querySelector("footer.footer");
    if (!footer) return;
    if (!footer.querySelector(".kv51-footer-credit")) {
      var links = footer.querySelector(".kv15-site-links");
      footer.replaceChildren();
      if (links) footer.append(links);
      footer.append(
        el("p", "kv51-footer-main", "⚛ KimyaVerse · Kimya öğrenmenin etkileşimli yolu"),
        el("p", "kv51-footer-note", "Deneyler ve dersler eğitim amaçlıdır. Gerçek kimyasallarla yalnızca uygun güvenlik önlemleri ve öğretmen gözetiminde çalış."),
        el("p", "kv51-footer-credit", "Designed & Developed by Miray Aygün · 2026")
      );
    }
    // Periyodik tablo ve sonraki sayfalar dinamik ekleniyor: footer daima en sonda.
    var wrapper = footer.parentElement;
    if (!wrapper || wrapper.dataset.kv51FooterOrder) return;
    wrapper.dataset.kv51FooterOrder = "yes";
    function keepFooterLast() {
      if (footer.parentElement === wrapper && wrapper.lastElementChild !== footer) wrapper.appendChild(footer);
    }
    keepFooterLast();
    new MutationObserver(keepFooterLast).observe(wrapper, { childList: true });
  }
  function initSitePolish() {
    // Replace the invalid favicon without requiring a page rebuild.
    var ico = document.querySelector('link[rel="icon"]') || document.createElement("link");
    ico.rel = "icon"; ico.type = "image/svg+xml";
    ico.href = "favicon.svg?v=67";
    if (!ico.parentNode) document.head.appendChild(ico);
    // Actual sidebar links are BUTTONS with data-side-page, not #hash anchors.
    // Close the active PhET experiment through its own working Back handler.
    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || !target.closest) return;
      var button = target.closest("button[data-side-page],nav button[data-page],[data-feature]");
      if (!button) return;
      var id = button.dataset.sidePage || button.dataset.page || button.dataset.feature;
      if (id === "lab") {
        var back = $("kv43SimBack");
        if (back) back.click();
      }
    }, true);
  }
  function init() {
    initSitePolish();
    initComposer();
    initGames(); initChooseThenCheck(); initPeriodic(); initFooter();
    // Legacy game collections may mount after this initializer: rehome them
    // once, preserving their original click delegation and grade selector.
    var gamesRoot = $("games");
    if (gamesRoot) {
      var gameRepairing = false;
      new MutationObserver(function () {
        if (gameRepairing) return;
        var holder = $("kv47Games"), grid = $("gameCards");
        if (!holder || !grid || grid.contains(holder)) return;
        gameRepairing = true;
        try { initGames(); } finally { gameRepairing = false; }
      }).observe(gamesRoot, { childList: true, subtree: false });
      if (!gamesRoot.dataset.kv59GamesRecovery) {
        gamesRoot.dataset.kv59GamesRecovery = "1";
        setTimeout(initGames, 250);
        setTimeout(initGames, 1200);
      }
    }
    if (!$("kv75Catalog") && !document.querySelector("script[data-kv53-game-art]")) { var artScript=document.createElement("script"); artScript.src="kv53-game-art.js"; artScript.dataset.kv53GameArt="true"; document.body.appendChild(artScript); }
    if (!$("kv75Catalog") && !document.querySelector("script[data-kv54-grade-games]")) { var gradeScript=document.createElement("script"); gradeScript.src="kv54-grade-games.js"; gradeScript.dataset.kv54GradeGames="true"; document.body.appendChild(gradeScript); }
    if (!document.querySelector("script[data-kv55-onboarding]")) { var onboardingScript=document.createElement("script"); onboardingScript.src="kv55-onboarding.js?v=67"; onboardingScript.dataset.kv55Onboarding="true"; document.body.appendChild(onboardingScript); }
    if (!document.querySelector("script[data-kv57-hover]")) { var tooltipScript=document.createElement("script"); tooltipScript.src="kv57-league-hover.js?v=60"; tooltipScript.dataset.kv57Hover="true"; document.body.appendChild(tooltipScript); }
    var periodic=$("periodic");if(periodic)periodic.style.minHeight="calc(100vh - 240px)";
    window.addEventListener("pagehide",function(){closeVoice();stopDictation();if(currentImage&&currentImage.url)URL.revokeObjectURL(currentImage.url);});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",function(){setTimeout(init,0);},{once:true});
  else setTimeout(init,0);
})();
