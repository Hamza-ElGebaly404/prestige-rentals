/* common.js - helper functions used by every page */

// Sends an AJAX request. data (optional) is sent as JSON. callback receives the request object.
function sendRequest(method, url, data, callback) {
  var xhr = new XMLHttpRequest();
  xhr.open(method, url, true);
  if (data !== null) {
    xhr.setRequestHeader("Content-Type", "application/json");
  }
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      callback(xhr);
    }
  };
  xhr.send(data !== null ? JSON.stringify(data) : null);
}

// Turns special characters into safe text (protects the page from bad input)
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ----- Validation with regular expressions (returns true or false) -----
function isValidName(name) {
  return /^[A-Za-z\u0600-\u06FF ]{3,50}$/.test(name);
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
}
function isValidPhone(phone) {
  return /^\+?[0-9]{8,15}$/.test(phone);
}

// Shows a list of error messages inside an element
function showErrors(elementId, errors) {
  document.getElementById(elementId).textContent = errors.join("\n");
}

// Formats a number as money, example: 1400 -> $1,400
function formatMoney(amount) {
  return "$" + Number(amount).toLocaleString("en-US");
}

// ----- Cards for cars and yachts -----
// Returns the HTML text of one card
function buildCard(item) {
  return '<div class="card">' +
    '<div class="photo"><img src="' + escapeHtml(item.image) + '.jpg" alt="' + escapeHtml(item.name) + '" /></div>' +
    '<div class="info"><h3>' + escapeHtml(item.name) + '</h3>' +
    '<p>' + escapeHtml(item.info) + '</p>' +
    '<p class="price">' + formatMoney(item.price) + ' / day</p>' +
    '<a class="btn" href="booking.html?item=' + encodeURIComponent(item.id) + '">Book</a></div>' +
    '</div>';
}

// Shows a list of items as cards inside the element with the given id
function showCards(items, boxId) {
  var box = document.getElementById(boxId);
  var html = "";
  for (var i = 0; i < items.length; i++) {
    html += buildCard(items[i]);
  }
  box.innerHTML = html === "" ? "<p>No items found for this price.</p>" : html;
}

// ----- Mobile menu -----
function setupMenu() {
  var button = document.getElementById("menu-btn");
  button.addEventListener("click", function () {
    document.getElementById("nav-links").classList.toggle("open");
  });
}

setupMenu();
