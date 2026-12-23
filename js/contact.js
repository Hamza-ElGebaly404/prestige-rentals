/* contact.js - contact page */

// Client-side validation: returns a list of error messages
function validateContact(d) {
  var errors = [];
  if (!isValidName(d.name)) { errors.push("Name must be 3 to 50 letters (no numbers)."); }
  if (!isValidEmail(d.email)) { errors.push("Please enter a valid email, for example name@example.com."); }
  if (d.message.length < 10 || d.message.length > 500) { errors.push("Message must be between 10 and 500 characters."); }
  return errors;
}

function submitContact(event) {
  event.preventDefault();
  var message = document.getElementById("contact-message");
  var data = {
    name: document.getElementById("c-name").value.trim(),
    email: document.getElementById("c-email").value.trim(),
    message: document.getElementById("c-msg").value.trim()
  };
  var errors = validateContact(data);
  message.textContent = "";
  showErrors("contact-error", errors);
  if (errors.length > 0) { return; }

  sendRequest("POST", "api/contact.php", data, function (xhr) {
    var answer = JSON.parse(xhr.responseText);
    if (answer.success) {
      message.textContent = "Message sent. We will reply soon.";
      document.getElementById("contact-form").reset();
    } else {
      showErrors("contact-error", answer.errors);   // errors from the server
    }
  });
}

document.getElementById("contact-form").addEventListener("submit", submitContact);
