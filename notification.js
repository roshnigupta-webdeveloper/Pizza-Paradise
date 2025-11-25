// === GLOBAL POPUP SYSTEM FOR PIZZA PARADISE === 
// Works with NOTIFY_KEY = 'pp_global_notification' 
// Shows popup instantly & repeats every 3 mins for 1 hour 

(function(){ 

  const NOTIFY_KEY = 'pp_global_notification'; 
  const DISMISSED_KEY = 'pp_dismissed_notifications'; 

  // Create popup DOM 
  function createPopup(){ 
    const popup = document.createElement("div"); 
    popup.id = "pp_global_popup"; 
    popup.style = ` 
      position: fixed; 
      bottom: 20px; 
      right: 20px; 
      background: white; 
      border-left: 6px solid #ff6b00; 
      padding: 16px 18px; 
      border-radius: 12px; 
      box-shadow: 0 8px 28px rgba(0,0,0,0.15); 
      max-width: 300px; 
      z-index: 999999; 
      display: none; 
      font-family: Inter, sans-serif; 
    `; 
    popup.innerHTML = ` 
      <div id="pp_popup_msg" style="font-size: 1rem; font-weight: 700; margin-bottom: 8px;"></div> 
      <button id="pp_popup_ok" style=" 
        background:#ff6b00; 
        border:none; 
        color:white; 
        padding:6px 12px; 
        border-radius:6px; 
        font-size:.9rem; 
        font-weight:700; 
      ">Got it</button> 
    `; 
    document.body.appendChild(popup); 
    return popup; 
  } 

  function showPopup(message, type){ 
    const popup = document.getElementById("pp_global_popup") || createPopup(); 
    const msg = document.getElementById("pp_popup_msg"); 

    // type = success | error 
    if(type === "error"){ 
      popup.style.borderLeft = "6px solid #d9534f"; 
    } else { 
      popup.style.borderLeft = "6px solid #28a745"; 
    } 

    msg.textContent = message; 
    popup.style.display = "block"; 

    // --- ADD NOTIFICATION TO LIST & UPDATE BADGE ---
    addNotification(message, type);
  } 

  function hidePopup(){ 
    const popup = document.getElementById("pp_global_popup"); 
    if(popup) popup.style.display = "none"; 
  } 

  // Mark popup as dismissed 
  function dismissPopup(){ 
    let dismissed = JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]'); 
    dismissed.push(Date.now()); 
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissed)); 

    localStorage.removeItem(NOTIFY_KEY); 
    hidePopup(); 
  } 

  // Attach click event to OK button 
  document.addEventListener("click", function(e){ 
    if(e.target && e.target.id === "pp_popup_ok"){ 
      dismissPopup(); 
    } 
  }); 

  // --- NEW FUNCTION: Add to notifications list & update badge ---
  function addNotification(message, type="success"){
    const notifList = JSON.parse(localStorage.getItem("pp_all_notifications") || "[]");

    const newNotif = {
        id: "n" + Date.now(),
        message: message,
        type: type,
        timestamp: new Date().toLocaleString()
    };

    notifList.push(newNotif);
    localStorage.setItem("pp_all_notifications", JSON.stringify(notifList));

    // Update badge on notifications.html
    const badgeNotif = document.getElementById("notifBadge");
    if(badgeNotif) badgeNotif.textContent = notifList.length;

    // Update badge on pizza.html navbar
    const badgeNav = document.getElementById("notifBadgeNav");
    if(badgeNav) badgeNav.textContent = notifList.length;
  }

  // MAIN LOOP — check every second for instant popup 
  setInterval(() => { 
    const notif = JSON.parse(localStorage.getItem(NOTIFY_KEY) || 'null'); 
    if(!notif) return; 

    const now = Date.now(); 

    // Expired → remove 
    if(notif.expiresAt < now){ 
      localStorage.removeItem(NOTIFY_KEY); 
      return; 
    } 

    // Show instantly if not shown 
    if(now - notif.lastShown > 2000){  
      showPopup(notif.message, notif.type); 
      notif.lastShown = now; 
      localStorage.setItem(NOTIFY_KEY, JSON.stringify(notif)); 
      return; 
    } 

    // Repeat every 3 minutes 
    if(now - notif.lastShown >= 180000){ 
      showPopup(notif.message, notif.type); 
      notif.lastShown = now; 
      localStorage.setItem(NOTIFY_KEY, JSON.stringify(notif)); 
    } 

  }, 1000); 

})();


// updated
// ============================
// CORRECT NOTIFICATION SYSTEM
// ============================

// Correct storage key used in adminquery.html
const NOTIF_LIST_KEY = "pp_all_notifications";

// Load and update notification badge
function updateNotificationBadge() {
    const list = JSON.parse(localStorage.getItem(NOTIF_LIST_KEY) || "[]");

    const count = list.length;

    // Update badge in pizza.html navbar
    const badge = document.getElementById("notifBadgeNav");
    if (badge) {
        badge.textContent = count;
    }
}

// Run after page load
document.addEventListener("DOMContentLoaded", () => {
    updateNotificationBadge();
});
