const setting_btn = document.getElementById("setting-btn");
const quick_entry = document.getElementById("quick-entry");
const main_front_face = document.getElementById("main-front-face");
const main_rear_face = document.getElementById("main-rear-face");
const translation_select = document.getElementById("translation-selection");
const books_select = document.getElementById("books");
const chapter_select = document.getElementById("chapter");
const save_selected = document.getElementById("save-selected");
const verse_select = document.getElementById("verse");
const button_group1 = document.getElementById("button-group1");
const increase_font_btn = document.getElementById("plus-btn");
const decrease_font_btn = document.getElementById("minus-btn");
const font_select = document.getElementById("font-select");

let Original;
let Blanks;
let cursorIndex;
let arrayIndex = 0;
let Font_Size = 0;
let Font_Family = "Comic Sans MS";
const PORT = 8080;

window.addEventListener("DOMContentLoaded", async function display_loadedVerses() {
  const response = await fetch("db/load_verses");
  const data = await response.json();
  const font_size_p = document.querySelector("#font-size-body p");
  const main_faces_element = document.querySelector(".main-faces");
  globalThis.Arrays_of_Verses = data;

  Original = data[arrayIndex][1];
  // console.log(Original);
  Blanks = [];
  cursorIndex = 0;

  // TEST: console.log(Blanks);
  convert_to_blanks(Original);

  renderDisplay();
  main_front_face.focus();

  font_size_p.textContent = window.getComputedStyle(main_faces_element).fontSize;
  Font_Size = parseFloat(window.getComputedStyle(main_faces_element).fontSize);

  fill_font_select();
});

function return_versions_book(version, book) {
  const default_versions = new Map([
    ["NIV", 111],
    ["AMP", 1588],
    ["NASB", 2692],
  ]);

  const abbrev_books = new Map([
    ["genesis", "GEN"],
    ["exodus", "EXO"],
    ["leviticus", "LEV"],
    ["numbers", "NUM"],
    ["deuteronomy", "DEU"],
    ["joshua", "JOS"],
    ["judges", "JDG"],
    ["ruth", "RUT"],
    ["1 samuel", "1SA"],
    ["2 samuel", "2SA"],
    ["1 kings", "1KI"],
    ["2 kings", "2KI"],
    ["1 chronicles", "1CH"],
    ["2 chronicles", "2CH"],
    ["ezra", "EZR"],
    ["nehemiah", "NEH"],
    ["esther", "EST"],
    ["job", "JOB"],
    ["psalms", "PSA"],
    ["proverbs", "PRO"],
    ["ecclesiastes", "ECC"],
    ["songs of solomon", "SNG"],
    ["songs of songs", "SNG"],
    ["isaiah", "ISA"],
    ["jeremiah", "JER"],
    ["lamentations", "LAM"],
    ["ezekiel", "EZK"],
    ["daniel", "DAN"],
    ["hosea", "HOS"],
    ["joel", "JOL"],
    ["amos", "AMO"],
    ["obadiah", "OBA"],
    ["jonah", "JON"],
    ["micah", "MIC"],
    ["nahum", "NAH"],
    ["habakkuk", "HAB"],
    ["zephaniah", "ZEP"],
    ["haggai", "HAG"],
    ["zechariah", "ZEC"],
    ["malachi", "MAL"],
    ["matthew", "MAT"],
    ["mark", "MRK"],
    ["luke", "LUK"],
    ["john", "JHN"],
    ["acts", "ACT"],
    ["romans", "ROM"],
    ["1 corinthians", "1CO"],
    ["2 corinthians", "2CO"],
    ["galatians", "GAL"],
    ["ephesians", "EPH"],
    ["philippians", "PHP"],
    ["colossians", "COL"],
    ["1 thessalonians", "1TH"],
    ["2 thessalonians", "2TH"],
    ["1 timothy", "1TI"],
    ["2 timothy", "2TI"],
    ["titus", "TIT"],
    ["philemon", "PHM"],
    ["hebrews", "HEB"],
    ["james", "JAS"],
    ["1 peter", "1PE"],
    ["2 peter", "2PE"],
    ["1 john", "1JN"],
    ["2 john", "2JN"],
    ["3 john", "3JN"],
    ["jude", "JUD"],
    ["revelation", "REV"],
  ]);

  let return_values = new Array();

  if (default_versions.has(version)) {
    return_values.push(default_versions.get(version));
  }

  if (abbrev_books.has(book)) {
    return_values.push(abbrev_books.get(book));
  }

  return return_values;
}

function convert_to_blanks(Passage) {
  for (let i = 0; i < Passage.length; i++) {
    if (/[a-zA-Z0-9]/.test(Passage[i])) {
      Blanks.push({
        character: "_",
        status: "pending",
      });
    } else {
      Blanks.push({
        character: Passage[i],
        status: "non-alphanumeric",
      });
    }
  }
}

function renderDisplay() {
  main_front_face.dataset.userType = "true";
  main_front_face.setAttribute("contenteditable", "true");

  const mv_title = document.getElementById("mv-title");
  mv_title.innerHTML = translation_select.value + " " + Arrays_of_Verses[arrayIndex][0];

  let htmlOutput = "";

  try {
    // Display the blanks and the cursor
    let i = 0;
    for (i; i < Blanks.length; i++) {
      let className = "";

      // This is to skip over the spaces
      if (Blanks[i].status === "non-alphanumeric") {
        htmlOutput += Blanks[i].character;
        continue;
      }

      if (Blanks[i].character == '"') {
        cursorIndex++;
      }

      // Show what the user typed, or "_" if not yet reached
      const displayCharacter = Blanks[i].character;

      if (i === cursorIndex && main_front_face.dataset.userType === "true") {
        className = "typing_cursor";
      } else if (Blanks[i].status === "true") {
        className = "char_correct";
      } else if (Blanks[i].status === "false") {
        className = "char_wrong";
      }
      htmlOutput += `<span class="${className}">${displayCharacter}</span>`;
    }

    main_front_face.innerHTML = htmlOutput;

    main_rear_face.textContent = Original;
  } catch (err) {
    show_toast("error", "Render unsuccessful");
  }
}

quick_entry.addEventListener("keydown", async (event) => {
  if (event.key == "Enter") {
    Original = "";
    Blanks = [];
    cursorIndex = 0;

    const [entry_book, chapter, verse] = event.target.value.split(/[\s:]/);
    const entry_translation = translation_select.value;

    const [translation, book] = return_versions_book(entry_translation, entry_book.toLowerCase());

    event.target.value = "";

    const mv_title = document.getElementById("mv-title");
    mv_title.innerHTML = `${entry_translation} ${entry_book} ${chapter}:${verse}`;

    const server_response = await fetch(`${translation}/${book}/${chapter}/${verse}`);
    const server_data = await server_response.json();
    Original = server_data.content;
    Arrays_of_Verses.unshift([server_data.reference, Original]);

    // TEST: console.log("API: ", Original);

    // Convert letters into blanks inside an array
    convert_to_blanks(Original);

    // TEST: console.log(Blanks);
    // Initial rendering
    renderDisplay();

    main_front_face.focus();
  }
});

main_front_face.addEventListener("keydown", (event) => {
  if (main_front_face.dataset.userType !== "true") {
    return;
  }
  // TODO: let finished = false;

  if (event.key === "Backspace") {
    event.preventDefault();
    if (cursorIndex > 0) {
      cursorIndex--;

      while (cursorIndex > 0 && Blanks[cursorIndex].status === "non-alphanumeric") {
        cursorIndex--;
      }
      Blanks[cursorIndex].character = "_";
      Blanks[cursorIndex].status = "pending";
      renderDisplay();
    }
    return;
  }

  if (event.key.length !== 1 || !/[a-zA-Z0-9]/.test(event.key)) {
    return;
  }

  event.preventDefault();

  // Store what the user typed, then mark correct or wrong.
  Blanks[cursorIndex].character = event.key;
  if (event.key === Original[cursorIndex]) {
    Blanks[cursorIndex].status = "true";
  } else {
    Blanks[cursorIndex].status = "false";
  }
  cursorIndex++;

  while (cursorIndex < Blanks.length && Blanks[cursorIndex].status !== "pending") {
    cursorIndex++;
  }

  if (cursorIndex >= Blanks.length) {
    main_front_face.dataset.userType = "false";
    main_front_face.setAttribute("contenteditable", "false");
    // TODO: finished = true;
  }

  renderDisplay();
});

books_select.addEventListener("click", async (event) => {
  const max_chapters = new Map([
    ["genesis", 50],
    ["exodus", 40],
    ["leviticus", 27],
    ["numbers", 36],
    ["deuteronomy", 34],
    ["joshua", 24],
    ["judges", 21],
    ["ruth", 4],
    ["1 samuel", 31],
    ["2 samuel", 24],
    ["1 kings", 22],
    ["2 kings", 25],
    ["1 chronicles", 29],
    ["2 chronicles", 36],
    ["ezra", 10],
    ["nehemiah", 13],
    ["esther", 10],
    ["job", 42],
    ["psalms", 150],
    ["proverbs", 31],
    ["ecclesiastes", 12],
    ["songs of solomon", 8],
    ["isaiah", 66],
    ["jeremiah", 52],
    ["lamentations", 5],
    ["ezekiel", 48],
    ["daniel", 12],
    ["hosea", 14],
    ["joel", 3],
    ["amos", 9],
    ["obadiah", 1],
    ["jonah", 4],
    ["micah", 7],
    ["nahum", 3],
    ["habakkuk", 3],
    ["zephaniah", 3],
    ["haggai", 2],
    ["zechariah", 14],
    ["malachi", 4],
    ["matthew", 28],
    ["mark", 16],
    ["luke", 24],
    ["john", 21],
    ["acts", 28],
    ["romans", 16],
    ["1 corinthians", 16],
    ["2 corinthians", 13],
    ["galatians", 6],
    ["ephesians", 6],
    ["philippians", 4],
    ["colossians", 4],
    ["1 thessalonians", 5],
    ["2 thessalonians", 3],
    ["1 timothy", 6],
    ["2 timothy", 4],
    ["titus", 3],
    ["philemon", 1],
    ["hebrews", 13],
    ["james", 5],
    ["1 peter", 5],
    ["2 peter", 3],
    ["1 john", 5],
    ["2 john", 1],
    ["3 john", 1],
    ["jude", 1],
    ["revelation", 22],
  ]);
  const users_book_selected = event.target.value;

  let chaptersOutput = "";
  if (max_chapters.has(users_book_selected)) {
    const max_chapter_book = max_chapters.get(users_book_selected);

    for (let i = 0; i < max_chapter_book; i++) {
      chaptersOutput += `<option value=${i + 1}>${i + 1}</option>`; // Makes getting the max easier I think
    }

    chapter_select.innerHTML = chaptersOutput;
  }
});

chapter_select.addEventListener("click", async (event) => {
  try {
    console.log(event.target.value);
    const [translation_id, book_abbrev] = return_versions_book("NIV", books_select.value);
    // TEST: console.log(translation_id, book_abbrev, event.target.value);

    const response = await fetch(`${translation_id}/${book_abbrev}/${event.target.value}/`);
    const api_data = await response.json();
    // TEST: console.log(api_data.data.length);

    const verses_select = document.getElementById("verse");
    let max_verses = api_data.data.length;

    let versesOutput = "";
    for (let j = 0; j < max_verses; j++) {
      versesOutput += `<option value=${j + 1}>${j + 1}</option>`;
    }

    verses_select.innerHTML = versesOutput;
  } catch (err) {
    console.error(err);
  }
});

save_selected.addEventListener("click", async (event) => {
  console.log("Saving\n");

  const selected = document.getElementById("verse").selectedOptions;
  const start = Number(selected[0].value);
  const end = Number(selected[selected.length - 1].value);

  let verse_formatted = start === end ? `${start}` : `${start}-${end}`;

  const [translation_id, book_abbrev] = return_versions_book(translation_select.value, books_select.value);
  console.log(translation_id, book_abbrev, chapter_select.value, verse_formatted);

  try {
    const server_response = await fetch(`add_verse`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        translationID: translation_id,
        book: book_abbrev,
        chapter: chapter_select.value,
        verse: verse_formatted,
      }),
    });
    // TEST: console.log(typeof server_response.status);

    if (server_response.status === 201) {
      show_toast("success", "Passage successfully saved");
    }
  } catch (err) {
    show_toast(
      "error",
      `Couldn't save ${translation_select.value} ${book_abbrev} ${chapter_select.value}:${verse_formatted}`,
    );
    console.error("Network error:", err);
  }
});

button_group1.addEventListener("click", (event) => {
  if (event.target.matches("button")) {
    const button_pressed = event.target;
    const main_display = document.getElementById("main-display");

    if (button_pressed.id === "prev-btn") {
      if (Arrays_of_Verses[--arrayIndex]) {
        // console.log(Arrays_of_Verses[arrayIndex]);
        Original = Arrays_of_Verses[arrayIndex][1];
        // TEST: console.log(Original);
        cursorIndex = 0;
        Blanks = [];
        convert_to_blanks(Original);

        main_display.classList.remove("is-flipped");

        renderDisplay();
        main_front_face.focus();
      }
    }

    if (button_pressed.id === "show-btn") {
      // TEST: console.log("SHOW-BTN");
      const is_flipped = main_display.classList.toggle("is-flipped");
      main_rear_face.style.pointerEvents = is_flipped ? "all" : "none";
    }

    if (button_pressed.id === "next-btn") {
      if (Arrays_of_Verses[++arrayIndex]) {
        Original = Arrays_of_Verses[arrayIndex][1];
        // TEST: console.log(Original);
        cursorIndex = 0;
        Blanks = [];
        convert_to_blanks(Original);

        main_display.classList.remove("is-flipped");

        renderDisplay();
        main_front_face.focus();
      }
    }
  }
});

let clicked = false;
setting_btn.addEventListener("click", () => {
  const setting_window = document.getElementById("settings-window");
  const overlay = document.getElementById("overlay");

  if (!clicked) {
    clicked = true;
    setting_window.style.transform = "translateX(0)";
    overlay.style.opacity = "1";
    overlay.style.visibility = "visible";
  } else {
    clicked = false;
    setting_window.style.transform = "translateX(-150%)";
    overlay.style.opacity = "0";
    overlay.style.visibility = "hidden";
  }
});

function show_toast(purpose, message) {
  function close_toast(toast_clone) {
    toast_clone.style.transform = "translateX(110%)";

    toast_clone.addEventListener(
      "transitionend",
      (event) => {
        if (event.target !== toast_clone) {
          return;
        }
        toast_clone.remove();
      },
      { once: true },
    );
  }

  function toast_timeout(toast_clone) {
    setTimeout(() => close_toast(toast_clone), 15000);
  }

  let template = document.getElementById("toast_template");
  let toast_clone = template.content.cloneNode(true);

  let toast_container = toast_clone.querySelector("#toast_container");
  let toast_text = toast_clone.querySelector("#toast_text");

  if (purpose === "success") {
    toast_container.style.backgroundColor = "var(--toast_green)";
  }

  if (purpose === "error") {
    toast_container.style.backgroundColor = "var(--toast_red)";
  }

  toast_text.textContent = message;
  document.body.appendChild(toast_clone);

  toast_timeout(toast_container);
  toast_container.querySelector("button").addEventListener("click", () => {
    close_toast(toast_container);
  });

  void toast_container.offsetWidth; // might change this later because it forces browser to do extra computations

  toast_container.style.transform = "translateX(0)";
}

increase_font_btn.addEventListener("click", () => {
  updateFontSize(increase_font_btn);
});
decrease_font_btn.addEventListener("click", () => {
  updateFontSize(decrease_font_btn);
});
function updateFontSize(button) {
  const main_faces_element = document.querySelectorAll(".main-faces");
  const font_size_p = document.querySelector("#font-size-body p");

  if (button.textContent == "+") {
    Font_Size += 1;
    main_faces_element[0].style.fontSize = `${Font_Size}px`;
    main_faces_element[1].style.fontSize = `${Font_Size}px`;
  }

  if (button.textContent == "-") {
    Font_Size -= 1;
    main_faces_element[0].style.fontSize = `${Font_Size}px`;
    main_faces_element[1].style.fontSize = `${Font_Size}px`;
  }
  font_size_p.textContent = `${Font_Size}px`;
}

function fill_font_select() {
  const Font_Options = ["Comic Sans MS", "Arial", "Helvetica", "sans-serif", "Times New Roman"];
  const select_options = Font_Options.map((font_family) => {
    return new Option(font_family.toUpperCase(), font_family);
  });

  font_select.replaceChildren(...select_options);
}

font_select.addEventListener("change", (event) => {
  console.log("Font changed", event.target.value);
  Font_Family = event.target.value;
  const main_faces_element = document.querySelectorAll(".main-faces");
  main_faces_element[0].style.fontFamily = Font_Family;
  main_faces_element[1].style.fontFamily = Font_Family;
});
