# Prestige Rentals: project documentation

Complete technical documentation of the Prestige Rentals car and yacht rental website: features, file map,
database schema, full API reference, request flows, security measures, limitations and a testing checklist.
Everything below was read from the source in `prestige-rentals-fixed.zip` (23 files) and matches it exactly.

| | |
|---|---|
| **Author** | Hamza Elgebaly |
| **Version** | 1.0, 24 December 2026 |
| **Project** | Prestige Rentals, car and yacht rental website |
| **Stack** | XHTML 1.0 Strict, CSS3, JavaScript (XMLHttpRequest), PHP 7.4+, SQLite 3 via PDO |
| **Source** | `prestige-rentals-fixed.zip` and https://github.com/Hamza-ElGebaly404/prestige-rentals |
| **Companion PDF** | `prestige-rentals-documentation.pdf`, the same content typeset with a cover, contents and the seven diagrams |

## Contents

- [1. Project overview](#1-project-overview)
  - [1.1 What the site does](#11-what-the-site-does)
  - [1.2 Purpose](#12-purpose)
  - [1.3 Design decisions](#13-design-decisions)
  - [1.4 How the parts fit together](#14-how-the-parts-fit-together)
- [2. Requirements coverage](#2-requirements-coverage)
- [3. Feature list](#3-feature-list)
  - [3.1 Features by page](#31-features-by-page)
  - [3.2 What the site deliberately does not do](#32-what-the-site-deliberately-does-not-do)
- [4. Technology stack](#4-technology-stack)
- [5. File and folder structure](#5-file-and-folder-structure)
  - [5.1 Tree](#51-tree)
  - [5.2 Every file and what it does](#52-every-file-and-what-it-does)
  - [5.3 Which page loads which script](#53-which-page-loads-which-script)
- [6. Setup and running from zero](#6-setup-and-running-from-zero)
  - [6.1 What you need](#61-what-you-need)
  - [6.2 Option A: the PHP built-in server](#62-option-a-the-php-built-in-server)
  - [6.3 Option B: XAMPP and Apache](#63-option-b-xampp-and-apache)
  - [6.4 What happens on the first request](#64-what-happens-on-the-first-request)
  - [6.5 Adding the photographs](#65-adding-the-photographs)
  - [6.6 Resetting, backing up and moving the database](#66-resetting-backing-up-and-moving-the-database)
  - [6.7 Verifying an installation](#67-verifying-an-installation)
  - [6.8 Troubleshooting](#68-troubleshooting)
- [7. Database design](#7-database-design)
  - [7.1 Storage and conventions](#71-storage-and-conventions)
  - [7.2 Entity relationships](#72-entity-relationships)
  - [7.3 Table items](#73-table-items)
  - [7.4 Table customers](#74-table-customers)
  - [7.5 Table bookings](#75-table-bookings)
  - [7.6 Table messages](#76-table-messages)
  - [7.7 Keys, constraints and indexes](#77-keys-constraints-and-indexes)
  - [7.8 Where the schema is defined](#78-where-the-schema-is-defined)
- [8. API reference](#8-api-reference)
  - [8.1 Conventions](#81-conventions)
  - [8.2 Shared helpers in api/validate.php](#82-shared-helpers-in-apivalidatephp)
  - [8.3 GET api/items.php](#83-get-apiitemsphp)
  - [8.4 GET api/items_xml.php](#84-get-apiitems_xmlphp)
  - [8.5 POST api/booking.php](#85-post-apibookingphp)
  - [8.6 GET api/lookup.php](#86-get-apilookupphp)
  - [8.7 POST api/contact.php](#87-post-apicontactphp)
  - [8.8 Status codes at a glance](#88-status-codes-at-a-glance)
- [9. End-to-end flows](#9-end-to-end-flows)
  - [9.1 Home page: featured items over XML](#91-home-page-featured-items-over-xml)
  - [9.2 Cars and yachts: JSON with a price filter](#92-cars-and-yachts-json-with-a-price-filter)
  - [9.3 Booking](#93-booking)
  - [9.4 My bookings](#94-my-bookings)
  - [9.5 Contact](#95-contact)
- [10. Security measures actually implemented](#10-security-measures-actually-implemented)
  - [10.1 What is there](#101-what-is-there)
  - [10.2 What is not there, and why it matters](#102-what-is-not-there-and-why-it-matters)
- [11. Known limitations and future work](#11-known-limitations-and-future-work)
- [12. Testing checklist](#12-testing-checklist)
- [Appendix A. Complete database/schema.sql](#appendix-a-complete-databaseschemasql)
- [Appendix B. Complete api/validate.php](#appendix-b-complete-apivalidatephp)
- [Appendix C. Endpoint card](#appendix-c-endpoint-card)
- [Appendix D. Glossary](#appendix-d-glossary)

---

# 1. Project overview

## 1.1 What the site does

Prestige Rentals is a small car and yacht rental website built with XHTML, CSS, JavaScript and PHP, storing its data in a SQLite database. A visitor can look at the fleet, filter it by price, book a vehicle for a range of dates, find their own bookings again by entering their email address, and send the company a message. There is no login: the site is a public catalogue with a booking form on top of it.

The site has six pages, all reachable from the navigation bar and each backed by one or more PHP endpoints:

| Page | File | What the visitor does there |
|---|---|---|
| Home | `index.html` | Sees a hero banner, four selling points, and five featured vehicles (three cars, two yachts) loaded from the server as XML |
| Cars | `cars.html` | Sees the four cars, filtered by a maximum price per day, loaded as JSON |
| Yachts | `yachts.html` | Sees the three yachts, filtered by a maximum price per day, loaded as JSON |
| Book Now | `booking.html` | Picks a vehicle, dates and optional driver, sees a live total, and submits the booking |
| My Bookings | `mybookings.html` | Enters the email used for a booking and sees a table of that customer's bookings |
| Contact | `contact.html` | Sends a name, an email and a message to the company |

There are six HTML files and no other pages: every navigation link points at one of them, and the booking form stays on `booking.html` after it is submitted, showing its result in a paragraph below the button rather than moving to a new page.

## 1.2 Purpose

The project exists to show, in one working application, the techniques covered by the course: hand-written XHTML that validates against a document type definition, an external CSS file using element, class, id and descendant selectors plus a media query, JavaScript with regular-expression validation and DOM manipulation, AJAX calls that consume both XML and JSON, a PHP back end, a relational database accessed through prepared statements, and server-side validation that repeats the client-side rules.

Every one of those points is implemented somewhere in the code and can be pointed at during the discussion. Section 2 maps each one to the exact file and function.

## 1.3 Design decisions

Five decisions shape the rest of the code, and each is visible in the source:

1. **Two response formats, deliberately.** The home page uses XML (`api/items_xml.php`, read through `XMLHttpRequest.responseXML`), while the fleet pages and the booking form use JSON (`api/items.php`). Both formats are therefore exercised on real pages, not in a demonstration file.
2. **The browser never calculates the price that is stored.** The page shows a live total for the visitor's benefit, but `api/booking.php` recomputes days, daily rate and total from the price in the database. Whatever the browser sends, the saved total comes from the server.
3. **Validation runs twice.** `js/common.js` and the page scripts validate before sending, and `api/validate.php` validates again on the server with the same regular expressions. The client rules are a convenience; the server rules are the ones that decide.
4. **One database file, created on demand.** There is no installation script and no migration step. The first request that touches `api/db.php` creates `data/rental.db`, creates the four tables if they do not exist, and inserts the seven vehicles if the `items` table is empty.
5. **No frameworks and no dependencies.** No jQuery, no Bootstrap, no Composer, no build step. Every file in the project is hand-written and can be read end to end.

## 1.4 How the parts fit together

The browser loads a static XHTML page and its CSS. JavaScript on that page makes an AJAX request to one of the five PHP endpoints. Each endpoint includes `api/db.php`, which opens the SQLite file through PDO and makes sure the schema exists, and most of them also include `api/validate.php` for the validation helpers. The endpoint writes a JSON or XML answer and the page script turns it into HTML.

Section 7 covers the database, Section 8 the endpoints, and Section 9 traces each of the five user journeys through this chain step by step. The figure below is the whole system on one page.

*Figure 1. System architecture: pages, scripts, PHP endpoints, shared includes and the SQLite file. (diagram in the PDF version).*

# 2. Requirements coverage

The table below maps each technique the project was meant to demonstrate to the place where it is implemented. The middle column is the file and function, so any row can be checked directly against the source.

| Technique | Where it is implemented | How |
|---|---|---|
| XHTML document structure | All six `.html` files | XHTML 1.0 Strict doctype, `xmlns`, `lang`/`xml:lang`, self-closed `meta` and `img` tags, entity references such as `&#9776;` and `&#169;` |
| External CSS | `css/style.css` (75 lines) | One external stylesheet linked from every page, no inline styles anywhere |
| CSS selectors | `css/style.css` | Element selectors (`body`, `h1`), class selectors (`.card`, `.btn`), id selectors (`#menu-btn`, `#total-box`), descendant (`.card .photo img`), child (`.card > .info > p`), attribute (`input[type="checkbox"]`), pseudo-class (`:hover`, `:focus`, `:nth-child`) and pseudo-element (`::after`) |
| CSS layout and variables | `css/style.css` | CSS custom properties in `:root`, flexbox for the header and navigation, CSS grid for the card lists, a media query at 700px for the mobile menu |
| JavaScript and the DOM | `js/common.js`, `js/fleet.js`, `js/booking.js`, `js/mybookings.js`, `js/contact.js` | Builds cards and tables as HTML strings, writes them with `innerHTML`, reads form values, attaches `change` and `submit` listeners, toggles a class for the mobile menu |
| Regular expressions (client) | `js/common.js` `isValidName`, `isValidEmail`, `isValidPhone` | Three patterns shared by every page script |
| Regular expressions (server) | `api/validate.php` `validName`, `validEmail`, `validPhone`, `validDate` | The same rules again in PHP, plus `checkdate` for real calendar dates |
| AJAX with JSON | `api/items.php`, `api/booking.php`, `api/lookup.php`, `api/contact.php` | `XMLHttpRequest`, `JSON.stringify` on the way out, `JSON.parse` on the way back |
| AJAX with XML | `api/items_xml.php` and `js/fleet.js` `parseXmlItems` | The endpoint echoes XML, the page reads `xhr.responseXML` and walks the nodes with `getElementsByTagName` |
| PHP | `api/*.php` (7 files) | Functions, arrays, `foreach`, superglobals (`$_GET`, `$_SERVER`), `header()`, `http_response_code()`, `json_encode`, `json_decode`, `htmlspecialchars` |
| Database | `database/schema.sql`, `api/db.php` | SQLite file, four tables, primary keys, a unique key, two foreign keys, `CREATE TABLE IF NOT EXISTS` |
| Prepared statements | `api/items.php`, `api/booking.php`, `api/lookup.php`, `api/contact.php` | Every statement that carries user input is prepared and executed with bound parameters |
| Server-side validation | `api/validate.php` `bookingErrors`, `api/contact.php` | Field-by-field checks returning a list of messages, sent back with HTTP 400 |
| HTTP status codes | `api/booking.php`, `api/contact.php`, `api/lookup.php` | 200 on success, 400 on validation failure, 405 on the wrong method |
| Responsive design | `css/style.css` media query, `js/common.js` `setupMenu` | Hamburger button below 700px, single-column grid, smaller hero text |

# 3. Feature list

## 3.1 Features by page

| Feature | Page | Behaviour |
|---|---|---|
| Featured cars and yachts | Home | Loads three cars and two yachts as XML and renders them as cards, cars in one grid and yachts in another |
| Selling points | Home | Four static cards: insured fleet, delivery, clear prices, 24/7 support |
| Price filter | Cars, Yachts | A drop-down sends a new AJAX request on every change; the page is not reloaded |
| Car filter thresholds | Cars | Any price (1000000), up to $1,000, up to $1,500 |
| Yacht filter thresholds | Yachts | Any price (1000000), up to $3,000, up to $5,000 |
| Fleet cards | Home, Cars, Yachts | Photo, name, short specification, price per day, and a Book button that carries the vehicle id in the URL |
| Vehicle picker | Book Now | Drop-down filled from the API, showing name and daily price; preselects the vehicle passed in `?item=` |
| Live total | Book Now | Recalculates on every change: days times (daily price plus $200 if a driver is chosen) |
| Minimum start date | Book Now | Sets the date input's `min` attribute to today so the browser refuses past dates |
| Booking validation | Book Now | Eight client-side checks, then the server repeats them |
| Booking confirmation | Book Now | Green message with the booking number, vehicle, number of days and total; the form resets |
| Booking search | My Bookings | Email lookup, results in a table, newest booking first |
| Contact form | Contact | Name, email and message saved to the database, with a confirmation message |
| Empty states | Cars, Yachts, Home, My Bookings | "No items found for this price." and "No bookings found for this email." |
| Error states | All pages with AJAX | Plain-language message when the server is unreachable, for example "Could not load the list. Please make sure the PHP server is running." |
| Mobile navigation | All pages | Menu button below 700px toggles the `.open` class on the navigation |

## 3.2 What the site deliberately does not do

There is no login, no administration screen, no payment step, no email notification and no cancellation. Section 11 lists these and the rest of the gaps with their consequences, so that the boundary of the project is explicit rather than implied.

# 4. Technology stack

| Layer | Technology | Version used | Role in this project |
|---|---|---|---|
| Markup | XHTML 1.0 Strict | Doctype declared in every page | Page structure, served as `text/html` |
| Styling | CSS3 | No build step | Colours, typography, flexbox header, grid cards, responsive menu |
| Behaviour | JavaScript (ES5 syntax plus `URLSearchParams`) | Any modern browser | Validation, AJAX, DOM rendering |
| Transport | `XMLHttpRequest` | Built into the browser | GET and POST calls to the PHP endpoints |
| Server language | PHP | 7.4 or newer (README requirement) | Routing by file, validation, price calculation, JSON and XML output |
| Database access | PDO with the `pdo_sqlite` driver | Bundled with PHP | Prepared statements, exceptions on error, foreign keys on |
| Database | SQLite 3 | File at `data/rental.db` | Storage for items, customers, bookings and messages |
| Encoding | UTF-8 | Declared in the `meta` tag and in the PHP headers | Correct display of Arabic names and of the currency symbol |
| Hosting | PHP built-in server or Apache (XAMPP) | `php -S localhost:8000` | Static files and PHP in the same folder |

There are no third-party libraries. `css/style.css`, the five JavaScript files and the seven PHP files are the whole application; the only external resources are the seven photographs, which the owner supplies.

The PHP extensions the code actually needs are `pdo_sqlite` (database) and `mbstring` (`mb_strlen` in `api/contact.php`). Both are enabled by default in XAMPP and in the usual Linux packages.

# 5. File and folder structure

## 5.1 Tree

```
prestige-rentals/
├── index.html                 home page
├── cars.html                  car list with price filter
├── yachts.html                yacht list with price filter
├── booking.html               booking form
├── mybookings.html            booking lookup by email
├── contact.html               contact form
├── README.txt                 short how-to-run note
├── css/
│   └── style.css              the only stylesheet
├── js/
│   ├── common.js              AJAX helper, validation, card builder, mobile menu
│   ├── fleet.js               home, cars and yachts pages
│   ├── booking.js             booking page
│   ├── mybookings.js          my bookings page
│   └── contact.js             contact page
├── api/
│   ├── db.php                 database connection and first-run setup
│   ├── validate.php           validation helpers, JSON helpers
│   ├── items.php              JSON list of cars and yachts
│   ├── items_xml.php          XML list of featured items
│   ├── booking.php            create a booking
│   ├── lookup.php             bookings of one customer
│   └── contact.php            store a contact message
├── database/
│   └── schema.sql             the four tables, for reference
├── data/
│   └── readme.txt             placeholder; rental.db is created here
└── images/
    └── put-photos-here.txt    names of the seven photographs
```

Twenty-three files. `data/rental.db` is not part of the archive: it appears the first time the site runs.

## 5.2 Every file and what it does

| File | Lines | Bytes | Responsibility |
|---|---:|---:|---|
| `index.html` | 60 | 2285 | Home page: header, hero, four selling points, two grids filled by JavaScript |
| `cars.html` | 45 | 1646 | Car page: header, price filter with three options, empty grid with id `cars-list` |
| `yachts.html` | 45 | 1652 | Yacht page: same structure, grid id `yachts-list`, thresholds 3000 and 5000 |
| `booking.html` | 64 | 2314 | Booking form: vehicle select, two date inputs, name, email, phone, driver checkbox, error paragraph, total box, submit button, success paragraph |
| `mybookings.html` | 45 | 1669 | Lookup form with one email field and a `div` with id `result` |
| `contact.html` | 52 | 1844 | Contact form: name, email, message textarea, error and success paragraphs |
| `README.txt` | 7 | 425 | Three-step run instruction and the photo list |
| `css/style.css` | 75 | 4131 | Every style in the site, organised in ten numbered sections |
| `js/common.js` | 79 | 2545 | `sendRequest`, `escapeHtml`, `isValidName`, `isValidEmail`, `isValidPhone`, `showErrors`, `formatMoney`, `buildCard`, `showCards`, `setupMenu`; runs `setupMenu()` on load |
| `js/fleet.js` | 61 | 2360 | `loadItems` (JSON), `parseXmlItems` (XML), `loadFeatured`, `setupList`; picks the right one by looking for the page's container id |
| `js/booking.js` | 116 | 4729 | `calculateDays`, `calculateTotal`, `todayLocal`, `getFormData`, `validateBooking`, `updateTotal`, `loadItemsIntoSelect`, `submitBooking`; wires the form on load |
| `js/mybookings.js` | 35 | 1517 | `buildTable`, `searchBookings`; wires the search form |
| `js/contact.js` | 36 | 1387 | `validateContact`, `submitContact`; wires the contact form |
| `api/db.php` | 51 | 2473 | `getDB()` (folder, PDO, pragmas) and `createTables()` (four tables plus the seven seed rows) |
| `api/validate.php` | 43 | 2103 | `validName`, `validEmail`, `validPhone`, `validDate`, `clean`, `readJsonBody`, `sendJson`, `bookingErrors` |
| `api/items.php` | 18 | 645 | JSON list, optional `type` and `max` filters |
| `api/items_xml.php` | 18 | 752 | XML list of three cars and two yachts |
| `api/booking.php` | 67 | 2913 | Method check, validation, availability check, price calculation, customer upsert, booking insert |
| `api/lookup.php` | 18 | 797 | Bookings of one customer, joined with the item name |
| `api/contact.php` | 27 | 1157 | Method check, validation, message insert |
| `database/schema.sql` | 33 | 1030 | The four `CREATE TABLE` statements with comments, for reading or for creating the file by hand |
| `data/readme.txt` | 1 | 68 | Says that `rental.db` is created here automatically |
| `images/put-photos-here.txt` | 1 | 124 | Lists the seven expected file names |

## 5.3 Which page loads which script

| Page | Scripts, in order | What runs on load |
|---|---|---|
| `index.html` | `common.js`, `fleet.js` | `setupMenu()`, then `loadFeatured()` because `#featured-cars` exists |
| `cars.html` | `common.js`, `fleet.js` | `setupMenu()`, then `setupList("car","cars-list")` because `#cars-list` exists |
| `yachts.html` | `common.js`, `fleet.js` | `setupMenu()`, then `setupList("yacht","yachts-list")` |
| `booking.html` | `common.js`, `booking.js` | Sets the minimum date, attaches the listeners, calls `loadItemsIntoSelect()` |
| `mybookings.html` | `common.js`, `mybookings.js` | Attaches the submit listener |
| `contact.html` | `common.js`, `contact.js` | Attaches the submit listener |

`fleet.js` is shared by three pages and decides what to do by testing for the container ids, which is why one file serves the home page and both fleet pages without a page-specific script tag.


# 6. Setup and running from zero

## 6.1 What you need

| Requirement | Why | How to check |
|---|---|---|
| PHP 7.4 or newer | Runs the API | `php -v` |
| `pdo_sqlite` extension | Opens `data/rental.db` | `php -m` lists `pdo_sqlite` |
| `mbstring` extension | `mb_strlen` in `api/contact.php` counts the message length | `php -m` lists `mbstring` |
| A browser | The front end uses `XMLHttpRequest` and `URLSearchParams` | Any current Chrome, Firefox, Edge or Safari |
| The seven photographs (optional at first) | The cards point at `images/<name>.jpg` | See 6.5 |

Nothing else is needed: no Composer, no Node, no database server. SQLite is a file, and PHP ships with the driver.

## 6.2 Option A: the PHP built-in server

This is the quickest route and the one `README.txt` describes.

1. Unzip the project so that the folder `prestige-rentals` contains `index.html` and `api` side by side.
2. Open a terminal in that folder and start the server.
3. Open `http://localhost:8000/index.html` in the browser.

The two commands are:

```bash
cd prestige-rentals
php -S localhost:8000
```

The built-in server serves both the static files and the PHP scripts from that folder, so `api/items.php` is reachable at `http://localhost:8000/api/items.php`. Leave the terminal open; closing it stops the site.

## 6.3 Option B: XAMPP and Apache

1. Install XAMPP and start Apache from the control panel.
2. Copy the whole `prestige-rentals` folder into `xampp/htdocs`.
3. Open `http://localhost/prestige-rentals/index.html`.

On Windows the `data` folder must be writable by Apache, which it normally is inside `htdocs`. On Linux, give the web server user ownership of `data` (see 6.8).

## 6.4 What happens on the first request

There is no installation step. The first request that reaches `api/db.php` runs `getDB()`, which does the following in order:

1. Builds the path `../data` relative to `api/db.php` and creates the folder with `mkdir($folder, 0777, true)` if it is missing.
2. Opens the file `data/rental.db` with PDO. SQLite creates the file if it does not exist.
3. Sets `PDO::ATTR_ERRMODE` to `PDO::ERRMODE_EXCEPTION`, so any SQL error stops the request instead of failing silently.
4. Executes `PRAGMA foreign_keys = ON`, which turns on the enforcement of the two foreign keys in `bookings` for this connection.
5. Calls `createTables()`, which runs four `CREATE TABLE IF NOT EXISTS` statements and then checks `SELECT COUNT(*) FROM items`.
6. If `items` is empty, inserts the seven vehicles with one prepared statement executed seven times.

Because of step 6, the fleet is seeded exactly once. Deleting a vehicle row later does not bring it back on the next request, and adding an eighth vehicle by hand is not undone. If every row is deleted, the next request seeds the seven again, because the count returns to zero.

Any page that loads data triggers this: the home page, the cars page, the yachts page and the booking page all call an endpoint that includes `api/db.php`. Visiting `http://localhost:8000/api/items.php` directly does the same and prints the JSON.

The seven seeded rows, exactly as they appear in `api/db.php`:

| id | type | name | price | info | image |
|---:|---|---|---:|---|---|
| 1 | car | Lamborghini Huracan | 1400 | 640 hp, 2 seats | images/lamborghini |
| 2 | car | Ferrari 488 | 1500 | 670 hp, 2 seats | images/ferrari |
| 3 | car | Porsche 911 Turbo | 900 | 580 hp, 4 seats | images/porsche |
| 4 | car | Rolls-Royce Ghost | 1800 | 563 hp, 5 seats | images/rolls-royce |
| 5 | yacht | Azimut 55 | 2500 | 55 ft, 12 guests | images/azimut |
| 6 | yacht | Sunseeker 74 | 4500 | 74 ft, 14 guests | images/sunseeker |
| 7 | yacht | Princess 85 | 6000 | 85 ft, 18 guests | images/princess |

## 6.5 Adding the photographs

The `image` column stores a path without a file extension, and `js/common.js` appends `.jpg` when it builds a card. Seven files are therefore needed in `images/`:

```
lamborghini.jpg   ferrari.jpg   porsche.jpg   rolls-royce.jpg
azimut.jpg        sunseeker.jpg princess.jpg
```

Until they are added, the cards render with their captions and prices but the images are broken, and `.card .photo` shows its teal background behind the alt text. Nothing else on the site depends on the photos, so the whole application can be tested without them.

## 6.6 Resetting, backing up and moving the database

| Task | How |
|---|---|
| Reset everything | Stop the server, delete `data/rental.db`, start the server and load any page. The file is recreated and reseeded, and all bookings and messages are gone |
| Back up | Copy `data/rental.db` while the server is stopped, or use `sqlite3 data/rental.db ".backup copy.db"` |
| Inspect the data | `sqlite3 data/rental.db` and then `.tables`, or `SELECT * FROM bookings;` |
| Create the tables by hand | `sqlite3 data/rental.db < database/schema.sql`. This creates empty tables; the seed data still comes from `api/db.php` on the next request, because the `items` table is empty |
| Move to another machine | Copy the folder including `data/rental.db` if the existing bookings matter, or without it for a clean start |

## 6.7 Verifying an installation

Run these checks in order. Each one exercises a different layer, so a failure points at a specific part of the stack.

| Step | Open or do this | Expected result |
|---:|---|---|
| 1 | `http://localhost:8000/api/items.php` | A JSON array of seven objects, each with `id`, `type`, `name`, `price`, `info`, `image` |
| 2 | `http://localhost:8000/api/items.php?type=yacht&max=3000` | A JSON array with one object, Azimut 55 |
| 3 | `http://localhost:8000/api/items_xml.php` | XML in the browser, five `item` elements |
| 4 | `http://localhost:8000/index.html` | Hero, four selling points, three car cards and two yacht cards |
| 5 | `cars.html`, choose "Up to $1,000" | One card, Porsche 911 Turbo |
| 6 | `yachts.html`, choose "Up to $5,000" | Two cards, Azimut 55 and Sunseeker 74 |
| 7 | `booking.html`, book item 1 from 28 to 30 December 2026 with no driver | Total shows $4,200; after submitting, a green message with a booking number |
| 8 | `mybookings.html` with the same email | One row in the table with the same total |
| 9 | `contact.html`, send a 20-character message | "Message sent. We will reply soon." |
| 10 | `sqlite3 data/rental.db "SELECT COUNT(*) FROM bookings;"` | 1 |

## 6.8 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| "Could not load the list. Please make sure the PHP server is running." | The page was opened as a file (`file://`) or the server is not running | Serve the folder over HTTP, as in 6.2 or 6.3 |
| The page loads but the grids stay empty and the console shows a 404 | The folder served by the server is one level above `prestige-rentals`, so `api/items.php` does not resolve | Serve from inside `prestige-rentals`, or adjust the URL |
| `could not find driver` | `pdo_sqlite` is not enabled | Enable it in `php.ini`, restart the server |
| `unable to open database file` | The `data` folder is not writable by the PHP user | `chmod 777 data` on Linux, or give ownership to `www-data` |
| `Call to undefined function mb_strlen()` | `mbstring` is not enabled | Enable it in `php.ini`; only `api/contact.php` needs it |
| `PHP Warning: mkdir(): Permission denied` | Same as the database error: the parent folder is read-only | Fix permissions on the project folder |
| Port 8000 already in use | Another server is running | `php -S localhost:8080` and open port 8080 |
| Cards show alt text instead of photos | The seven `.jpg` files are missing | See 6.5 |
| A page script stops with `JSON.parse` error | PHP printed a warning or fatal error before the JSON, usually a database or `mbstring` problem | Read the terminal where the server runs; the real message is there |
| Booking says the item is already booked on free dates | The availability check compares dates inclusively, so a rental ending on the 30th blocks one starting on the 30th | Choose a start date after the previous rental ends (Section 11) |

# 7. Database design

## 7.1 Storage and conventions

The database is a single SQLite file, `data/rental.db`, created by `api/db.php`. It has four tables and no views, triggers or stored procedures.

| Convention | Choice in this project | Consequence |
|---|---|---|
| Identifier type | `INTEGER PRIMARY KEY AUTOINCREMENT` | SQLite assigns the row id; ids are never reused, even after a delete |
| Dates | `TEXT` in `YYYY-MM-DD` | String comparison gives chronological order, so `BETWEEN`, `<` and `>` work directly on the column |
| Timestamps | `TEXT` in `YYYY-MM-DD HH:MM:SS`, from PHP `date()` | Server local time, no timezone stored |
| Money | `INTEGER`, whole US dollars | No cents, no floating point rounding problems |
| Booleans | `INTEGER` 0 or 1 | `with_driver` |
| Text | `TEXT` with `NOT NULL` on every column | No optional fields in this schema |
| Referential integrity | `REFERENCES` plus `PRAGMA foreign_keys = ON` | Deleting a customer or an item that has bookings is refused by SQLite |
| Encoding | SQLite stores UTF-8 | Arabic names saved through the form come back intact |

## 7.2 Entity relationships

*Figure 2. Entity relationship diagram of the four tables. (diagram in the PDF version).*

`bookings` is the only table with foreign keys. It points at `customers` and at `items`, which is what lets `api/lookup.php` join all three and show the vehicle name next to each booking. `messages` is independent: a contact message is not tied to a customer account, and the same person may write without ever booking.

## 7.3 Table `items`

The fleet. Seven rows at first run, four cars and three yachts.

| Column | Type | Constraints | Meaning |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Vehicle id, used in `booking.html?item=` and in `bookings.item_id` |
| `type` | TEXT | NOT NULL | `'car'` or `'yacht'`. The only two values the code writes, and the only two it filters on |
| `name` | TEXT | NOT NULL | Display name, for example `Lamborghini Huracan` |
| `price` | INTEGER | NOT NULL | Price per day in whole dollars, before the optional driver fee |
| `info` | TEXT | NOT NULL | One short specification line, for example `640 hp, 2 seats` |
| `image` | TEXT | NOT NULL | Path without extension, for example `images/lamborghini`; the page adds `.jpg` |

There is no `available` flag and no quantity column: availability is worked out from the bookings themselves.

## 7.4 Table `customers`

One row per distinct email address. The table exists so that a booking does not repeat the customer's name and phone, and so that "My Bookings" can find a person by email.

| Column | Type | Constraints | Meaning |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Customer id, referenced by `bookings.customer_id` |
| `name` | TEXT | NOT NULL | Full name as typed in the last booking |
| `email` | TEXT | NOT NULL, UNIQUE | Identity of the customer; the unique index is what makes the lookup in `api/booking.php` unambiguous |
| `phone` | TEXT | NOT NULL | Phone as typed, with an optional leading `+` |

There is no password column, which is the reason the site has no login.

## 7.5 Table `bookings`

One row per rental.

| Column | Type | Constraints | Meaning |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Booking number shown to the customer |
| `customer_id` | INTEGER | NOT NULL, REFERENCES `customers(id)` | Who booked |
| `item_id` | INTEGER | NOT NULL, REFERENCES `items(id)` | What was booked |
| `start_date` | TEXT | NOT NULL | First day of the rental, `YYYY-MM-DD`, inclusive |
| `end_date` | TEXT | NOT NULL | Last day of the rental, `YYYY-MM-DD`, inclusive |
| `with_driver` | INTEGER | NOT NULL, DEFAULT 0 | 1 when a driver or captain was requested |
| `total` | INTEGER | NOT NULL | Price in whole dollars, calculated by the server |
| `created_at` | TEXT | NOT NULL | When the booking was saved, `YYYY-MM-DD HH:MM:SS`, server time |

## 7.6 Table `messages`

Contact form submissions. Nothing in the application reads this table; it is a mailbox that the owner opens with a database tool.

| Column | Type | Constraints | Meaning |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Message id |
| `name` | TEXT | NOT NULL | Sender's name, 3 to 50 letters |
| `email` | TEXT | NOT NULL | Sender's email, validated but not unique |
| `message` | TEXT | NOT NULL | Body, 10 to 500 characters after tag stripping |
| `created_at` | TEXT | NOT NULL | When it was saved, server time |

## 7.7 Keys, constraints and indexes

| Object | Table | Kind | Effect |
|---|---|---|---|
| `id` | all four | Primary key | Unique row identifier, automatic index |
| `sqlite_sequence` | database | Internal table | Created by `AUTOINCREMENT`; tracks the highest id per table |
| Unique index on `email` | `customers` | Unique constraint | A second customer with the same email cannot exist; `api/booking.php` relies on it to update instead of insert |
| `bookings.customer_id` | `bookings` | Foreign key | Must match a `customers.id`; enforced because `db.php` sets `PRAGMA foreign_keys = ON` |
| `bookings.item_id` | `bookings` | Foreign key | Must match an `items.id` |
| `with_driver` default | `bookings` | Default | 0 when the column is omitted |

There are no indexes beyond those created by the primary keys and the unique constraint. With seven items and a handful of bookings that is irrelevant; on a real catalogue the lookup in `api/booking.php` would want an index on `bookings(item_id, start_date, end_date)`.

## 7.8 Where the schema is defined

The schema exists twice, on purpose:

- `database/schema.sql` is documentation and a manual bootstrap. It has the same four `CREATE TABLE` statements with comments, and nothing runs it automatically.
- `api/db.php` `createTables()` holds the statements that actually run, as PHP strings.

The two must be kept in step by hand. If a column is added in one place only, a fresh database created by the API will not match the file that a reader believes describes it. Section 11 records this as a maintenance limitation.

# 8. API reference

## 8.1 Conventions

| Item | Value |
|---|---|
| Base URL | `http://localhost:8000/api/` when served with `php -S`, or `http://localhost/prestige-rentals/api/` under XAMPP |
| Content type, responses | `application/json; charset=UTF-8` for four endpoints, `application/xml; charset=UTF-8` for `items_xml.php` |
| Content type, requests | `application/json` on the two POST endpoints, set by `js/common.js` |
| Success shape | JSON: an object with `success` where the endpoint reports a result, or a bare array for the two list endpoints. XML: one `<items>` root |
| Error shape | `{"success": false, "errors": ["message", "..."]}` with HTTP 400, or with HTTP 405 for the wrong method |
| Error messages | Fixed English strings, one per failed rule, all failures returned together in one array |
| Authentication | None |
| Rate limiting | None |
| CORS | No headers set; the pages and the API are on the same origin |
| Character set | UTF-8 throughout, including Arabic names |

Two files under `api/` are not endpoints:

- `api/db.php` defines `getDB()` and `createTables()`. Requested directly it creates the database and prints nothing, with status 200.
- `api/validate.php` defines the validation and JSON helpers. Requested directly it prints nothing, with status 200.

Both are meant to be included. They are inside the web root, so they are reachable by URL; there is no `.htaccess` or router rule blocking them.

## 8.2 Shared helpers in `api/validate.php`

| Function | Signature | Rule or effect |
|---|---|---|
| `validName` | `validName($v)` | `/^[A-Za-z\x{0600}-\x{06FF} ]{3,50}$/u`. Latin letters, Arabic letters (U+0600 to U+06FF) and spaces only; 3 to 50 characters; no digits, no punctuation, no hyphen |
| `validEmail` | `validEmail($v)` | `/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/`. Something, an `@`, something, a dot, at least two letters; no spaces; the top level domain must be letters |
| `validPhone` | `validPhone($v)` | `/^\+?[0-9]{8,15}$/`. Optional leading `+`, then 8 to 15 digits, nothing else |
| `validDate` | `validDate($v)` | Must match `YYYY-MM-DD` and pass `checkdate`, so 31 February and 30 February are rejected |
| `clean` | `clean($v)` | `trim(strip_tags((string)$v))`: removes HTML tags and trims the ends |
| `readJsonBody` | `readJsonBody()` | Decodes `php://input`; returns an empty array when the body is not a JSON object or array |
| `sendJson` | `sendJson($data, $code = 200)` | Sets the status code and the JSON content type, prints `json_encode($data)` and calls `exit` |
| `bookingErrors` | `bookingErrors($d)` | The eight booking rules, returning a list of messages in a fixed order |

The validation rules are deliberately duplicated in `js/common.js` so the visitor sees errors without a round trip. The PHP copy is the authority: a request that skips the browser, for example one sent with `curl`, is still checked.

## 8.3 GET api/items.php

Returns the fleet as a JSON array, optionally filtered by type and by maximum price. This is the endpoint behind the cars page, the yachts page and the vehicle drop-down on the booking page.

| Parameter | In | Type | Required | Default | Rule |
|---|---|---|---|---|---|
| `type` | query string | string | no | empty | Exactly `car` or `yacht` to filter; anything else, including a missing value, returns both kinds |
| `max` | query string | number | no | 1000000 | Any value `is_numeric()` accepts; cast to integer. Non-numeric input falls back to 1000000 |

| Case | SQL that runs | Order |
|---|---|---|
| `type` is `car` or `yacht` | `SELECT * FROM items WHERE type = ? AND price <= ?` | by `price`, ascending |
| `type` is anything else | `SELECT * FROM items WHERE price <= ?` | by `id`, ascending |

Both statements are prepared and executed with bound parameters, so the query string cannot alter the SQL.

**Success, 200.** A bare JSON array, no wrapper object. Each element has the six columns of `items`. For `api/items.php?type=car&max=1500` the body is:

```json
[
  {"id": 3, "type": "car", "name": "Porsche 911 Turbo", "price": 900,
   "info": "580 hp, 4 seats", "image": "images\/porsche"},
  {"id": 1, "type": "car", "name": "Lamborghini Huracan", "price": 1400,
   "info": "640 hp, 2 seats", "image": "images\/lamborghini"},
  {"id": 2, "type": "car", "name": "Ferrari 488", "price": 1500,
   "info": "670 hp, 2 seats", "image": "images\/ferrari"}
]
```

The endpoint prints one compact line; the layout above is only for reading. The escaped `\/` in the image path is what `json_encode` produces by default, because `JSON_UNESCAPED_SLASHES` is not passed, and the browser parses it back to `images/porsche` without any special handling.

**Errors.** None are produced. Any query string yields 200: `?max=abc` behaves like `?max=1000000`, `?type=boat` returns all seven rows, `?max=-5` returns an empty array `[]`. A database failure raises a PDO exception, which is not caught, so the response is a PHP error page with status 500 instead of JSON.

**Notes.** `SELECT *` means the response follows the table: adding a column to `items` changes this payload. `max` uses `is_numeric`, so `1e3` is accepted and becomes 1000, and `12.9` is truncated to 12.

## 8.4 GET api/items_xml.php

Returns the five featured vehicles as XML. This is the endpoint behind the home page, and it is the project's demonstration of AJAX with XML rather than JSON.

| Parameter | In | Type | Required | Default |
|---|---|---|---|---|
| none | | | | |

**Queries.** Two separate statements, both with literal SQL and no user input. The cars first, three of them by id, then the yachts, two by id:

```sql
SELECT * FROM items WHERE type = 'car'   ORDER BY id LIMIT 3
SELECT * FROM items WHERE type = 'yacht' ORDER BY id LIMIT 2
```

Each runs through `$db->query(...)` and is fetched with `fetchAll(PDO::FETCH_ASSOC)`. The results are merged cars first, then yachts, and written out element by element.

**Success, 200.** `Content-Type: application/xml; charset=UTF-8`, body:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<items>
  <item>
    <id>1</id>
    <type>car</type>
    <name>Lamborghini Huracan</name>
    <price>1400</price>
    <info>640 hp, 2 seats</info>
    <image>images/lamborghini</image>
  </item>
  <item>
    <id>2</id>
    <type>car</type>
    <name>Ferrari 488</name>
    <price>1500</price>
    <info>670 hp, 2 seats</info>
    <image>images/ferrari</image>
  </item>
  ...
</items>
```

Field order inside every `<item>` is fixed by the loop: `id`, `type`, `name`, `price`, `info`, `image`. Values pass through `htmlspecialchars($value, ENT_XML1)`, so an ampersand or an angle bracket in a name would be escaped rather than breaking the document.

**Errors.** None are produced. No parameters are read. A database failure produces a PHP error page.

**Notes.** The number of featured items is fixed in the SQL, not in a parameter: three cars and two yachts. If the database holds fewer cars, fewer appear; the home page still renders, with an empty grid for that kind. The XML has no schema and no namespace, and `js/fleet.js` reads it through `responseXML`, which the browser only fills when the content type is an XML type, which is why the `header()` call matters.

## 8.5 POST api/booking.php

Validates a booking, checks availability, calculates the price on the server and saves the customer and the booking.

| Field | In | Type | Required | Rule |
|---|---|---|---|---|
| `item_id` | JSON body | number or numeric string | yes | Must be `is_numeric` and must exist in `items` |
| `start_date` | JSON body | string `YYYY-MM-DD` | yes | Real date, not before today |
| `end_date` | JSON body | string `YYYY-MM-DD` | yes | Real date, not before `start_date` |
| `with_driver` | JSON body | boolean or anything truthy | no | `!empty()` decides; absent or false means 0 |
| `name` | JSON body | string | yes | 3 to 50 Latin or Arabic letters and spaces |
| `email` | JSON body | string | yes | Email pattern; identifies the customer |
| `phone` | JSON body | string | yes | Optional `+`, then 8 to 15 digits |

**Method check.** Anything other than POST returns 405:

```json
{"success": false, "errors": ["Use POST to send a booking."]}
```

**Validation order.** `bookingErrors()` runs before any database work and collects every failure rather than stopping at the first:

| Order | Check | Message when it fails |
|---:|---|---|
| 1 | `item_id` is numeric | `Please choose a car or yacht.` |
| 2 | `start_date` is a real date | `Please choose a valid start date.` |
| 3 | `end_date` is a real date | `Please choose a valid end date.` |
| 4 | `start_date` is not before today | `The start date cannot be in the past.` |
| 5 | `end_date` is not before `start_date` | `The end date must be after the start date.` |
| 6 | `name` matches the name pattern | `Name must be 3 to 50 letters (no numbers).` |
| 7 | `email` matches the email pattern | `Please enter a valid email, for example name@example.com.` |
| 8 | `phone` matches the phone pattern | `Phone must be 8 to 15 digits, with an optional + at the start.` |

Checks 4 and 5 only run when both dates are valid. Checks 1 to 3 and 6 to 8 always run, so a request with several problems returns several messages in this order.

**After validation**, in this sequence:

1. If `item_id` is numeric, the item is fetched with `SELECT * FROM items WHERE id = ?`. Not found adds `This car or yacht does not exist.`
2. If the item was found and no error has been collected so far, the availability query runs, with the new end date and the new start date bound to the two placeholders: `SELECT COUNT(*) FROM bookings WHERE item_id = ? AND start_date <= ? AND end_date >= ?`. A count above zero adds `Sorry, this item is already booked on these dates. Please choose other dates.`
3. If any error exists, the response is 400 with the full list and nothing is written.
4. Otherwise the price is calculated with `days = (strtotime(end_date) - strtotime(start_date)) / 86400 + 1`, then `daily = items.price + (with_driver ? 200 : 0)`, then `total = days * daily`. Both dates count, so 28 to 30 December is three days.
5. The customer is upserted: `SELECT id FROM customers WHERE email = ?`; if found, `UPDATE customers SET name = ?, phone = ?`; if not, `INSERT INTO customers`. An existing customer's stored name and phone are replaced by the newest values.
6. The booking is inserted with `created_at = date('Y-m-d H:i:s')`, server time.

**Success, 200.**

```json
{"success": true, "booking_id": "1", "item": "Lamborghini Huracan", "days": 3, "total": 4200}
```

`booking_id` is a string because PDO's `lastInsertId()` returns a string; `days` and `total` are integers calculated in PHP.

**Validation failure, 400.**

```json
{"success": false, "errors": ["Please choose a valid start date.", "Phone must be 8 to 15 digits, with an optional + at the start."]}
```

**Wrong method, 405.** As above.

**Notes.** The client never sends a total and the server never reads one, so the price cannot be tampered with from the browser. The availability check and the insert are two separate statements with no transaction around them, which leaves a small window for two simultaneous requests to book the same item on the same dates. The response does not include the dates, the customer or the created timestamp; the page already has them.

## 8.6 GET api/lookup.php

Returns every booking of one customer, found by email, newest first. This is the endpoint behind the My Bookings page.

| Parameter | In | Type | Required | Rule |
|---|---|---|---|---|
| `email` | query string | string | yes | `clean()` then `validEmail` |

**Query.** A three-table join, prepared and bound:

```sql
SELECT b.id, i.name AS item, b.start_date, b.end_date, b.with_driver, b.total
FROM bookings b
JOIN customers c ON c.id = b.customer_id
JOIN items i ON i.id = b.item_id
WHERE c.email = ? ORDER BY b.id DESC
```

The item name is resolved in SQL rather than in the page, so the response is ready to render.

**Success, 200.** With bookings:

```json
{"success": true, "bookings": [
  {"id": 1, "item": "Lamborghini Huracan", "start_date": "2026-12-28",
   "end_date": "2026-12-30", "with_driver": 0, "total": 4200}
]}
```

With no bookings the array is empty and the status is still 200:

```json
{"success": true, "bookings": []}
```

**Invalid or missing email, 400.**

```json
{"success": false, "errors": ["Please enter a valid email, for example name@example.com."]}
```

**Notes.** There is no 404: an unknown email is a valid request with an empty result, and the page shows "No bookings found for this email." The comparison is exact, so `Hamza@example.com` and `hamza@example.com` are different customers, and the lookup returns nothing for the second spelling if the booking used the first. No method check is done: the endpoint reads `$_GET`, so a POST with the email in the query string would also answer.

## 8.7 POST api/contact.php

Stores a contact message.

| Field | In | Type | Required | Rule |
|---|---|---|---|---|
| `name` | JSON body | string | yes | 3 to 50 Latin or Arabic letters and spaces |
| `email` | JSON body | string | yes | Email pattern |
| `message` | JSON body | string | yes | 10 to 500 characters, counted with `mb_strlen` after `strip_tags` and `trim` |

**Method check.** Anything other than POST returns 405 with `Use POST to send a message.`

**Validation.** All three rules run and all failures are returned together:

| Check | Message when it fails |
|---|---|
| `name` | `Name must be 3 to 50 letters (no numbers).` |
| `email` | `Please enter a valid email, for example name@example.com.` |
| `message` length | `Message must be between 10 and 500 characters.` |

**Success, 200.**

```json
{"success": true}
```

**Validation failure, 400.**

```json
{"success": false, "errors": ["Message must be between 10 and 500 characters."]}
```

**Notes.** The insert is `INSERT INTO messages (name, email, message, created_at)` with four bound parameters, `created_at` being server time. Because `clean()` runs first, HTML tags are removed before the length is measured: a message of ten `<b>` tags is saved as an empty string and would fail the length rule. The endpoint needs `mbstring`; without it the request fails with a PHP fatal error rather than a JSON answer.

## 8.8 Status codes at a glance

| Endpoint | Method | Success | Validation failure | Wrong method | Unknown input |
|---|---|---|---|---|---|
| `GET api/items.php` | any | 200 | not applicable | not checked, 200 | 200 with a wider or empty result |
| `GET api/items_xml.php` | any | 200 | not applicable | not checked, 200 | 200, parameters ignored |
| `POST api/booking.php` | POST | 200 | 400 | 405 | 400 with the specific message |
| `GET api/lookup.php` | any | 200 | 400 | not checked, 200 | 200 with an empty array |
| `POST api/contact.php` | POST | 200 | 400 | 405 | 400 with the specific message |
| any unknown path under `api/` | any | | | | 404 from the web server |

Every status code in this table comes from `http_response_code()` inside `sendJson()`, which is also what sets the JSON content type and stops the script.


# 9. End-to-end flows

Each of the five journeys below is traced through the real files, in the order the code runs. Every step names the function or line that does the work, so any claim can be checked against the source.

## 9.1 Home page: featured items over XML

*Figure 3. Home page: featured items over XML. (diagram in the PDF version).*

| Step | Where | What happens |
|---:|---|---|
| 1 | browser | `GET /index.html`. The server returns static XHTML with a link to `css/style.css` |
| 2 | `index.html` | Two empty grids: `#featured-cars` and `#featured-yachts` |
| 3 | `js/common.js` | The file is parsed, defining `sendRequest`, `escapeHtml`, `buildCard`, `showCards` and the rest; its last statement calls `setupMenu()`, which attaches the mobile menu click handler |
| 4 | `js/fleet.js` | `document.getElementById("featured-cars")` is not null, so `loadFeatured()` runs |
| 5 | `js/fleet.js` | `sendRequest("GET", "api/items_xml.php", null, callback)`. Because `data` is `null`, no `Content-Type` header is set and `send()` is called with `null` |
| 6 | `api/items_xml.php` | `require 'db.php'` defines the database functions, then `getDB()` opens `data/rental.db`, creating the folder, the file, the four tables and the seven seed rows if this is the first request |
| 7 | `api/items_xml.php` | Two queries: three cars by id, two yachts by id. The rows are merged, cars first |
| 8 | `api/items_xml.php` | Sends `Content-Type: application/xml; charset=UTF-8`, then the XML declaration, then `<items>` and one `<item>` per row with six escaped fields |
| 9 | browser | `readyState` reaches 4, so the callback runs. `xhr.status` is 200 and `xhr.responseXML` is an XML document, because the content type is an XML type |
| 10 | `js/fleet.js` | `parseXmlItems` walks every `<item>` node and builds a plain object per item, reading the six child elements by tag name |
| 11 | `js/fleet.js` | Items are split by `type` into `cars` and `yachts`, then `showCards` is called for each grid |
| 12 | `js/common.js` | `buildCard` returns the card HTML with `img src` set to `item.image + ".jpg"`, and `innerHTML` puts it on the page |

**Failure path.** If the status is not 200, or if `responseXML` is null because the body was not valid XML, `loadFeatured` writes "Could not load featured items." into `#featured-cars` and stops. The yacht grid is left empty, since the function returns before reaching it.

**What to point out in the discussion.** The browser does the parsing, not the server: the XML is a plain data document and `getElementsByTagName` turns it into objects. The content type is what makes `responseXML` work; a JSON content type here would leave `responseXML` null even with a well-formed body.

## 9.2 Cars and yachts: JSON with a price filter

*Figure 4. Cars and yachts: JSON list with a server-side price filter. (diagram in the PDF version).*

| Step | Where | What happens |
|---:|---|---|
| 1 | browser | `GET /cars.html`. The filter has three options with values `1000000`, `1000` and `1500` |
| 2 | `js/fleet.js` | `#cars-list` exists, so `setupList("car", "cars-list")` runs |
| 3 | `js/fleet.js` | `loadItems("car", filter.value, "cars-list")` with the current value, `1000000` on first load |
| 4 | `js/fleet.js` | `sendRequest("GET", "api/items.php?type=car&max=1000000", null, callback)` |
| 5 | `api/items.php` | `type` is `car`, so the prepared statement `WHERE type = ? AND price <= ?` runs with the two values, ordered by price |
| 6 | `api/items.php` | `sendJson` sets status 200 and the JSON content type, prints the encoded array and exits |
| 7 | `js/fleet.js` | The callback checks the status, then `JSON.parse(xhr.responseText)` and `showCards` |
| 8 | `js/common.js` | Four cards for cars, three for yachts, each with a Book button linking to `booking.html?item=<id>` |
| 9 | browser | Changing the drop-down fires `change`, which calls `loadItems` again with the new `max`; the page itself is never reloaded |

**Thresholds in the markup.** Cars: any price, 1000, 1500. Yachts: any price, 3000, 5000. With the seeded fleet the results are: cars up to 1000 gives Porsche 900 only; cars up to 1500 gives all three cheaper cars in price order, Porsche 900, Lamborghini 1400, Ferrari 1500; yachts up to 3000 gives Azimut 2500; yachts up to 5000 gives Azimut 2500 and Sunseeker 4500. Rolls-Royce at 1800 and Princess at 6000 never appear under a threshold other than "any price".

**Failure and empty states.** A non-200 status writes "Could not load the list. Please make sure the PHP server is running." into the grid. A 200 with an empty array writes "No items found for this price."

**What to point out in the discussion.** The filter is a server-side filter: the SQL does the work and the browser receives only the rows it will show. Filtering an array in JavaScript would have been shorter but would not demonstrate a parameterised query.

## 9.3 Booking

**Step 1, arriving on the page.** The Book button on a card links to `booking.html?item=3`. `booking.js` runs on load: it sets `min` on the start date input to today, attaches `change` and `submit` listeners to the form, and calls `loadItemsIntoSelect()`.

**Step 2, filling the drop-down.** `GET api/items.php` with no parameters returns all seven vehicles ordered by id. The script builds one `<option>` per item, storing the full object in `itemsById` keyed by id, then reads `?item=` with `URLSearchParams` and selects that option when the id exists. Finally it calls `updateTotal()`.

**Step 3, the live total.** Every `change` in the form runs `updateTotal()`, which reads the six fields, looks up the price in `itemsById`, computes `calculateDays` (rounded day difference plus one, zero when a date is missing) and `calculateTotal` (days times the daily price plus $200 when the driver box is checked). The result is written into `#total-box` with `formatMoney`.

**Step 4, submitting.** `submitBooking` prevents the default form submission, trims the three text fields, and runs `validateBooking`. Errors are written into `#booking-error` with `textContent`, and the CSS `white-space: pre-line` turns the joined newlines into separate lines. If there are no errors, the data object is sent with `sendRequest("POST", "api/booking.php", data, callback)`, which sets `Content-Type: application/json` and stringifies the body.

**Step 5, the server.** `api/booking.php` checks the method, decodes the body, cleans the text fields, turns `with_driver` into 1 or 0, runs `bookingErrors`, looks up the item, runs the availability query, and either answers 400 with the messages or calculates the price and writes the rows.

**Step 6, back in the browser.** On success the page writes `Thank you <name>! Booking number <id> for <item> (<days> days). Total: <amount>`, filling the four values from the response and the form, then resets the form and recalculates the total so the box returns to $0. On failure it shows the server's messages in the same error paragraph, which is how a server-only problem such as a date conflict becomes visible.

*Figure 5. A booking, from the button to the stored row, including every rejection path. (diagram in the PDF version).*

**Worked example.** Item 1, Lamborghini Huracan, 1400 per day. Start 2026-12-28, end 2026-12-30.

| Quantity | Value | How it is computed |
|---|---:|---|
| Days | 3 | 30 minus 28 is 2 days, plus 1 because both dates count |
| Daily rate, no driver | 1400 | `items.price` |
| Total, no driver | 4200 | 3 times 1400 |
| Daily rate, with driver | 1600 | 1400 plus the fixed 200 |
| Total, with driver | 4800 | 3 times 1600 |

Second example: item 5, Azimut 55, 2500 per day, 2027-01-01 to 2027-01-05 with a captain is 5 days at 2700, so 13,500.

**The response the page receives** is `{"success":true,"booking_id":"1","item":"Lamborghini Huracan","days":3,"total":4200}`. Note that the page prints its own total from the response, not the number it calculated while typing: if the server and the browser ever disagreed, the server's number is the one shown.

**What to point out in the discussion.** The same rules exist twice. The client copy exists so the visitor does not wait for a round trip; the server copy exists because the client can be bypassed. The availability check is the one rule that exists only on the server, because only the server can see the other bookings.

## 9.4 My bookings

*Figure 6. My Bookings: lookup by email. (diagram in the PDF version).*

| Step | Where | What happens |
|---:|---|---|
| 1 | `mybookings.html` | A form with one email field, an error paragraph and an empty `#result` div |
| 2 | `js/mybookings.js` | `submit` is intercepted and the default GET submission is prevented |
| 3 | `js/mybookings.js` | The email is trimmed and checked with `isValidEmail`. Invalid input shows "Please enter a valid email, for example name@example.com." and stops |
| 4 | `js/mybookings.js` | `sendRequest("GET", "api/lookup.php?email=" + encodeURIComponent(email), null, callback)` |
| 5 | `api/lookup.php` | `clean()` then `validEmail`. Invalid input answers 400 with the same message, which the page also handles |
| 6 | `api/lookup.php` | The three-table join returns the bookings of that email, newest first, with the item name resolved in SQL |
| 7 | `js/mybookings.js` | `buildTable` returns a table with columns No., Item, From, To, Driver and Total, or the sentence "No bookings found for this email." |
| 8 | browser | The table is wrapped in `.table-wrap` so it scrolls sideways on a narrow screen |

**What the table shows.** The booking number, the vehicle name, the two dates as stored, "Yes" or "No" for the driver, and the total formatted as money. `with_driver` is compared with `==` so a string `"1"` from an older PHP version still prints "Yes".

**What to point out in the discussion.** The email is the only key. Anyone who knows an email address that has booked can read that customer's bookings, which is why Section 11 lists authentication as the first limitation. The design does avoid user accounts entirely, which keeps the project inside its scope.

## 9.5 Contact

*Figure 7. Contact form: one POST, one insert. (diagram in the PDF version).*

| Step | Where | What happens |
|---:|---|---|
| 1 | `contact.html` | Name, email, message textarea, error paragraph, submit button, success paragraph |
| 2 | `js/contact.js` | `submit` is intercepted, the three values are trimmed, and `validateContact` runs |
| 3 | `js/contact.js` | Three checks: name pattern, email pattern, message length between 10 and 500 using `String.length` |
| 4 | `js/contact.js` | On success, `POST api/contact.php` with a JSON body |
| 5 | `api/contact.php` | Method check, body decode, `clean()` on all three fields, then the three server rules with `mb_strlen` for the message |
| 6 | `api/contact.php` | On success, `INSERT INTO messages` with four bound parameters including `created_at`, then `{"success": true}` |
| 7 | `js/contact.js` | Shows "Message sent. We will reply soon." and resets the form |

**What to point out in the discussion.** This is the shortest path in the project: one form, one endpoint, one insert, and the only endpoint with no read side. Nothing in the application displays the stored messages, so the table is a queue for the owner to read with a database tool. The client counts characters with `String.length`, which counts UTF-16 units, while the server counts characters with `mb_strlen`; for Arabic text and emoji the two counts can differ, and the server's count is the one that decides.

# 10. Security measures actually implemented

## 10.1 What is there

| Measure | Where | What it prevents |
|---|---|---|
| Prepared statements with bound parameters | `api/items.php`, `api/booking.php` (6 statements), `api/lookup.php`, `api/contact.php` | SQL injection: user input never becomes part of the SQL text |
| Server-side validation on every field | `api/validate.php` `bookingErrors`, `api/contact.php` | Invalid, malformed or oversized input reaching the database, even when the browser checks are bypassed |
| Server-side price calculation | `api/booking.php` | Price tampering: the browser cannot choose what it pays, because the total is computed from `items.price` |
| Method enforcement | `api/booking.php`, `api/contact.php` | Accidental or casual writes through a plain link or a GET request: both answer 405 |
| Output encoding in XML | `api/items_xml.php` `htmlspecialchars(..., ENT_XML1)` | Broken XML and XML injection through item fields |
| Output encoding in the page | `js/common.js` `escapeHtml` | HTML injection through item name, specification and image path when cards are built; the item name in the bookings table is escaped too |
| JSON encoding instead of string building | `api/validate.php` `sendJson` | Malformed responses and injection through concatenated JSON |
| Tag stripping and trimming | `api/validate.php` `clean` | Stored HTML in names and messages, and leading or trailing whitespace |
| Database constraints | `database/schema.sql`, `api/db.php` | Missing required values (`NOT NULL`), duplicate customers (`UNIQUE` on email), orphan bookings (foreign keys, enabled by `PRAGMA foreign_keys = ON`) |
| Fixed error messages | `api/validate.php`, both POST endpoints | Leaking SQL, table names or stack details to the browser in the normal failure paths |
| No file handling | whole project | Upload attacks, path traversal and remote file inclusion: no file is ever written from user input, and includes are literal paths |
| No credentials in the code | whole project | Leaked secrets in the repository; there are none to leak |
| Database kept out of version control | `.gitignore` in the repository | Shipping customer data with the code |

## 10.2 What is not there, and why it matters

These are absent by design or by scope. They belong in the discussion as known gaps, not as oversights to be discovered.

| Missing measure | Consequence | Where it would go |
|---|---|---|
| Authentication and sessions | No identity, so any visitor can book as anyone and read bookings by email | A `users` table, `session_start()`, a login page, and a check in `lookup.php` |
| Authorization on My Bookings | Knowing an email address is enough to read that customer's bookings and totals | Require the booking id as a second factor, or a real login |
| CSRF tokens | A third-party page could POST a booking or a message on a visitor's behalf; the impact is limited because there is no account to hijack | A token in a session, checked in both POST endpoints |
| Rate limiting | The contact form and the booking form can be scripted to fill the database | Server configuration or a counter table |
| Security headers | No `Content-Security-Policy`, no `X-Frame-Options`, no `X-Content-Type-Options`, so the site can be framed and inline injection is not restricted | `header()` calls in a shared bootstrap file |
| HTTPS | Credentials and messages travel in clear text if the site is served over plain HTTP | Deployment concern, not application code |
| Protection of the database file | Under `php -S` and under a default Apache document root, `data/rental.db` is inside the web root and can be downloaded directly if its URL is guessed | Move `data` above the web root, or deny it in `.htaccess` |
| Protection of the include files | `api/db.php` and `api/validate.php` are reachable by URL; they print nothing, but they do run | `.htaccess` deny rule, or a front controller |
| Logging and monitoring | Failed validations and database errors leave no trace in the application | A log table or `error_log()` |
| Content security for stored messages | Messages are stripped of tags on the way in, so stored HTML is not a risk today; a future admin screen that prints them unescaped would be | Escape on output as well as on input |

# 11. Known limitations and future work

Each row is a real property of the current code, not a hypothetical.

| # | Limitation | Why it matters | Where it comes from |
|---:|---|---|---|
| 1 | No user accounts or login | Bookings are tied to an email string, and anyone who knows it can read that customer's bookings | Whole design; `customers` has no password column |
| 2 | No administration screen | New bookings and contact messages can only be seen with a database tool | No admin page exists; `messages` is never read by the app |
| 3 | No payment and no deposit | A booking is a reservation request, not a paid order | `api/booking.php` has no payment step |
| 4 | No confirmation email | The customer's only record is the number on screen; refreshing loses it | Nothing sends mail |
| 5 | No cancellation or change | A wrong booking can only be fixed in the database | No endpoint updates or deletes a booking |
| 6 | Dates are compared inclusively | A rental ending on the 30th blocks a new one starting on the 30th, so back-to-back rentals on the same day are impossible | `start_date <= ? AND end_date >= ?` in `api/booking.php` |
| 7 | No transaction around check and insert | Two simultaneous requests for the same item and dates can both pass the availability check and both be saved | `api/booking.php` runs the count and the insert as separate statements |
| 8 | The driver fee is fixed at $200 per day for everything | A yacht captain and a car driver cost the same, and the fee is not configurable | `+ ($d['with_driver'] ? 200 : 0)` in `api/booking.php` |
| 9 | Money is whole dollars only | No cents, no taxes, no seasonal pricing, no discounts | `price` and `total` are `INTEGER` |
| 10 | Server and client disagree about "today" near midnight | `date('Y-m-d')` on the server and `todayLocal()` in the browser use different timezones, so a date can be accepted by one and rejected by the other | `api/validate.php` versus `js/booking.js` |
| 11 | Email matching is case sensitive | `Hamza@example.com` and `hamza@example.com` become two customers, and a lookup with the other spelling finds nothing | SQLite default `BINARY` collation on `customers.email` |
| 12 | No length limits on bookings | A single booking can cover years, and a customer can book without limit | No maximum in `bookingErrors` |
| 13 | Errors are a flat list of English sentences | No field names, so a client cannot highlight the offending input; no Arabic, although names may be Arabic | `bookingErrors` returns strings only |
| 14 | Character counting differs between client and server | `String.length` counts UTF-16 units, `mb_strlen` counts characters; Arabic and emoji can pass the client and fail the server | `js/contact.js` versus `api/contact.php` |
| 15 | XHTML 1.0 Strict doctype with HTML5 features | `input type="date"`, the viewport meta tag and `URLSearchParams` are outside XHTML 1.0, so the pages will not pass a Strict validator | Every `.html` file |
| 16 | No graceful degradation | Both forms rely on `preventDefault`; with JavaScript off they submit to a static `.html` file and nothing is saved | `action="booking.html"`, `action="contact.html"` |
| 17 | No error handling for database failures | A PDO exception produces a PHP error page, and the page script's `JSON.parse` then throws, leaving the visitor with no message | `ERRMODE_EXCEPTION` with no `try`/`catch` |
| 18 | The schema is duplicated | `database/schema.sql` and `api/db.php` must be kept in step by hand | Two definitions of the same four tables |
| 19 | No migrations | A change to a column means deleting the database or altering it by hand | No version table, no migration script |
| 20 | Photo names are fixed and `.jpg` is hard-coded | A PNG or a different name shows a broken image | `buildCard` appends `".jpg"` |
| 21 | No pagination | Fine for seven items, not for a real catalogue | Both list endpoints return everything |
| 22 | No automated tests | Every check in Section 12 is manual | No test files |
| 23 | No dependency or build tooling | Deliberate, but it also means no asset minification, no autoloading, no linting | Project choice |
| 24 | `data/` must be writable by the web server | On a hardened server the first request fails with "unable to open database file" | `mkdir($folder, 0777, true)` in `api/db.php` |
| 25 | SQLite allows one writer at a time | Under real concurrent booking traffic, writes queue and can time out | Choice of SQLite |

# 12. Testing checklist

Run these in order on a fresh database. Every expected result is the behaviour of the current code, so a mismatch is a real finding rather than a matter of taste. "Client" means the check happens before the request is sent; "server" means the API answers with the message.

| # | Action | Expected result |
|---:|---|---|
| 01 | Open `api/items.php` with no parameters | JSON array of seven items, ordered by id 1 to 7 |
| 02 | Open `api/items.php?type=car` | Four cars, ordered by price: 900, 1400, 1500, 1800 |
| 03 | Open `api/items.php?type=yacht&max=3000` | One yacht, Azimut 55 |
| 04 | Open `api/items.php?type=boat` | All seven items, ordered by id, because the type is not one of the two accepted values |
| 05 | Open `api/items.php?max=abc` | All seven items, because a non-numeric maximum falls back to 1000000 |
| 06 | Open `api/items.php?max=-1` | An empty array, status 200 |
| 07 | Open `api/items_xml.php` | Well-formed XML, five `item` elements, three cars then two yachts |
| 08 | Load `index.html` | Three car cards and two yacht cards, no console errors |
| 09 | Load `cars.html`, choose "Up to $1,000" | One card: Porsche 911 Turbo, $900 per day |
| 10 | Load `cars.html`, choose "Up to $1,500" | Three cards in this order: Porsche $900, Lamborghini $1,400, Ferrari $1,500 |
| 11 | Load `yachts.html`, choose "Up to $5,000" | Two cards: Azimut $2,500, Sunseeker $4,500 |
| 12 | Stop the PHP server and reload `cars.html` | "Could not load the list. Please make sure the PHP server is running." in the grid |
| 13 | Click Book on a card | `booking.html?item=<id>` with that vehicle already selected in the drop-down |
| 14 | On the booking page choose Lamborghini, 28 to 30 December 2026, no driver | Total shows $4,200 before submitting |
| 15 | Tick the driver box | Total changes to $4,800 |
| 16 | Set the start date to yesterday | The date input refuses the value; if typed, client error "The start date cannot be in the past." |
| 17 | Set the end date before the start date | Client error "The end date must be after the start date." |
| 18 | Enter the name `Hamza1` | Client error "Name must be 3 to 50 letters (no numbers)." |
| 19 | Enter a two-letter name `Ha` | Same name error, because the pattern needs at least three characters |
| 20 | Enter the Arabic name `حمزة` | Accepted: the pattern allows U+0600 to U+06FF |
| 21 | Enter the email `hamza@` | Client error "Please enter a valid email, for example name@example.com." |
| 22 | Enter the phone `1234567` | Client error "Phone must be 8 to 15 digits, with an optional + at the start." |
| 23 | Enter a 16-digit phone | Same phone error, because the pattern stops at 15 |
| 24 | Submit a valid booking | Green message with the booking number, the vehicle, the number of days and the total; the form resets and the total box shows $0 |
| 25 | Book the same vehicle for dates that overlap the first booking | Server error "Sorry, this item is already booked on these dates. Please choose other dates." |
| 26 | Book the same vehicle starting on the day the first booking ends | Same conflict error, because the range is inclusive |
| 27 | Book the same vehicle starting the day after it ends | Accepted |
| 28 | Book a single day, start equal to end | Accepted, days is 1 and the total is one daily rate |
| 29 | Send `item_id` 999 with `curl` | Server error "This car or yacht does not exist." |
| 30 | Send `curl http://localhost:8000/api/booking.php` with GET | 405 with "Use POST to send a booking." |
| 31 | Send `curl http://localhost:8000/api/contact.php` with GET | 405 with "Use POST to send a message." |
| 32 | Send a booking with a hand-made total field, for example `"total": 1` | The saved total is still the server's calculation; the extra field is ignored |
| 33 | On My Bookings, search an email that has bookings | Table with No., Item, From, To, Driver, Total, newest first |
| 34 | Search an email with no bookings | "No bookings found for this email." |
| 35 | Search `not-an-email` | Client error, and the same message from the server if sent directly to `api/lookup.php` |
| 36 | Search with the email in different case | No bookings found, because the comparison is exact |
| 37 | Send a 9-character contact message | Client error "Message must be between 10 and 500 characters." |
| 38 | Send a 501-character contact message | Same error, both sides |
| 39 | Send a contact message containing `<script>alert(1)</script>` | Saved without the tags; the success message appears and no script runs |
| 40 | Send `api/lookup.php?email=' OR 1=1--` | 400 with the email error; no rows are returned, because the value is bound, not concatenated |
| 41 | Send `api/items.php?type=car' OR '1'='1` | All items are returned, because the value does not equal `car` or `yacht`, and no SQL is injected |
| 42 | Send a booking with the start date `2026-02-31` | Server error "Please choose a valid start date.", because `checkdate` rejects it |
| 43 | Send a booking with no `with_driver` field | Accepted, saved with `with_driver` 0 |
| 44 | Book with an email that already exists, with a new name and phone | The booking is saved and the customer row now shows the new name and phone |
| 45 | Delete `data/rental.db` and reload the home page | The file is recreated, the seven items are back, and all bookings are gone |
| 46 | Open `api/db.php` and `api/validate.php` directly | Both answer 200 with an empty body |
| 47 | Narrow the window below 700px on any page | The navigation disappears and the menu button appears; clicking it opens the vertical menu |
| 48 | Tab through the booking form | Focus outlines appear on every field, from the `:focus` rule in the stylesheet |

**Using curl for the API checks.** The two POST endpoints can be tested without the browser:

```bash
curl -s -X POST http://localhost:8000/api/booking.php \
  -H "Content-Type: application/json" \
  -d '{
        "item_id": 1,
        "start_date": "2026-12-28",
        "end_date": "2026-12-30",
        "with_driver": false,
        "name": "Hamza Elgebaly",
        "email": "hamza@example.com",
        "phone": "+201001234567"
      }'
```

The reply is the JSON shown in Section 8.5. Replacing `booking.php` with `contact.php` and sending `{"name":"...","email":"...","message":"..."}` tests the other endpoint.

# Appendix A. Complete `database/schema.sql`

```sql
-- Schema of the Prestige Rentals database (SQLite).
-- The same tables are created automatically by api/db.php.
CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,            -- 'car' or 'yacht'
  name TEXT NOT NULL,
  price INTEGER NOT NULL,        -- price per day
  info TEXT NOT NULL,
  image TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  item_id INTEGER NOT NULL REFERENCES items(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  with_driver INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

# Appendix B. Complete `api/validate.php`

```php
<?php
// validate.php - server-side validation (regular expressions) and small helper functions.

function validName($v)  { return preg_match('/^[A-Za-z\x{0600}-\x{06FF} ]{3,50}$/u', $v) === 1; }
function validEmail($v) { return preg_match('/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/', $v) === 1; }
function validPhone($v) { return preg_match('/^\+?[0-9]{8,15}$/', $v) === 1; }
function validDate($v) {
    if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m) !== 1) { return false; }
    return checkdate((int)$m[2], (int)$m[3], (int)$m[1]);   // rejects 31 February etc.
}

// Removes spaces and HTML tags from text sent by the user
function clean($v) { return trim(strip_tags((string)$v)); }

// Reads the JSON sent by the browser
function readJsonBody() {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : array();
}

// Sends a JSON answer to the browser and stops
function sendJson($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($data);
    exit;
}

// Returns a list of error messages for a booking (empty list = valid)
function bookingErrors($d) {
    $errors = array();
    if (!is_numeric($d['item_id'])) { $errors[] = 'Please choose a car or yacht.'; }
    if (!validDate($d['start_date'])) { $errors[] = 'Please choose a valid start date.'; }
    if (!validDate($d['end_date'])) { $errors[] = 'Please choose a valid end date.'; }
    if (validDate($d['start_date']) && validDate($d['end_date'])) {
        if ($d['start_date'] < date('Y-m-d')) { $errors[] = 'The start date cannot be in the past.'; }
        if ($d['end_date'] < $d['start_date']) { $errors[] = 'The end date must be after the start date.'; }
    }
    if (!validName($d['name'])) { $errors[] = 'Name must be 3 to 50 letters (no numbers).'; }
    if (!validEmail($d['email'])) { $errors[] = 'Please enter a valid email, for example name@example.com.'; }
    if (!validPhone($d['phone'])) { $errors[] = 'Phone must be 8 to 15 digits, with an optional + at the start.'; }
    return $errors;
}
```

# Appendix C. Endpoint card

| Endpoint | Method | Input | Success | Failure |
|---|---|---|---|---|
| `api/items.php` | any | `type` = car or yacht, `max` = number | 200, JSON array of items | never (500 on database error) |
| `api/items_xml.php` | any | none | 200, XML `<items>` | never (500 on database error) |
| `api/booking.php` | POST | JSON: item_id, start_date, end_date, with_driver, name, email, phone | 200, `{success, booking_id, item, days, total}` | 400 with `errors`, 405 for other methods |
| `api/lookup.php` | any | `email` in the query string | 200, `{success, bookings[]}` | 400 with `errors` for an invalid email |
| `api/contact.php` | POST | JSON: name, email, message | 200, `{success: true}` | 400 with `errors`, 405 for other methods |

# Appendix D. Glossary

| Term | Meaning in this project |
|---|---|
| AJAX | A request made by JavaScript after the page has loaded, without a page reload. Here it is always `XMLHttpRequest` |
| PDO | PHP Data Objects, the layer used to talk to SQLite. `getDB()` creates one connection per request |
| Prepared statement | A SQL statement sent separately from its values, so the values can never be read as SQL. Used in every query that carries user input |
| DSN | The connection string, here `sqlite:<path>/rental.db` |
| JSON | The format of four of the five endpoint responses, and of the two POST request bodies |
| XML | The format of the home page response, read through `responseXML` |
| XHR | `XMLHttpRequest`, the browser object behind every AJAX call in the project |
| Inclusive date range | Both the start date and the end date count as rental days |
| Seed data | The seven vehicles inserted the first time the database is created |
| Foreign key | A column that must match a primary key in another table, here `bookings.customer_id` and `bookings.item_id` |
| Upsert | Insert or update depending on whether the row exists. `api/booking.php` does this by hand for the customer |
| Same origin | The pages and the API are served from the same host and port, which is why no CORS headers are needed |
