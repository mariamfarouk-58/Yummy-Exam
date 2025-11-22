$(function () {
    const row = $("#rowData");
    const searchBox = $("#searchContainer");
    const fullLoader = $(".loading-screen");
    const innerLoader = $(".inner-loading-screen");

    setTimeout(function () {
        fullLoader.fadeOut(300, function () { $(this).addClass("hidden"); $("body").css("overflow", "visible"); });
    }, 300);

    function showInner() { innerLoader.removeClass("d-none").fadeIn(150); }
    function hideInner() { innerLoader.fadeOut(150, function () { innerLoader.addClass("d-none"); }); }

    function openSide() {
        $(".side-nav-menu").animate({ left: 0 }, 500);
        $(".open-close-icon").removeClass("fa-align-justify").addClass("fa-x");
        $(".links li").each(function (i) { $(this).delay((i + 5) * 100).animate({ top: 0 }, 300); });
    }
    function closeSide() {
        const w = $(".side-nav-menu .nav-tab").outerWidth() || 260;
        $(".side-nav-menu").animate({ left: -w }, 500);
        $(".open-close-icon").addClass("fa-align-justify").removeClass("fa-x");
        $(".links li").animate({ top: 300 }, 500);
    }

    closeSide();

    $(".open-close-icon").on("click", function () {
        if ($(".side-nav-menu").css("left") === "0px") closeSide();
        else openSide();
    });

    function renderMeals(list) {
        let html = "";
        (list || []).forEach(m => {
            html += `
      <div class="col-md-3">
        <div class="meal" data-id="${m.idMeal || ''}">
          <img src="${m.strMealThumb || ''}" alt="${m.strMeal || ''}">
          <div class="meal-layer d-flex align-items-center">
            <h3>${m.strMeal || ''}</h3>
          </div>
        </div>
      </div>`;
        });
        row.html(html);
    }

    async function initial() {
        try {
            const r = await fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=");
            const j = await r.json();
            renderMeals(j.meals || []);
        } catch (e) {
            row.html('<div class="col-12 text-light">Error loading data</div>');
        }
    }

    initial();

    async function getCategories() {
        row.html(''); searchBox.html(''); showInner();
        try {
            const r = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
            const j = await r.json();
            let out = "";
            (j.categories || []).forEach(c => {
                out += `
        <div class="col-md-3">
          <div class="meal" data-cat="${c.strCategory}">
            <img src="${c.strCategoryThumb || ''}" alt="${c.strCategory || ''}">
            <div class="meal-layer text-center">
              <h3>${c.strCategory}</h3>
              <p class="small text-truncate">${(c.strCategoryDescription || '').split(' ').slice(0, 20).join(' ')}</p>
            </div>
          </div>
        </div>`;
            });
            row.html(out);
        } catch (e) { row.html('<div class="col-12 text-light">No categories</div>'); }
        finally { hideInner(); }
    }

    async function getArea() {
        row.html(''); searchBox.html(''); showInner();
        try {
            const r = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list");
            const j = await r.json();
            let out = "";
            (j.meals || []).forEach(a => {
                out += `
        <div class="col-md-3">
          <div class="rounded-2 text-center p-3" data-area="${a.strArea}">
            <i class="fa-solid fa-house-laptop fa-4x text-light"></i>
            <h3 class="text-light">${a.strArea}</h3>
          </div>
        </div>`;
            });
            row.html(out);
        } catch (e) { row.html('<div class="col-12 text-light">No areas</div>'); }
        finally { hideInner(); }
    }

    async function getIngredients() {
        row.html(''); searchBox.html(''); showInner();
        try {
            const r = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list");
            const j = await r.json();
            let out = "";
            (j.meals || []).slice(0, 20).forEach(i => {
                out += `
        <div class="col-md-3">
          <div class="rounded-2 text-center p-3" data-ing="${i.strIngredient}">
            <i class="fa-solid fa-drumstick-bite fa-4x text-light"></i>
            <h3 class="text-light">${i.strIngredient}</h3>
            <p class="text-light small">${(i.strDescription || '').split(' ').slice(0, 20).join(' ')}</p>
          </div>
        </div>`;
            });
            row.html(out);
        } catch (e) { row.html('<div class="col-12 text-light">No ingredients</div>'); }
        finally { hideInner(); }
    }

    async function getCategoryMeals(cat) {
        row.html(''); showInner();
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(cat)}`);
            const j = await r.json();
            renderMeals((j.meals || []).slice(0, 20));
        } catch (e) { row.html('<div class="col-12 text-light">No meals</div>'); }
        finally { hideInner(); }
    }

    async function getAreaMeals(area) {
        row.html(''); showInner();
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`);
            const j = await r.json();
            renderMeals((j.meals || []).slice(0, 20));
        } catch (e) { row.html('<div class="col-12 text-light">No meals</div>'); }
        finally { hideInner(); }
    }

    async function getIngredientsMeals(ing) {
        row.html(''); showInner();
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ing)}`);
            const j = await r.json();
            renderMeals((j.meals || []).slice(0, 20));
        } catch (e) { row.html('<div class="col-12 text-light">No meals</div>'); }
        finally { hideInner(); }
    }

    async function getMealDetails(id) {
        closeSide();
        row.html(''); searchBox.html(''); showInner();
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`);
            const j = await r.json();
            const meal = j.meals && j.meals[0];
            if (!meal) { row.html('<div class="col-12 text-light">No details</div>'); return; }
            let ingHtml = "";
            for (let i = 1; i <= 20; i++) {
                if (meal[`strIngredient${i}`]) ingHtml += `<li class="alert alert-info m-2 p-1">${meal[`strMeasure${i}`] || ''} ${meal[`strIngredient${i}`]}</li>`;
            }
            const tags = meal.strTags ? meal.strTags.split(",") : [];
            const tagsHtml = tags.map(t => `<li class="alert alert-danger m-2 p-1">${t}</li>`).join("");
            const detail = `
        <div class="col-md-4">
          <img class="w-100 rounded-3" src="${meal.strMealThumb || ''}" alt="">
          <h2 class="text-light mt-2">${meal.strMeal || ''}</h2>
        </div>
        <div class="col-md-8 text-light">
          <h2>Instructions</h2>
          <p>${meal.strInstructions || ''}</p>
          <h3><span class="fw-bolder">Area : </span>${meal.strArea || ''}</h3>
          <h3><span class="fw-bolder">Category : </span>${meal.strCategory || ''}</h3>
          <h3>Recipes :</h3>
          <ul class="list-unstyled d-flex g-3 flex-wrap">${ingHtml}</ul>
          <h3>Tags :</h3>
          <ul class="list-unstyled d-flex g-3 flex-wrap">${tagsHtml}</ul>
          <a target="_blank" href="${meal.strSource || '#'}" class="btn btn-success me-2">Source</a>
          <a target="_blank" href="${meal.strYoutube || '#'}" class="btn btn-danger">Youtube</a>
        </div>`;
            row.html(detail);
        } catch (e) { row.html('<div class="col-12 text-light">Error loading details</div>'); }
        finally { hideInner(); }
    }

    function showSearchInputs() {
        searchBox.html(`
      <div class="row py-4">
        <div class="col-md-6"><input id="searchName" onkeyup="searchByName(this.value)" class="form-control bg-transparent text-white" placeholder="Search By Name"></div>
        <div class="col-md-6"><input id="searchLetter" onkeyup="searchByFLetter(this.value)" maxlength="1" class="form-control bg-transparent text-white" placeholder="Search By First Letter"></div>
      </div>`);
        row.html('');
    }

    async function searchByName(term) {
        closeSide();
        row.html(''); showInner();
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`);
            const j = await r.json();
            renderMeals(j.meals || []);
        } catch (e) { row.html('<div class="col-12 text-light">No results</div>'); }
        finally { hideInner(); }
    }

    async function searchByFLetter(term) {
        closeSide();
        row.html(''); showInner();
        if (term === "") term = "a";
        try {
            const r = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(term)}`);
            const j = await r.json();
            renderMeals(j.meals || []);
        } catch (e) { row.html('<div class="col-12 text-light">No results</div>'); }
        finally { hideInner(); }
    }

    function showContacts() {
        row.html(`
      <div class="contact min-vh-100 d-flex justify-content-center align-items-center">
        <div class="container w-75 text-center">
          <div class="row g-4">
            <div class="col-md-6">
              <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">
              <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">Special characters and numbers not allowed</div>
            </div>
            <div class="col-md-6">
              <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control" placeholder="Enter Your Email">
              <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">Email not valid</div>
            </div>
            <div class="col-md-6">
              <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Phone">
              <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid Phone Number</div>
            </div>
            <div class="col-md-6">
              <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control" placeholder="Enter Your Age">
              <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid age</div>
            </div>
            <div class="col-md-6">
              <input id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Enter Your Password">
              <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid password</div>
            </div>
            <div class="col-md-6">
              <input id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Repassword">
              <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid repassword</div>
            </div>
          </div>
          <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
        </div>
      </div>`);
        ["nameInput", "emailInput", "phoneInput", "ageInput", "passwordInput", "repasswordInput"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener("focus", () => { window[id + "Touched"] = true; });
        });
    }

    window.nameInputTouched = false; window.emailInputTouched = false; window.phoneInputTouched = false;
    window.ageInputTouched = false; window.passwordInputTouched = false; window.repasswordInputTouched = false;

    function inputsValidation() {
        if (window.nameInputTouched) { if (nameValidation()) $("#nameAlert").addClass("d-none").removeClass("d-block"); else $("#nameAlert").addClass("d-block").removeClass("d-none"); }
        if (window.emailInputTouched) { if (emailValidation()) $("#emailAlert").addClass("d-none").removeClass("d-block"); else $("#emailAlert").addClass("d-block").removeClass("d-none"); }
        if (window.phoneInputTouched) { if (phoneValidation()) $("#phoneAlert").addClass("d-none").removeClass("d-block"); else $("#phoneAlert").addClass("d-block").removeClass("d-none"); }
        if (window.ageInputTouched) { if (ageValidation()) $("#ageAlert").addClass("d-none").removeClass("d-block"); else $("#ageAlert").addClass("d-block").removeClass("d-none"); }
        if (window.passwordInputTouched) { if (passwordValidation()) $("#passwordAlert").addClass("d-none").removeClass("d-block"); else $("#passwordAlert").addClass("d-block").removeClass("d-none"); }
        if (window.repasswordInputTouched) { if (repasswordValidation()) $("#repasswordAlert").addClass("d-none").removeClass("d-block"); else $("#repasswordAlert").addClass("d-block").removeClass("d-none"); }
        const submitBtn = document.getElementById("submitBtn");
        if (nameValidation() && emailValidation() && phoneValidation() && ageValidation() && passwordValidation() && repasswordValidation()) {
            submitBtn && submitBtn.removeAttribute("disabled");
        } else { submitBtn && submitBtn.setAttribute("disabled", true); }
    }

    function nameValidation() { return (/^[a-zA-Z ]+$/.test($("#nameInput").val() || "")); }
    function emailValidation() { return (/^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test($("#emailInput").val() || "")); }
    function phoneValidation() { return (/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test($("#phoneInput").val() || "")); }
    function ageValidation() { return (/^(0?[1-9]|[1-9][0-9]|[1][1-9][1-9]|200)$/.test($("#ageInput").val() || "")); }
    function passwordValidation() { return (/^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test($("#passwordInput").val() || "")); }
    function repasswordValidation() { return ($("#repasswordInput").val() || "") === ($("#passwordInput").val() || ""); }

    $("#btnSearch").on("click", function () { showSearchInputs(); closeSide(); });
    $("#btnCategories").on("click", function () { getCategories(); closeSide(); });
    $("#btnArea").on("click", function () { getArea(); closeSide(); });
    $("#btnIngredients").on("click", function () { getIngredients(); closeSide(); });
    $("#btnContact").on("click", function () { showContacts(); closeSide(); });

    $(document).on("click", ".meal", function () { const id = $(this).data("id"); if (id) getMealDetails(id); });
    $(document).on("click", "[data-cat]", function () { const c = $(this).data("cat"); if (c) getCategoryMeals(c); });
    $(document).on("click", "[data-area]", function () { const a = $(this).data("area"); if (a) getAreaMeals(a); });
    $(document).on("click", "[data-ing]", function () { const g = $(this).data("ing"); if (g) getIngredientsMeals(g); });

    function closeSide() { const w = $(".side-nav-menu .nav-tab").outerWidth() || 260; $(".side-nav-menu").animate({ left: -w }, 500); $(".open-close-icon").addClass("fa-align-justify").removeClass("fa-x"); $(".links li").animate({ top: 300 }, 500); }
    function displayMealDetailsSafe(o) { getMealDetails(o.idMeal); }

});
