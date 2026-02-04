// index.js - 100% FIXED & TESTED (Edit + Print + Delete sab chal rahe hain)

document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeToggle) themeToggle.innerHTML = theme === 'light' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  }

  setTheme(localStorage.getItem('theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // FORM PAGE - Confirm Ticket
  const bookingForm = document.getElementById('booking-form');
  const successMessage = document.getElementById('success-message');

  if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
      e.preventDefault();

      if (!bookingForm.checkValidity()) {
        alert('Please fill all required fields correctly.');
        return;
      }

      const ticket = {
        id: 'T' + Date.now().toString().slice(-8),
        firstName: document.getElementById('firstName')?.value.trim() || '',
        lastName: document.getElementById('lastName')?.value.trim() || '',
        phone: document.getElementById('phone')?.value.trim() || '',
        cnic: document.getElementById('cnic')?.value.trim() || '',
        age: document.getElementById('age')?.value || '',
        gender: document.getElementById('gender')?.value || '',
        oneWay: document.getElementById('oneWay')?.checked || false,
        tripType: document.getElementById('tripType')?.value || 'One-way',
        classType: document.getElementById('classType')?.value || '',
        price: document.getElementById('price')?.value || '0',
        seat: document.getElementById('seat')?.value.trim() || '',
        departDate: document.getElementById('departDate')?.value || '',
        flightNumber: document.getElementById('flightNumber')?.value.trim() || '',
        from: document.getElementById('from')?.value.trim() || '',
        to: document.getElementById('to')?.value.trim() || '',
        arrivalDate: document.getElementById('arrivalDate')?.value || '',
        returnFlight: document.getElementById('returnFlight')?.value.trim() || '',
        status: 'Booked',
        createdAt: new Date().toISOString()
      };

      let tickets = JSON.parse(localStorage.getItem('tickets')) || [];
      tickets.push(ticket);
      localStorage.setItem('tickets', JSON.stringify(tickets));

      bookingForm.classList.add('hidden');
      successMessage?.classList.remove('hidden');
    });
  }

  // DASHBOARD PAGE
  const isDashboard = document.getElementById('dashboard-stats');

  if (isDashboard) {
    const hamburger       = document.getElementById('hamburger');
    const sidebar         = document.querySelector('.sidebar');
    const userName        = document.getElementById('user-name');
    const logoutBtn       = document.getElementById('logout-btn');
    const searchInput     = document.getElementById('search-input');
    const tableBody       = document.getElementById('history-table-body');
    const dashboardStats  = document.getElementById('dashboard-stats');
    const exportCsvBtn    = document.getElementById('export-csv');
    const clearAllBtn     = document.getElementById('clear-all');
    const modal           = document.getElementById('print-modal');
    const printContent    = document.getElementById('print-content');
    const qrCodeDiv       = document.getElementById('qr-code');
    const issueDate       = document.getElementById('issue-date');
    const closeModalBtn   = document.querySelector('.close-modal');
    const downloadPdfBtn  = document.getElementById('download-pdf');
    const tabBtns         = document.querySelectorAll('.tab-btn');
    const filterBtns      = document.querySelectorAll('.filter-btn');
    const editModal       = document.getElementById('edit-modal');
    const editForm        = document.getElementById('edit-ticket-form');
    const closeEditModalBtn = document.querySelector('.close-edit-modal');
    const closeEditModalBtn2 = document.querySelector('.close-edit-modal-btn');

    let tickets     = JSON.parse(localStorage.getItem('tickets')) || [];
    let activeTab   = 'all';
    let activeStatus = 'all';

    // Sidebar Toggle
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const toggleSidebar = (open) => {
      if (open) {
        sidebar?.classList.add('open');
        sidebarOverlay?.classList.add('active');
        if (hamburger && window.innerWidth <= 768) {
          hamburger.style.display = 'none';
        }
      } else {
        sidebar?.classList.remove('open');
        sidebarOverlay?.classList.remove('active');
        if (hamburger && window.innerWidth <= 768) {
          hamburger.style.display = 'block';
        }
      }
    };
    
    if (hamburger && sidebar) {
      hamburger.addEventListener('click', () => {
        const isOpen = sidebar.classList.contains('open');
        toggleSidebar(!isOpen);
      });
    }
    
    // Sidebar Close Button
    const sidebarClose = document.getElementById('sidebar-close');
    if (sidebarClose) {
      sidebarClose.addEventListener('click', () => {
        toggleSidebar(false);
      });
    }
    
    // Close sidebar when clicking overlay (mobile)
    if (sidebarOverlay) {
      sidebarOverlay.addEventListener('click', () => {
        toggleSidebar(false);
      });
    }

    // User Name
    if (userName) userName.textContent = localStorage.getItem('currentUser') || 'Guest';

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
      });
    }

    function saveTickets() {
      localStorage.setItem('tickets', JSON.stringify(tickets));
    }

    function getFilteredTickets(search = '') {
      let filtered = tickets;

      if (activeTab === 'upcoming') filtered = filtered.filter(t => new Date(t.departDate || t.date) > new Date());
      if (activeTab === 'past') filtered = filtered.filter(t => new Date(t.departDate || t.date) <= new Date());

      if (activeStatus !== 'all') filtered = filtered.filter(t => t.status === activeStatus);

      if (search.trim()) {
        const lower = search.toLowerCase();
        filtered = filtered.filter(t =>
          (t.firstName + ' ' + t.lastName).toLowerCase().includes(lower) ||
          (t.cnic || '').includes(lower) ||
          (t.phone || '').includes(lower) ||
          (t.seat || '').toLowerCase().includes(lower) ||
          (t.from || '').toLowerCase().includes(lower) ||
          (t.to || '').toLowerCase().includes(lower) ||
          (t.status || '').toLowerCase().includes(lower)
        );
      }

      return filtered;
    }

    // Sirf ye part replace kar dena (baaki code same rakho)

function renderTickets(searchTerm = '') {
  if (!tableBody) return;

  tableBody.innerHTML = '';

  const filtered = getFilteredTickets(searchTerm);

  filtered.forEach(ticket => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Ticket ID">
        <div class="id-cell">
          <span class="ticket-id">${ticket.id}</span>
          <button class="btn-copy" data-id="${ticket.id}" title="Copy ID"><i class="fas fa-copy"></i></button>
        </div>
      </td>
      <td data-label="Name">${ticket.firstName} ${ticket.lastName}</td>
      <td data-label="CNIC">${ticket.cnic || 'N/A'}</td>
      <td data-label="Phone">${ticket.phone}</td>
      <td data-label="Age/Gender">${ticket.age || '?'} / ${ticket.gender || '?'}</td>
      <td data-label="Trip Type">${ticket.oneWay ? 'One Way' : 'Round Trip'}</td>
      <td data-label="Class">${ticket.classType}</td>
      <td data-label="Price">${ticket.price ? 'PKR ' + Number(ticket.price).toLocaleString('en-PK') : 'N/A'}</td>
      <td data-label="Seat">${ticket.seat || 'N/A'}</td>
      <td data-label="Date">${ticket.departDate || ticket.date || 'N/A'}</td>
      <td data-label="Route">${ticket.from} → ${ticket.to}</td>
      <td data-label="Status">
        <span class="status-badge status-${(ticket.status || 'Booked').toLowerCase()}">
          <i class="fas fa-${ticket.status === 'Booked' ? 'clock' : ticket.status === 'Confirmed' ? 'check-circle' : 'times-circle'}"></i>
          ${ticket.status || 'Booked'}
        </span>
      </td>
      <td data-label="Actions">
        <div class="action-btns">
          <button class="btn-edit" data-id="${ticket.id}" title="Edit Ticket"><i class="fas fa-edit"></i></button>
          <button class="btn-delete" data-id="${ticket.id}" title="Delete Ticket"><i class="fas fa-trash"></i></button>
          <button class="btn-print" data-id="${ticket.id}" title="Print Boarding Pass"><i class="fas fa-print"></i></button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

// Event Delegation - Sirf EK BAAR lagao (bahar rakho)
if (tableBody) {
  tableBody.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const ticketId = btn.dataset.id;
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    if (btn.classList.contains('btn-copy')) {
      navigator.clipboard.writeText(ticket.id).then(() => alert('Ticket ID copied!'));
    }

    if (btn.classList.contains('btn-edit')) {
      showEditModal(ticket);
    }

    if (btn.classList.contains('btn-delete')) {
      if (confirm(`Delete ticket ${ticket.id}?`)) {
        tickets = tickets.filter(t => t.id !== ticket.id);
        saveTickets();
        renderTickets(searchInput.value);
        updateStats();
        alert('Ticket deleted!');
      }
    }

    if (btn.classList.contains('btn-print')) {
      showPrint(ticket);
    }
  });
}

// Edit Modal Function
function showEditModal(ticket) {
  if (!editModal || !editForm) {
    console.error('Edit modal or form missing!');
    return;
  }

  // Populate form with ticket data
  document.getElementById('edit-firstName').value = ticket.firstName || '';
  document.getElementById('edit-lastName').value = ticket.lastName || '';
  document.getElementById('edit-phone').value = ticket.phone || '';
  document.getElementById('edit-cnic').value = ticket.cnic || '';
  document.getElementById('edit-age').value = ticket.age || '';
  document.getElementById('edit-gender').value = ticket.gender || '';
  document.getElementById('edit-tripType').value = ticket.tripType || (ticket.oneWay ? 'One-way' : 'Round-trip');
  document.getElementById('edit-classType').value = ticket.classType || '';
  document.getElementById('edit-price').value = ticket.price || '';
  document.getElementById('edit-seat').value = ticket.seat || '';
  document.getElementById('edit-departDate').value = ticket.departDate || '';
  document.getElementById('edit-flightNumber').value = ticket.flightNumber || '';
  document.getElementById('edit-from').value = ticket.from || '';
  document.getElementById('edit-to').value = ticket.to || '';
  document.getElementById('edit-arrivalDate').value = ticket.arrivalDate || '';
  document.getElementById('edit-status').value = ticket.status || 'Booked';

  // Store current ticket ID for update
  editForm.dataset.ticketId = ticket.id;

  editModal.classList.remove('hidden');
  editModal.style.display = 'flex';
}

// Boarding Pass Function (QR short to avoid overflow)
function showPrint(ticket) {
  const printTicket = document.getElementById('print-ticket');
  if (!printTicket || !modal) {
    console.error('Print modal or ticket container missing!');
    return;
  }

  printTicket.innerHTML = `
    <div class="boarding-pass-container">
      <div class="bp-header">
        <div class="bp-logo">
          <i class="fas fa-plane-departure"></i>
          <span>Business Way Airlines</span>
        </div>
        <div class="bp-title">Boarding Pass</div>
      </div>

      <div class="bp-grid">
        <div class="bp-field">
          <strong>Passenger Name</strong>
          <p>${ticket.firstName} ${ticket.lastName}</p>
        </div>
        <div class="bp-field">
          <strong>Ticket ID</strong>
          <p>${ticket.id}</p>
        </div>
        <div class="bp-field">
          <strong>Route</strong>
          <p>${ticket.from} → ${ticket.to}</p>
        </div>
        <div class="bp-field">
          <strong>Date</strong>
          <p>${ticket.departDate || 'N/A'}</p>
        </div>
        <div class="bp-field">
          <strong>Class</strong>
          <p>${ticket.classType}</p>
        </div>
        <div class="bp-field">
          <strong>Seat</strong>
          <p>${ticket.seat || 'N/A'}</p>
        </div>
        <div class="bp-field">
          <strong>Price</strong>
          <p>PKR ${ticket.price ? Number(ticket.price).toLocaleString('en-PK') : 'N/A'}</p>
        </div>
        <div class="bp-field">
          <strong>Status</strong>
          <p style="color:#2ecc71;font-weight:bold;">${ticket.status || 'Booked'}</p>
        </div>
      </div>

      <div class="bp-qr">
        <div id="qr-code-inner"></div>
      </div>

      <div class="bp-footer">
        <p>Thank you for choosing Business Way Airlines</p>
        <p>Issued on ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
      </div>
    </div>
  `;

  // QR Code (sirf ID - no overflow)
  const qrInner = document.getElementById('qr-code-inner');
  if (qrInner) {
    qrInner.innerHTML = '';
    try {
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrInner, {
          text: ticket.id,
          width: 140,
          height: 140,
          colorDark: "#000000",
          colorLight: "#ffffff"
        });
      } else {
        qrInner.innerHTML = '<p style="text-align:center;padding:20px;">QR Code library not loaded</p>';
      }
    } catch (error) {
      console.error('QR Code generation error:', error);
      qrInner.innerHTML = '<p style="text-align:center;padding:20px;">QR Code generation failed</p>';
    }
  }

  modal.classList.remove('hidden');
  modal.style.display = 'flex';
}
    function updateStats() {
      const total = tickets.length;
      const booked = tickets.filter(t => t.status === 'Booked').length;
      const confirmed = tickets.filter(t => t.status === 'Confirmed').length;
      const cancelled = tickets.filter(t => t.status === 'Cancelled').length;
      const totalSpent = tickets.reduce((sum, t) => sum + Number(t.price || 0), 0).toLocaleString('en-PK', { minimumFractionDigits: 2 });

      dashboardStats.innerHTML = `
        <div class="stat-card"><h3>${total}</h3><p>Total Tickets</p></div>
        <div class="stat-card"><h3>${booked}</h3><p>Booked</p></div>
        <div class="stat-card"><h3>${confirmed}</h3><p>Confirmed</p></div>
        <div class="stat-card"><h3>${cancelled}</h3><p>Cancelled</p></div>
        <div class="stat-card"><h3>PKR ${totalSpent}</h3><p>Total Spent</p></div>
      `;
    }

    // Event Listeners
    if (searchInput) searchInput.addEventListener('input', e => renderTickets(e.target.value));

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        if (tickets.length === 0) return alert('No tickets');
        const csv = [
          ['ID','First Name','Last Name','Phone','CNIC','Age','Gender','Trip Type','Class','Price','Seat','Date','From','To','Status'],
          ...tickets.map(t => [
            t.id,
            t.firstName,
            t.lastName,
            t.phone,
            t.cnic || 'N/A',
            t.age || '?',
            t.gender || '?',
            t.oneWay ? 'One Way' : 'Round Trip',
            t.classType,
            t.price || '0',
            t.seat || 'N/A',
            t.departDate || t.date || 'N/A',
            t.from,
            t.to,
            t.status || 'Booked'
          ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], {type: 'text/csv'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tickets.csv';
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        if (confirm('Clear ALL tickets?')) {
          tickets = [];
          saveTickets();
          renderTickets();
          updateStats();
          alert('Cleared');
        }
      });
    }

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.dataset.tab;
        renderTickets(searchInput.value);
      });
    });

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeStatus = btn.dataset.status;
        renderTickets(searchInput.value);
      });
    });

    // Edit Form Submit Handler
    if (editForm) {
      editForm.addEventListener('submit', e => {
        e.preventDefault();
        const ticketId = editForm.dataset.ticketId;
        if (!ticketId) return;

        const ticketIndex = tickets.findIndex(t => t.id === ticketId);
        if (ticketIndex === -1) return;

        // Update ticket data
        tickets[ticketIndex] = {
          ...tickets[ticketIndex],
          firstName: document.getElementById('edit-firstName').value.trim(),
          lastName: document.getElementById('edit-lastName').value.trim(),
          phone: document.getElementById('edit-phone').value.trim(),
          cnic: document.getElementById('edit-cnic').value.trim(),
          age: document.getElementById('edit-age').value,
          gender: document.getElementById('edit-gender').value,
          tripType: document.getElementById('edit-tripType').value,
          oneWay: document.getElementById('edit-tripType').value === 'One-way',
          classType: document.getElementById('edit-classType').value,
          price: document.getElementById('edit-price').value,
          seat: document.getElementById('edit-seat').value.trim(),
          departDate: document.getElementById('edit-departDate').value,
          flightNumber: document.getElementById('edit-flightNumber').value.trim(),
          from: document.getElementById('edit-from').value.trim(),
          to: document.getElementById('edit-to').value.trim(),
          arrivalDate: document.getElementById('edit-arrivalDate').value,
          status: document.getElementById('edit-status').value
        };

        saveTickets();
        renderTickets(searchInput.value);
        updateStats();
        editModal.classList.add('hidden');
        editModal.style.display = 'none';
        alert('Ticket updated successfully!');
      });
    }

    // Close Edit Modal
    const closeEditModal = () => {
      if (editModal) {
        editModal.classList.add('hidden');
        editModal.style.display = 'none';
      }
    };
    if (closeEditModalBtn) {
      closeEditModalBtn.addEventListener('click', closeEditModal);
    }
    if (closeEditModalBtn2) {
      closeEditModalBtn2.addEventListener('click', closeEditModal);
    }
    if (editModal) {
      editModal.addEventListener('click', e => {
        if (e.target === editModal) closeEditModal();
      });
    }

    // Close Print Modal
    const closePrintModal = () => {
      if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
      }
    };
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closePrintModal);
    }
    if (modal) {
      modal.addEventListener('click', e => {
        if (e.target === modal) closePrintModal();
      });
    }

    if (downloadPdfBtn) {
      downloadPdfBtn.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.text('Boarding Pass', 105, 20, { align: 'center' });
        doc.save('boarding-pass.pdf');
      });
    }

    // Initial Render
    renderTickets();
    updateStats();
  }
});