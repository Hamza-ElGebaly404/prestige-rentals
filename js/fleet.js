/* fleet.js - home, cars and yachts pages */

// JSON AJAX: loads cars or yachts from the server and shows them
function loadItems(type, maxPrice, boxId) {
  sendRequest("GET", "api/items.php?type=" + type + "&max=" + maxPrice, null, function (xhr) {
    if (xhr.status !== 200) {
      document.getElementById(boxId).innerHTML = "<p>Could not load the list. Please make sure the PHP server is running.</p>";
      return;
    }
    showCards(JSON.parse(xhr.responseText), boxId);
  });
}

// Reads the XML sent by the server and returns a normal list of objects
function parseXmlItems(xmlDoc) {
  var nodes = xmlDoc.getElementsByTagName("item");
  var items = [];
  for (var i = 0; i < nodes.length; i++) {
    items.push({
      id: nodes[i].getElementsByTagName("id")[0].textContent,
      type: nodes[i].getElementsByTagName("type")[0].textContent,
      name: nodes[i].getElementsByTagName("name")[0].textContent,
      price: nodes[i].getElementsByTagName("price")[0].textContent,
      info: nodes[i].getElementsByTagName("info")[0].textContent,
      image: nodes[i].getElementsByTagName("image")[0].textContent
    });
  }
  return items;
}

// XML AJAX: loads the featured items on the home page
function loadFeatured() {
  sendRequest("GET", "api/items_xml.php", null, function (xhr) {
    if (xhr.status !== 200 || xhr.responseXML === null) {
      document.getElementById("featured-cars").innerHTML = "<p>Could not load featured items.</p>";
      return;
    }
    var items = parseXmlItems(xhr.responseXML);
    var cars = [];
    var yachts = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type === "car") { cars.push(items[i]); } else { yachts.push(items[i]); }
    }
    showCards(cars, "featured-cars");
    showCards(yachts, "featured-yachts");
  });
}

// Loads the list and reloads it when the price filter changes
function setupList(type, boxId) {
  var filter = document.getElementById("price-filter");
  loadItems(type, filter.value, boxId);
  filter.addEventListener("change", function () {
    loadItems(type, filter.value, boxId);
  });
}

// Start the right code for the current page
if (document.getElementById("featured-cars")) { loadFeatured(); }
if (document.getElementById("cars-list")) { setupList("car", "cars-list"); }
if (document.getElementById("yachts-list")) { setupList("yacht", "yachts-list"); }
