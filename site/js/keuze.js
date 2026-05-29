const VAKKEN_URI = "../data/vakken.json";
const MEDEWERKERS_URI = "../data/medewerkers.json";
const METADATA_URI = "../data/metadata.json";
const TABEL_URI = "../data/tabel.json";
const EERSTE_KEUZE_URI = "../data/keuzes.csv";
const TWEEDE_KEUZE_URI = "../data/keuzes2.csv";
const EXTRA_KEUZE_URI = "../data/keuzesExtra.csv";

const MIN_WIDTH = 800;

const sidebar = document.getElementById('sidebar');
const sidebarCancel = document.getElementById('sidebarCancel');

var medewerkers = {};

var tabel = {};

var vakken = {};
var vakkenChecked = {};

var eersteKeuzes = {};
var tweedeKeuzes = {};
var extraKeuzes = {};

var actieveMoment = "1";
var actieveDag = "ma";


Object.filter = (obj, predicate) =>
    Object.keys(obj)
        .filter(key => predicate(obj[key], key))
        .reduce((res, key) => {
            res[key] = obj[key];
            return res;
        }, {});

function parseCSV(csv) {
    const data = {};
    const rows = csv.split('\n');
    
    rows.forEach(row => {
        const [day, room, person, subject, time] = row.trim().split(',');
        
        if (!data[day]) {
            data[day] = {};
        }
        
        if (!data[day][room]) {
            data[day][room] = { person: [], subject: [], time: []};
        }
        
        data[day][room].person.push(person); 
        data[day][room].subject.push(subject); 
        data[day][room].time.push(time); 
    });
    
    return data;
}

function today() {
    const currentDate = new Date();
    const currentDayOfWeek = currentDate.getDay();
    const daysOfWeek = ['ma', 'ma', 'wo', 'wo', 'do', 'vr', 'ma'];
    return daysOfWeek[currentDayOfWeek];
}

function setDayButtons(day = actieveDag) {
    const dayButtons = document.querySelectorAll('.dayBtn');
    dayButtons.forEach(button => {
        if (button.id === `${day}Btn`) {
            button.classList.add('currentDay');
        } else {
            button.classList.remove('currentDay');
        }
    });
}

function setMomentButtons(kz = actieveMoment) {
    document.getElementById("kz-1").checked = kz == "1" ? true : false;
    document.getElementById("kz-2").checked = kz == "2" ? true : false;
}

function getKeuzesByTime(day = actieveDag, moment = actieveMoment) {
    const keuzes = moment == "1" ? eersteKeuzes : ( moment == "2" ? tweedeKeuzes : {} );
    return keuzes[actieveDag];
}

function updateLokalen() {
    document.querySelectorAll('.lokaal').forEach(path => path.classList.remove('keuze'));

    const alleKeuzes = getKeuzesByTime();
    if (!alleKeuzes) return;
    const selectedKeuzes = Object.filter(alleKeuzes, (elem, key) => (vakkenChecked[elem["subject"]] && !(key === "Staula")) || (vakkenChecked[key] && (key === "Staula")));
    
    for (let kz in selectedKeuzes) {
        if (!document.getElementById(kz)) continue;
        document.getElementById(kz).classList.add("keuze");
    }

    // check keuzes on each floor
    for (let i = 0; i < 3; i++) {
        var floorToCheck = document.getElementById(`jordanMap${i}`)
        var lokalenMetKeuze = floorToCheck.querySelectorAll(".keuze")
        if (lokalenMetKeuze.length > 0) {
            document.querySelector(`#floorMenu > label[for="floor${i}"]`).classList.add("activeKeuzes")
        }else {
            document.querySelector(`#floorMenu > label[for="floor${i}"]`).classList.remove("activeKeuzes")
        }
    }
}

function updateTabel() {
    const tableElem = document.querySelector("#vakkenTable > table");

    tableElem.innerHTML = "";

    var lastSubject = "";

    for (let row in tabel) {
        const doc = tabel[row].split("-")[0];
        const vak = tabel[row].split("-")[1];

        if (lastSubject !== vak) {
            lastSubject = vak;
            
            const subjectRow = document.createElement("tr");
            subjectRow.innerHTML = `<td colspan="5">${vakken[vak]}</td>`;
            tableElem.appendChild(subjectRow);
            
            const daysRow = document.createElement("tr");
            daysRow.classList.add("days");
            daysRow.innerHTML = `<th></th><th>Maandag</th><th>Woensdag</th><th>Donderdag</th><th>Vrijdag</th>`;
            tableElem.appendChild(daysRow);
        }
        
        const newRow = document.createElement("tr");
        newRow.id = tabel[row];
        
        const td = document.createElement("td");
        newRow.appendChild(td.cloneNode());
        newRow.appendChild(td.cloneNode());
        newRow.appendChild(td.cloneNode());
        newRow.appendChild(td.cloneNode());
        newRow.appendChild(td.cloneNode());

        newRow.children[0].textContent = doc;
        newRow.children[0].title = medewerkers[doc];

        tableElem.appendChild(newRow);
    }

    const keuzes = [eersteKeuzes, tweedeKeuzes, extraKeuzes];

    for (let keuzeLijst in keuzes) {
        for (let dag in keuzes[keuzeLijst]) {
            for (let kz in keuzes[keuzeLijst][dag]) {
                const lokaal = kz;
                const docent = keuzes[keuzeLijst][dag][kz]["person"][0];
                const vak = keuzes[keuzeLijst][dag][kz]["subject"][0];
                const tijd = keuzes[keuzeLijst][dag][kz]["time"][0];

                const dagNaarIndex = {
                    "ma": 1,
                    "wo": 2,
                    "do": 3,
                    "vr": 4
                }

                const targetTr = document.getElementById(`${docent}-${vak}`);
                if (!targetTr) continue;
                const targetTd = targetTr.children[dagNaarIndex[dag]];

                var span;

                if (tijd == "2") {
                    span = document.createElement("span");
                    span.classList.add("tweede");
                    span.textContent = lokaal;
                } else {
                    span = document.createElement("span");
                    span.classList.add("eerste");
                    span.textContent = lokaal;
                }
                
                if (lokaal.length > 4) span.classList.add("long");
                
                if (targetTd.childElementCount !== 0) {
                    const sep = document.createElement("span");
                    sep.classList.add("sep");
                    sep.textContent = " | ";
                
                    targetTd.appendChild(sep);
                }
                
                targetTd.appendChild(span);
            }
        }
    }

}

function updateQuantities() {
    // clear all current values
    document.querySelectorAll(`#vakkenList .quantitySpan`).forEach(span => {
        span.textContent = "0";
        span.parentElement.classList.add("quantityZero");
    })

    const keuzesNu = getKeuzesByTime();

    for (let keuze in keuzesNu) {
        var quantitySpan;
        if (keuze === "Staula") {
            quantitySpan = document.querySelector(`#vakkenList .quantitySpan[data-vak="Staula"]`);
        } else {
            const vak = keuzesNu[keuze]["subject"];
            quantitySpan = document.querySelector(`#vakkenList .quantitySpan[data-vak="${vak}"]`);
        }

        if (!quantitySpan) continue;
        var currentValue = parseInt(quantitySpan.textContent);
        if (!currentValue) currentValue = 0;
        currentValue += 1;
        quantitySpan.textContent = `${currentValue}`;

        quantitySpan.parentElement.classList.remove("quantityZero");
    }
}

function showKeuzeInfo(lokaal, day = actieveDag, moment = actieveMoment) {
    
    clearKeuzeInfo();
    
    const alleKeuzes = getKeuzesByTime(day, moment);
    const keuzesOpMoment = Object.filter(alleKeuzes, (elem, key) => (vakkenChecked[elem["subject"]] && !(key === "Staula")) || (vakkenChecked[key] && (key === "Staula")));
    if (!keuzesOpMoment[lokaal]) return;

    const selectedKeuze = keuzesOpMoment[lokaal];

    if (lokaal == "Staula") {
        document.getElementById("textSpacer1").style.display = "inline";

    } else {
        document.getElementById("textSpacer1").style.display = "inline";
        document.getElementById("textSpacer2").style.display = "inline";
    }

    document.getElementById("roomName").textContent = lokaal;

    if (lokaal != "Staula") document.getElementById("roomSubject").textContent = vakken[selectedKeuze["subject"]];

    document.getElementById("roomTeacher").textContent = medewerkers[selectedKeuze["person"]];
}

function clearKeuzeInfo() {
    document.getElementById("roomName").textContent = "";
    document.getElementById("roomSubject").textContent = "";
    document.getElementById("roomTeacher").textContent = "";
    document.getElementById("textSpacer1").style.display = "none";
    document.getElementById("textSpacer2").style.display = "none";
}

function changeFloor(floor) {
    switch (floor) {
        case -1:
            document.getElementById("jordanMap0").style.display = "block";
            document.getElementById("jordanMap1").style.display = "none";
            document.getElementById("jordanMap2").style.display = "none";
            break;
        case 0:
            document.getElementById("jordanMap0").style.display = "none";
            document.getElementById("jordanMap1").style.display = "block";
            document.getElementById("jordanMap2").style.display = "none";
            break;
        case 1:
            document.getElementById("jordanMap0").style.display = "none";
            document.getElementById("jordanMap1").style.display = "none";
            document.getElementById("jordanMap2").style.display = "block";
            break;
    }

    drawRoomText();
}

function drawRoomText() {
    // clear all text
    document.querySelectorAll('.floorMap').forEach(map => {
        map.querySelectorAll('text').forEach(textElement => textElement.parentNode.removeChild(textElement));
    });

    // draw new text
    const lokaalPaths = document.querySelectorAll('.lokaal, #conciërge, .man, .woman');
    
    lokaalPaths.forEach(room => {
        const bbox = room.getBBox();
        const centerX = bbox.x + bbox.width / 2;
        const centerY = bbox.y + bbox.height / 2;
    
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        if (room.classList.contains("man")) {
            text.textContent = "♂";
        }else if (room.classList.contains("woman")) {
            text.textContent = "♀";
        }else {
            text.textContent = room.id;
        }
        
        text.setAttribute('x', centerX);
        text.setAttribute('y', centerY);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('alignment-baseline', 'middle');
        
        if (room.classList.contains("other")) text.classList.add("other")

        // Manual offsets
        if (room.id == "Mediatheek") {
            text.setAttribute('y', centerY - 37)
        }else if (room.id == "T12" || room.id == "T11" || room.id == "T10" || room.id == "T9" || room.id == "T8") {
            text.setAttribute('x', centerX - 7)
        }
    
        const initialFontSize = 18;
        text.setAttribute('font-size', initialFontSize);
        
        text.style.userSelect = 'none';
        text.style.pointerEvents = 'none';
    
        room.parentNode.appendChild(text);
    
        const roomWidth = bbox.width;
        const roomHeight = bbox.height;
        const textWidth = text.getBBox().width;
        const textHeight = text.getBBox().height;
        
        const margin = 4

        if ((textWidth + margin) > roomWidth || (textHeight + margin) > roomHeight) {
            const scaleWidth = roomWidth / (textWidth + margin);
            const scaleHeight = roomHeight / (textHeight + margin);
            const scaleFactor = Math.min(scaleWidth, scaleHeight);
            let adjustedFontSize = initialFontSize * scaleFactor;
    
            if (adjustedFontSize > initialFontSize) {
                adjustedFontSize = initialFontSize;
            }
    
            text.setAttribute('font-size', adjustedFontSize);
        }
    });
}

async function init() {
    // set actieveMoment and actieveDag
    actieveDag = today();
    setDayButtons();
    setMomentButtons();

    // load vakken
    var response = await fetch(VAKKEN_URI);
    vakken = await response.json();

    const vakkenList = document.getElementById("vakkenList");

    for (let vak in vakken) {
        const labelOuter = document.createElement("label");
        
        const bracketOpen = document.createElement("span");
        bracketOpen.textContent = "[";
        bracketOpen.classList.add("quantityBracket");

        const quantityValue = document.createElement("span");
        quantityValue.classList.add("quantitySpan");
        quantityValue.setAttribute("data-vak", vak);

        const bracketClose = document.createElement("span");
        bracketClose.textContent = "]";
        bracketClose.classList.add("quantityBracket");

        const vakName = document.createElement("span");
        vakName.textContent = vakken[vak];
        vakName.classList.add("vakName");

        const labelInner = document.createElement("label");
        labelInner.classList.add("switch");
        
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = true;
        input.setAttribute("data-vak", vak);
        vakkenChecked[vak] = true;
        input.addEventListener("click", function() {
            vakkenChecked[this.getAttribute("data-vak")] = this.checked ? true : false;
            updateLokalen();
        });
        
        const slider = document.createElement("span");
        slider.classList.add("slider");

        labelInner.appendChild(input);
        labelInner.appendChild(slider);
        labelOuter.appendChild(bracketOpen);
        labelOuter.appendChild(quantityValue);
        labelOuter.appendChild(bracketClose);
        labelOuter.appendChild(vakName);
        labelOuter.appendChild(labelInner);

        vakkenList.appendChild(labelOuter);
    }

    // vakken select buttons
    document.getElementById("selectAllVakken").addEventListener("click", () => {
        for (let vak in vakken) {
            vakkenChecked[vak] = true;
            vakkenList.querySelector(`input[data-vak="${vak}"]`).checked = true;
        }

        updateLokalen();
    });
    document.getElementById("deselectAllVakken").addEventListener("click", () => {
        for (let vak in vakken) {
            vakkenChecked[vak] = false;
            vakkenList.querySelector(`input[data-vak="${vak}"]`).checked = false;
        }

        updateLokalen();
    });

    // load metadata
    response = await fetch(METADATA_URI);
    const metadata = await response.json();
    if (metadata.bron) {
        document.getElementById("pensumSpan").innerHTML = `Pensum ${metadata.pensum} <span style="opacity: 0.67; text-decoration: none; color: var(--mooie-text-color)">(<a href="${metadata.bron}" target="_blank" style="color: var(--mooie-text-color); text-decoration: underline 1px dashed var(--mooie-text-color); ">${metadata.versie}</a>)</span>`;
    } else {
        document.getElementById("pensumSpan").innerHTML = `Pensum ${metadata.pensum} <span style="opacity: 0.67; text-decoration: none; color: var(--mooie-text-color)">(${metadata.versie})</span>`;
    }

    // load medewerkers
    response = await fetch(MEDEWERKERS_URI);
    medewerkers = await response.json();

    // load tabel
    response = await fetch(TABEL_URI);
    tabel = await response.json();

    // load keuzeroosters
    response = await fetch(EERSTE_KEUZE_URI);
    var responseText = await response.text();
    eersteKeuzes = await parseCSV(responseText);

    response = await fetch(TWEEDE_KEUZE_URI);
    responseText = await response.text();
    tweedeKeuzes = await parseCSV(responseText);

    response = await fetch(EXTRA_KEUZE_URI);
    responseText = await response.text();
    extraKeuzes = await parseCSV(responseText);

    updateQuantities();
    updateLokalen();
    drawRoomText();
    updateTabel();
    clearKeuzeInfo();
}

//~ panzoom setup
var element = document.getElementById("movableMap")
const panzoom = Panzoom(element, {
    maxScale: 4,
    minScale: 1,
    contain: 'outside',
    step: 0.5
})
element.parentElement.addEventListener('wheel', panzoom.zoomWithWheel, { passive: false });
if (document.getElementById("resetPanzoom")) {
    document.getElementById("resetPanzoom").addEventListener("click", function() {
        panzoom.reset({ force: true })
    })
}

// stop zooming when trying to scroll in the sidebar
const overlay = document.getElementById("sidebar");
overlay.addEventListener('wheel', (e) => {
  e.stopPropagation();
});


//~ setup buttons
document.getElementById("burgerMenuBtn").addEventListener('click', function() {
    if (sidebar.style.display == "none") {
        sidebar.style.display = "block";
        if (window.innerWidth < MIN_WIDTH) sidebarCancel.style.display = "block";
    }else {
        sidebar.style.display = "none";
        sidebarCancel.style.display = "none";
    }
});
document.getElementById("tableBtn").addEventListener('click', function() {
    const tableView = document.getElementById("table")
    if (tableView.style.display == "none") {
        tableView.style.display = "block";
        document.getElementById("map").classList.remove("full")
        document.getElementById("map").classList.add("small")
    }else {
        tableView.style.display = "none";
        document.getElementById("map").classList.add("full")
        document.getElementById("map").classList.remove("small")
    }
});
document.getElementById("tableBtn2").addEventListener('click', function() {
    const tableView = document.getElementById("table")
    if (tableView.style.display == "none") {
        tableView.style.display = "block";
        document.getElementById("map").classList.remove("full")
        document.getElementById("map").classList.add("small")
    }else {
        tableView.style.display = "none";
        document.getElementById("map").classList.add("full")
        document.getElementById("map").classList.remove("small")
    }
});
document.getElementById("sidebarCancel").addEventListener('click', function() {
    if (sidebar.style.display == "none") {
        sidebar.style.display = "block";
        if (window.innerWidth < MIN_WIDTH) sidebarCancel.style.display = "block";
    }else {
        sidebar.style.display = "none";
        sidebarCancel.style.display = "none";
    }
});
document.getElementById("satelliteBtn").addEventListener("click", function() {
    document.getElementById("satelliteImg").style.display = document.getElementById("satelliteImg").style.display == "none" ? "block" : "none";
});
document.querySelectorAll(".dayBtn").forEach(btn => {
    btn.addEventListener("click", function() {
        actieveDag = btn.id.replace("Btn", "");
        setDayButtons();
        updateLokalen();
        updateQuantities();
        clearKeuzeInfo();
    });
});
document.getElementById("kz-1").addEventListener("click", function() {
    actieveMoment = "1";
    setMomentButtons();
    updateLokalen();
    updateQuantities();
});
document.getElementById("kz-2").addEventListener("click", function() {
    actieveMoment = "2";
    setMomentButtons();
    updateLokalen();
    updateQuantities();
});
document.getElementById("floor0").addEventListener("click", function() {
    changeFloor(-1);
});
document.getElementById("floor1").addEventListener("click", function() {
    changeFloor(0);
});
document.getElementById("floor2").addEventListener("click", function() {
    changeFloor(1);
});
document.querySelectorAll('.lokaal').forEach(lokaal => {
    lokaal.addEventListener("click", function() {
        showKeuzeInfo(this.id);
    });
});

init();