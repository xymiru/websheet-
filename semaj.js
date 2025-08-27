
    // Data storage
    let designRequests = JSON.parse(localStorage.getItem('designRequests')) || [];
    let nextRequestId = designRequests.length > 0 ? Math.max(...designRequests.map(r => r.id)) + 1 : 1;

    // Initialize the page
    document.addEventListener('DOMContentLoaded', function() {
      // Check if admin is already logged in
      if(localStorage.getItem('adminLoggedIn') === 'true') {
        document.getElementById('admin-panel').style.display = 'block';
        updateRequestsTable();
      }
      
      // Setup event listeners
      setupEventListeners();
    });

    function setupEventListeners() {
      // Admin login link
      document.getElementById('admin-login').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('login-modal').style.display = 'flex';
      });
      
      // Admin login form
      document.getElementById('admin-login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('admin-username').value;
        const password = document.getElementById('admin-password').value;
        
        if(username === 'websyet' && password === 'semaj') {
          localStorage.setItem('adminLoggedIn', 'true');
          document.getElementById('login-modal').style.display = 'none';
          document.getElementById('admin-panel').style.display = 'block';
          updateRequestsTable();
          showAlert('Login successful', true);
        } else {
          showAlert('Invalid credentials', false);
        }
      });
      
      // Main request form
      document.getElementById('design-request-form').addEventListener('submit', function(e) {
        e.preventDefault();
        submitDesignRequest(
          document.getElementById('name').value,
          document.getElementById('email').value,
          document.getElementById('company').value,
          document.getElementById('template').value,
          document.getElementById('budget').value,
          document.getElementById('description').value
        );
      });
      
      // Quick request form
      document.getElementById('quick-request-form').addEventListener('submit', function(e) {
        e.preventDefault();
        submitDesignRequest(
          document.getElementById('modal-name').value,
          document.getElementById('modal-email').value,
          '',
          document.getElementById('modal-template-name').textContent,
          'Not specified',
          document.getElementById('modal-details').value
        );
        document.getElementById('request-modal').style.display = 'none';
      });
      
      // Close modals when clicking outside
      window.addEventListener('click', function(e) {
        if(e.target === document.getElementById('login-modal')) {
          document.getElementById('login-modal').style.display = 'none';
        }
        if(e.target === document.getElementById('request-modal')) {
          document.getElementById('request-modal').style.display = 'none';
        }
      });
    }

    function openRequestModal(templateName) {
      document.getElementById('modal-template-name').textContent = templateName;
      document.getElementById('request-modal').style.display = 'flex';
    }

    function submitDesignRequest(name, email, company, template, budget, description) {
      const newRequest = {
        id: nextRequestId++,
        name,
        email,
        company,
        template,
        budget,
        description,
        status: 'New',
        date: new Date().toISOString()
      };
      
      designRequests.push(newRequest);
      localStorage.setItem('designRequests', JSON.stringify(designRequests));
      
      // Reset form
      document.getElementById('design-request-form').reset();
      
      showAlert(`Thank you, ${name}! Your request for the ${template} template has been submitted.`, true);
      
      // Update admin panel if visible
      if(document.getElementById('admin-panel').style.display === 'block') {
        updateRequestsTable();
      }
    }

    function updateRequestsTable() {
      const tableBody = document.getElementById('requests-list');
      tableBody.innerHTML = '';
      
      if(designRequests.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6">No requests found</td></tr>';
        return;
      }
      
      designRequests.forEach(request => {
        const row = document.createElement('tr');
        
        // Determine status badge
        let statusClass = 'status-new';
        let statusText = 'New';
        if(request.status === 'In Progress') {
          statusClass = 'status-in-progress';
          statusText = 'In Progress';
        } else if(request.status === 'Completed') {
          statusClass = 'status-completed';
          statusText = 'Completed';
        }
        
        row.innerHTML = `
          <td>${request.id}</td>
          <td>${request.name}</td>
          <td>${request.template}</td>
          <td>${request.budget}</td>
          <td><span class="status-badge ${statusClass}">${statusText}</span></td>
          <td>
            <select onchange="updateRequestStatus(${request.id}, this.value)" style="padding: 0.5rem; border-radius: 4px; border: 1px solid #ddd; margin-right: 0.5rem;">
              <option value="New" ${request.status === 'New' ? 'selected' : ''}>New</option>
              <option value="In Progress" ${request.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Completed" ${request.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
            <button onclick="deleteRequest(${request.id})" style="padding: 0.5rem 1rem; background-color: var(--accent); color: white; border: none; border-radius: 4px; cursor: pointer;">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        `;
        tableBody.appendChild(row);
      });
    }

    function updateRequestStatus(requestId, newStatus) {
      const request = designRequests.find(r => r.id === requestId);
      if(request) {
        request.status = newStatus;
        localStorage.setItem('designRequests', JSON.stringify(designRequests));
        showAlert(`Request #${requestId} status updated to ${newStatus}`, true);
      }
    }

    function deleteRequest(requestId) {
      if(confirm('Are you sure you want to delete this request?')) {
        designRequests = designRequests.filter(r => r.id !== requestId);
        localStorage.setItem('designRequests', JSON.stringify(designRequests));
        updateRequestsTable();
        showAlert('Request deleted successfully', true);
      }
    }

    function logoutAdmin() {
      localStorage.removeItem('adminLoggedIn');
      location.reload();
    }

    function showAlert(message, isSuccess) {
      const alertDiv = document.createElement('div');
      alertDiv.textContent = message;
      alertDiv.style.position = 'fixed';
      alertDiv.style.top = '20px';
      alertDiv.style.right = '20px';
      alertDiv.style.padding = '1rem 1.5rem';
      alertDiv.style.backgroundColor = isSuccess ? 'var(--success)' : 'var(--accent)';
      alertDiv.style.color = 'white';
      alertDiv.style.borderRadius = '4px';
      alertDiv.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
      alertDiv.style.zIndex = '2000';
      alertDiv.style.animation = 'fadeIn 0.3s ease';
      
      document.body.appendChild(alertDiv);
      
      setTimeout(() => {
        alertDiv.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
      }, 3000);
    }
