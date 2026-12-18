const searchBox = document.getElementById('search');
const categorySelect = document.getElementById('category');
const officeSelect = document.getElementById('office');
const availabilitySelect = document.getElementById('availability');
const sortSelect = document.getElementById('sort');
const servicesSection = document.querySelector('.services-section');
const serviceList = document.getElementById('service-list');
const resultCount = document.getElementById('result-count');
const loadMessage = document.getElementById('load-message');

let services = [];
let slots = [];

function loadServices() {
    if (typeof SERVICES === 'undefined' || typeof SLOTS === 'undefined') {
        loadMessage.textContent = 'Cannot load service data. Check that data.js is loaded before service_directory.js.';
        return;
    }
    services = SERVICES;
    slots = SLOTS;
    loadMessage.textContent = '';
}

function enterSearch() {
    const word = searchBox.value.trim().toLowerCase();

    // filter: a service must pass ALL of these (AND)
    const result = services.filter(service => {
        const text = (service.title + ' ' + service.description).toLowerCase();

        return text.includes(word) &&
            (categorySelect.value === '' || service.category === categorySelect.value) &&
            (officeSelect.value === '' || service.officeId === officeSelect.value) &&
            (availabilitySelect.value === '' || countFree(service.id) > 0);
    });

    // sort
    result.sort((a, b) => {
        const byTitle = a.title.localeCompare(b.title);

        if (sortSelect.value === 'availability') {
            return countFree(b.id) - countFree(a.id) || byTitle;
        }
        return byTitle;
    });

    // show the cards
    serviceList.innerHTML = '';
    for (const service of result) {
        serviceList.innerHTML += `
            <div class="col-12 col-md-6 col-lg-4">
                <article class="card h-100">
                    <div class="card-body">
                        <h3 class="card-title h5">${service.title}</h3>
                        <p>${service.description}</p>
                        <p>Available Slots: ${countFree(service.id)} / 4</p>
                        <a href="service_details.html?id=${service.id}"
                            class="btn btn-primary">View Details</a>
                    </div>
                </article>
            </div>`;
    }

    resultCount.textContent = 'Showing ' + result.length + ' services';
    servicesSection.classList.remove('d-none');
}

// count the free slots of one service
function countFree(serviceId) {
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem('itt588.queue.v1'));
    } catch (e) {
        saved = null;
    }
    const appointments = saved?.appointments ?? [];
    let free = 0;

    for (const slot of slots) {
        const booked = appointments.filter(a =>
            a.slotId === slot.id && a.status !== 'Cancelled').length;

        if (slot.serviceId === serviceId &&
            slot.capacity - slot.otherReserved - booked > 0) {
            free++;
        }
    }
    return free;
}

function clearFilters() {
    searchBox.value = '';
    categorySelect.value = '';
    officeSelect.value = '';
    availabilitySelect.value = '';
    sortSelect.value = 'title';

    if (!servicesSection.classList.contains('d-none')) {
        enterSearch();
    }
}

document.getElementById('enter-button').addEventListener('click', enterSearch);
document.getElementById('clear-button').addEventListener('click', clearFilters);

// Press Enter in the search box or any filter to run the search
[searchBox, categorySelect, officeSelect, availabilitySelect, sortSelect]
    .forEach(function (field) {
        field.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                enterSearch();
            }
        });
    });

loadServices();