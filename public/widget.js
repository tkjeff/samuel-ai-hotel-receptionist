(() => {
  "use strict";
  const script = document.currentScript;
  if (!script) return;
  const HOTEL_ID = script.dataset.hotelId;
  const API_BASE = (script.dataset.apiBase || new URL(script.src).origin).replace(/\/$/, "");
  if (!HOTEL_ID) {
    console.error("SamuEl AI: hotel ID is missing.");
    return;
  }
  if (window.__SAMUEL_HOTEL_BOT__) return;
  window.__SAMUEL_HOTEL_BOT__ = true;
  const API_URL = `${API_BASE}/api/chat`;
  let hotel = null;
  let messages = [];
  let sending = false;
  const host = document.createElement("div");
  host.id = "samuel-hotel-chat";
  const shadow = host.attachShadow({ mode: "open" });
  document.body.appendChild(host);
  const style = document.createElement("style");
  style.textContent = `
    * { box-sizing: border-box; }
    .launcher { position: fixed; right: 22px; bottom: 22px; width: 62px; height: 62px; border: 0; border-radius: 50%; background: var(--primary, #B89554); color: #171717; font-size: 27px; cursor: pointer; z-index: 999999; box-shadow: 0 5px 25px #0003; }
    .window { position: fixed; right: 22px; bottom: 96px; width: min(380px, calc(100vw - 28px)); height: min(570px, calc(100dvh - 125px)); background: white; border-radius: 18px; box-shadow: 0 12px 50px #0003; overflow: hidden; display: none; flex-direction: column; font-family: Arial, sans-serif; z-index: 999999; color: #252525; }
    .window.open { display: flex; }
    .header { background: var(--secondary, #171717); color: white; padding: 17px; display: flex; align-items: center; gap: 12px; }
    .brand { flex: 1; min-width: 0; }
    .brand strong { font-size: 15px; display: block; }
    .brand small { font-size: 11px; color: #ddd; display: block; margin-top: 5px; }
    .logo { width: 38px; height: 38px; border-radius: 10px; object-fit: cover; background: white; display: none; }
    .close { border: 0; background: transparent; color: white; font-size: 25px; cursor: pointer; }
    .messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #faf9f7; }
    .bubble { max-width: 86%; padding: 12px 14px; border-radius: 13px; font-size: 13px; line-height: 1.55; overflow-wrap: anywhere; white-space: pre-wrap; }
    .bot { background: white; border: 1px solid #eee; align-self: flex-start; border-bottom-left-radius: 3px; }
    .user { background: var(--primary, #B89554); color: #171717; align-self: flex-end; border-bottom-right-radius: 3px; }
    .typing { font-size: 12px; color: #777; padding: 0 16px 8px; display: none; }
    .controls { border-top: 1px solid #eee; padding: 12px; background: white; }
    .inputrow { display: flex; gap: 8px; }
    .inputrow input { min-width: 0; flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 10px; outline: none; font-size: 14px; }
    .send { border: 0; border-radius: 10px; padding: 0 17px; background: var(--primary, #B89554); color: #171717; font-weight: bold; cursor: pointer; }
    .whatsapp { display: none; width: 100%; margin-top: 9px; padding: 11px; background: #168c50; color: white; border: 0; border-radius: 10px; font-size: 13px; font-weight: bold; cursor: pointer; }
    .footer { text-align: center; padding-top: 9px; font-size: 10px; color: #999; }
  `;
  shadow.appendChild(style);
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="launcher" aria-label="Open hotel chat">✦</button>
    <section class="window" aria-label="Hotel receptionist">
      <header class="header">
        <img class="logo" alt="Hotel logo">
        <div class="brand">
          <strong class="hotel-name">Hotel Reception</strong>
          <small>● Virtual receptionist · Available 24/7</small>
        </div>
        <button class="close" aria-label="Close chat">×</button>
      </header>
      <div class="messages" aria-live="polite"></div>
      <div class="typing">Receptionist is typing...</div>
      <div class="controls">
        <div class="inputrow">
          <input type="text" placeholder="Type your message..." maxlength="1500" aria-label="Your message">
          <button class="send">Send</button>
        </div>
        <button class="whatsapp">Continue on WhatsApp ↗</button>
        <div class="footer">Powered by SamuEl AI · SamuEl Holdings</div>
      </div>
    </section>
  `;
  shadow.appendChild(root);
  const $ = (selector) => root.querySelector(selector);
  const launcher = $(".launcher");
  const chatWindow = $(".window");
  const closeButton = $(".close");
  const input = $(".inputrow input");
  const sendButton = $(".send");
  const messageBox = $(".messages");
  const typing = $(".typing");
  const whatsappButton = $(".whatsapp");
  function addMessage(text, role) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${role}`;
    bubble.textContent = text;
    messageBox.appendChild(bubble);
    messageBox.scrollTop = messageBox.scrollHeight;
  }
  function showTyping(value) {
    typing.style.display = value ? "block" : "none";
    sendButton.disabled = value;
  }
  async function loadHotel() {
    try {
      const url = new URL(API_URL);
      url.searchParams.set("hotel", HOTEL_ID);
      const response = await fetch(url);
      if (!response.ok) throw new Error("Hotel configuration unavailable");
      const data = await response.json();
      hotel = data.hotel;
      if (!hotel) throw new Error("Invalid hotel configuration");
      root.style.setProperty("--primary", hotel.colours.primary);
      root.style.setProperty("--secondary", hotel.colours.secondary);
      $(".hotel-name").textContent = hotel.name;
      if (hotel.logo) {
        $(".logo").src = hotel.logo;
        $(".logo").style.display = "block";
      }
      addMessage(hotel.greeting, "bot");
    } catch (error) {
      addMessage("Welcome! Our receptionist is temporarily unavailable. Please contact the hotel directly.", "bot");
    }
  }
  async function sendMessage() {
    const text = input.value.trim();
    if (!text || sending || !hotel) return;
    sending = true;
    addMessage(text, "user");
    messages.push({ role: "user", content: text });
    input.value = "";
    showTyping(true);
    try {
      const response = await fetch(`${API_URL}?hotel=${encodeURIComponent(HOTEL_ID)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId: HOTEL_ID, messages: messages.slice(-12) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      addMessage(data.reply, "bot");
      messages.push({ role: "assistant", content: data.reply });
      whatsappButton.style.display = "block";
    } catch (error) {
      addMessage("I'm temporarily unable to respond. Please contact reception on WhatsApp.", "bot");
    } finally {
      sending = false;
      showTyping(false);
      input.focus();
    }
  }
  function openWhatsApp() {
    if (!hotel?.whatsapp) return;
    const number = hotel.whatsapp.replace(/\D/g, "");
    const transcript = messages.map(m => `${m.role === "user" ? "Customer" : "Receptionist"}: ${m.content}`).join("\n");
    const text = `Hello ${hotel.name}, I need assistance.\n\n${transcript}`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }
  launcher.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
    if (chatWindow.classList.contains("open")) input.focus();
  });
  closeButton.addEventListener("click", () => chatWindow.classList.remove("open"));
  sendButton.addEventListener("click", sendMessage);
  input.addEventListener("keydown", event => { if (event.key === "Enter") sendMessage(); });
  whatsappButton.addEventListener("click", openWhatsApp);
  loadHotel();
})();