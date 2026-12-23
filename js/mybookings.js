/* mybookings.js - shows the bookings of a customer (searched by email) */

// Builds an HTML table from the list of bookings
function buildTable(bookings) {
  if (bookings.length === 0) { return "<p>No bookings found for this email.</p>"; }
  var html = '<table><thead><tr><th>No.</th><th>Item</th><th>From</th><th>To</th><th>Driver</th><th>Total</th></tr></thead><tbody>';
  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    html += "<tr><td>" + b.id + "</td><td>" + escapeHtml(b.item) + "</td><td>" + b.start_date + "</td><td>" +
      b.end_date + "</td><td>" + (b.with_driver == 1 ? "Yes" : "No") + "</td><td>" + formatMoney(b.total) + "</td></tr>";
  }
  return html + "</tbody></table>";
}

function searchBookings(event) {
  event.preventDefault();
  var email = document.getElementById("s-email").value.trim();
  var result = document.getElementById("result");
  result.innerHTML = "";
  if (!isValidEmail(email)) {
    showErrors("search-error", ["Please enter a valid email, for example name@example.com."]);
    return;
  }
  showErrors("search-error", []);
  sendRequest("GET", "api/lookup.php?email=" + encodeURIComponent(email), null, function (xhr) {
    var answer = JSON.parse(xhr.responseText);
    if (answer.success) {
      result.innerHTML = '<div class="table-wrap">' + buildTable(answer.bookings) + "</div>";
    } else {
      showErrors("search-error", answer.errors);
    }
  });
}

document.getElementById("search-form").addEventListener("submit", searchBookings);
