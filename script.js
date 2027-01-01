document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let invoiceItems = [];
  let currentDocType = 'invoice'; // 'invoice' or 'quotation'

  // --- SELECTORS ---
  const docTypeTabs = document.querySelectorAll('.doc-type-selector .tab-btn');
  const formSubtitle = document.getElementById('formSubtitle');
  const btnPrintText = document.getElementById('btnPrintText');
  const btnResetText = document.getElementById('btnResetText');
  const formMetaSectionTitle = document.getElementById('formMetaSectionTitle');
  const formInvoiceNoLabel = document.getElementById('formInvoiceNoLabel');
  const previewDocTitle = document.getElementById('previewDocTitle');
  const previewInvoiceNoLabel = document.getElementById('previewInvoiceNoLabel');

  const formCustomerName = document.getElementById('formCustomerName');
  const formAddress = document.getElementById('formAddress');
  const formPhone = document.getElementById('formPhone');
  const formInvoiceNo = document.getElementById('formInvoiceNo');
  const formDate = document.getElementById('formDate');
  const formServiceProduct = document.getElementById('formServiceProduct');
  const formAmountType = document.getElementById('formAmountType');
  const formGstRate = document.getElementById('formGstRate');

  const itemsListContainer = document.getElementById('itemsListContainer');
  const btnAddItem = document.getElementById('btnAddItem');

  const previewCustomerName = document.getElementById('previewCustomerName');
  const previewAddress = document.getElementById('previewAddress');
  const previewPhone = document.getElementById('previewPhone');
  const previewInvoiceNo = document.getElementById('previewInvoiceNo');
  const previewDate = document.getElementById('previewDate');
  const previewServiceProduct = document.getElementById('previewServiceProduct');
  const previewAmountType = document.getElementById('previewAmountType');

  const tableBody = document.getElementById('tableBody');
  const subTotalCell = document.getElementById('subTotalCell');
  const gstRateLabel = document.getElementById('gstRateLabel');
  const gstAmountCell = document.getElementById('gstAmountCell');
  const totalAmountCell = document.getElementById('totalAmountCell');

  const btnPrint = document.getElementById('btnPrint');
  const btnReset = document.getElementById('btnReset');
  const invoiceBuilderForm = document.getElementById('invoiceBuilderForm');

  // Format Date standard format
  function formatDateString(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }

  // Clear the form and its dynamic line items
  function clearInvoice() {
    invoiceBuilderForm.reset();
    invoiceItems = [];
    renderFormItems();
    updatePreview();
  }

  // Switch between Invoice and Quotation mode
  function switchDocType(docType) {
    currentDocType = docType;

    // Update active class on tab buttons
    docTypeTabs.forEach(tab => {
      if (tab.dataset.docType === docType) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    if (docType === 'invoice') {
      document.title = 'VIP HOME CARE - Invoice Generator';
      formSubtitle.textContent = 'Premium Invoice Template Builder';
      btnPrintText.textContent = 'Print Invoice';
      btnResetText.textContent = 'Clear Invoice';
      formMetaSectionTitle.textContent = 'Invoice Meta Details';
      formInvoiceNoLabel.textContent = 'Invoice No';
      formInvoiceNo.placeholder = 'VHC-XXXX';
      previewDocTitle.textContent = 'INVOICE';
      previewInvoiceNoLabel.textContent = 'Invoice No';
    } else {
      document.title = 'VIP HOME CARE - Quotation Generator';
      formSubtitle.textContent = 'Premium Quotation Template Builder';
      btnPrintText.textContent = 'Print Quotation';
      btnResetText.textContent = 'Clear Quotation';
      formMetaSectionTitle.textContent = 'Quotation Meta Details';
      formInvoiceNoLabel.textContent = 'Quotation No';
      formInvoiceNo.placeholder = 'VHC-QUOTE-XXXX';
      previewDocTitle.textContent = 'QUOTATION';
      previewInvoiceNoLabel.textContent = 'Quotation No';
    }

    updatePreview();
  }

  // Bind tab click events
  docTypeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchDocType(tab.dataset.docType);
    });
  });

  // Render form items editor
  function renderFormItems() {
    itemsListContainer.innerHTML = '';

    if (invoiceItems.length === 0) {
      itemsListContainer.innerHTML = '<p class="empty-items">No items added yet. Click Add Item to get started.</p>';
      return;
    }

    invoiceItems.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'form-item-row';
      row.innerHTML = `
        <input type="text" class="item-desc" aria-label="Description for item ${index + 1}" placeholder="Description" required>
        <input type="number" class="item-qty" aria-label="Quantity for item ${index + 1}" min="1" step="any" placeholder="Qty" required>
        <input type="number" class="item-rate" aria-label="Rate for item ${index + 1}" min="0" step="0.01" placeholder="Rate" required>
        <button type="button" class="btn-icon-del btn-delete-item" aria-label="Remove item ${index + 1}" title="Remove Item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      `;
      ['description', 'qty', 'rate'].forEach((field, position) => {
        const input = row.children[position];
        input.value = item[field];
        input.addEventListener('input', () => {
          item[field] = input.value;
          updatePreview();
        });
      });

      row.querySelector('.btn-delete-item').addEventListener('click', () => {
        invoiceItems.splice(index, 1);
        renderFormItems();
        updatePreview();
        const remainingButtons = itemsListContainer.querySelectorAll('.btn-delete-item');
        (remainingButtons[Math.min(index, remainingButtons.length - 1)] || btnAddItem).focus();
      });
      itemsListContainer.appendChild(row);
    });
  }

  // Update real-time preview sheet values & calculate arithmetic
  function updatePreview() {
    previewCustomerName.textContent = formCustomerName.value;
    previewAddress.textContent = formAddress.value;
    previewPhone.textContent = formPhone.value;
    previewInvoiceNo.textContent = formInvoiceNo.value;
    previewDate.textContent = formatDateString(formDate.value);
    previewServiceProduct.textContent = formServiceProduct.value;
    previewAmountType.textContent = formAmountType.value;

    const hasGstRate = formGstRate.value !== '';
    const gstRateVal = Number(formGstRate.value);
    gstRateLabel.textContent = hasGstRate ? `GST (${gstRateVal}%)` : 'GST (%)';

    tableBody.innerHTML = '';
    let subTotalPaise = 0;
    let hasAmounts = false;
    const minimumRows = 7;

    invoiceItems.forEach((item, index) => {
      const qty = Number(item.qty);
      const rate = Number(item.rate);
      const ratePaise = Math.round(rate * 100);
      const amountPaise = Math.round(qty * ratePaise);
      const validAmount = item.qty !== '' && item.rate !== '' && qty >= 1 && rate >= 0 && Number.isSafeInteger(ratePaise) && Number.isSafeInteger(amountPaise);
      if (validAmount) {
        subTotalPaise += amountPaise;
        hasAmounts = true;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="center">${index + 1}</td>
        <td class="desc-cell"></td>
        <td class="center"></td>
        <td class="right"></td>
        <td class="right"></td>
      `;
      tr.cells[1].textContent = item.description;
      tr.cells[2].textContent = item.qty;
      tr.cells[3].textContent = item.rate === '' ? '' : (ratePaise / 100).toFixed(2);
      tr.cells[4].textContent = validAmount ? (amountPaise / 100).toFixed(2) : '';
      tableBody.appendChild(tr);
    });

    const emptyRowsCount = Math.max(0, minimumRows - invoiceItems.length);
    for (let i = 0; i < emptyRowsCount; i++) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
      `;
      tableBody.appendChild(tr);
    }

    const gstPaise = Math.round(subTotalPaise * gstRateVal / 100);
    const hasTotals = hasAmounts && hasGstRate;

    subTotalCell.textContent = hasAmounts ? (subTotalPaise / 100).toFixed(2) : '';
    gstAmountCell.textContent = hasTotals ? (gstPaise / 100).toFixed(2) : '';
    totalAmountCell.textContent = hasTotals ? ((subTotalPaise + gstPaise) / 100).toFixed(2) : '';
  }

  // Add Row Event
  btnAddItem.addEventListener('click', () => {
    invoiceItems.push({ description: '', qty: '', rate: '' });
    renderFormItems();
    updatePreview();

    const inputs = itemsListContainer.querySelectorAll('.item-desc');
    if (inputs.length > 0) {
      inputs[inputs.length - 1].focus();
    }
  });

  const formInputs = [
    formCustomerName, formAddress, formPhone, formInvoiceNo,
    formDate, formServiceProduct, formAmountType, formGstRate
  ];

  formInputs.forEach(input => {
    input.addEventListener('input', updatePreview);
    input.addEventListener('change', updatePreview);
  });

  // Reset Trigger
  btnReset.addEventListener('click', () => {
    const docTerm = currentDocType === 'invoice' ? 'invoice' : 'quotation';
    if (confirm(`Clear all ${docTerm} fields and line items?`)) {
      clearInvoice();
    }
  });

  // Print Action
  btnPrint.addEventListener('click', () => {
    const docTerm = currentDocType === 'invoice' ? 'invoice' : 'quotation';

    if (!formCustomerName.value.trim()) {
      alert(`Please fill in at least the Customer Name before printing.`);
      formCustomerName.focus();
      return;
    }

    if (invoiceItems.length === 0) {
      alert(`Please add at least one item to ${docTerm} details before printing.`);
      btnAddItem.focus();
      return;
    }

    if (!invoiceBuilderForm.reportValidity()) return;

    const invalidDescription = Array.from(itemsListContainer.querySelectorAll('.item-desc'))
      .find(input => !input.value.trim());
    if (invalidDescription) {
      alert('Please enter a description for every item before printing.');
      invalidDescription.focus();
      return;
    }

    window.print();
  });

  invoiceBuilderForm.addEventListener('submit', event => event.preventDefault());

  // Initialize App
  switchDocType('invoice');
});
