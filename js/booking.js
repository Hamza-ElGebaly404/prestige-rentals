/* booking.js - booking page */

var itemsById = {};   // all items, so we can find the price by id

// Number of days between two dates (both days count). Returns 0 if the dates are wrong.
function calculateDays(start, end) {
  if (start === "" || end === "") { return 0; }
  var days = Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
  return days > 0 ? days : 0;
}

// Total price = days x (daily price + driver cost)
function calculateTotal(price, days, withDriver) {
  var daily = Number(price) + (withDriver ? 200 : 0);
  return days * daily;
}

// Today's date as YYYY-MM-DD in the user's own timezone (toISOString would give UTC)
function todayLocal() {
  var d = new Date();
  var m = String(d.getMonth() + 1);
  var day = String(d.getDate());
  if (m.length < 2) { m = "0" + m; }
  if (day.length < 2) { day = "0" + day; }
  return d.getFullYear() + "-" + m + "-" + day;
}

// Reads all form fields into one object
function getFormData() {
  return {
    item_id: document.getElementById("item").value,
    start_date: document.getElementById("start").value,
    end_date: document.getElementById("end").value,
    with_driver: document.getElementById("driver").checked,
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim()
  };
}

// Client-side validation: returns a list of error messages (empty list = valid)
function validateBooking(d) {
  var errors = [];
  var today = todayLocal();
  if (d.item_id === "") { errors.push("Please choose a car or yacht."); }
  if (d.start_date === "") { errors.push("Please choose a start date."); }
  if (d.end_date === "") { errors.push("Please choose an end date."); }
  if (d.start_date !== "" && d.start_date < today) { errors.push("The start date cannot be in the past."); }
  if (d.start_date !== "" && d.end_date !== "" && d.end_date < d.start_date) {
    errors.push("The end date must be after the start date.");
  }
  if (!isValidName(d.name)) { errors.push("Name must be 3 to 50 letters (no numbers)."); }
  if (!isValidEmail(d.email)) { errors.push("Please enter a valid email, for example name@example.com."); }
  if (!isValidPhone(d.phone)) { errors.push("Phone must be 8 to 15 digits, with an optional + at the start."); }
  return errors;
}

// Shows the live total price
function updateTotal() {
  var d = getFormData();
  var total = 0;
  if (itemsById[d.item_id]) {
    total = calculateTotal(itemsById[d.item_id].price, calculateDays(d.start_date, d.end_date), d.with_driver);
  }
  document.getElementById("total-box").textContent = "Total: " + formatMoney(total);
}

// Fills the dropdown with the items from the server (JSON AJAX)
function loadItemsIntoSelect() {
  sendRequest("GET", "api/items.php", null, function (xhr) {
    var select = document.getElementById("item");
    if (xhr.status !== 200) {
      select.innerHTML = '<option value="">Could not load items</option>';
      return;
    }
    var items = JSON.parse(xhr.responseText);
    var html = '<option value="">-- Choose --</option>';
    for (var i = 0; i < items.length; i++) {
      itemsById[items[i].id] = items[i];
      html += '<option value="' + items[i].id + '">' + escapeHtml(items[i].name) + " (" + formatMoney(items[i].price) + "/day)</option>";
    }
    select.innerHTML = html;
    // Select the item chosen on the cars or yachts page: booking.html?item=ID
    var wanted = new URLSearchParams(window.location.search).get("item");
    if (wanted !== null && itemsById[wanted]) { select.value = wanted; }
    updateTotal();
  });
}

// Sends the booking to the server (JSON AJAX)
function submitBooking(event) {
  event.preventDefault();
  var message = document.getElementById("booking-message");
  var data = getFormData();
  var errors = validateBooking(data);
  message.textContent = "";
  showErrors("booking-error", errors);
  if (errors.length > 0) { return; }

  sendRequest("POST", "api/booking.php", data, function (xhr) {
    var answer = JSON.parse(xhr.responseText);
    if (answer.success) {
      message.textContent = "Thank you " + data.name + "! Booking number " + answer.booking_id + " for " +
        answer.item + " (" + answer.days + " days). Total: " + formatMoney(answer.total);
      document.getElementById("booking-form").reset();
      updateTotal();
    } else {
      showErrors("booking-error", answer.errors);   // errors from the server-side validation
    }
  });
}

document.getElementById("start").min = todayLocal();
document.getElementById("booking-form").addEventListener("change", updateTotal);
document.getElementById("booking-form").addEventListener("submit", submitBooking);
loadItemsIntoSelect();
