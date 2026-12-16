(function () {
  const data = window.GymBroData;
  const store = window.GymBroStore;
  let state = store.load();

  function showView(view) {
    document.querySelectorAll('.view').forEach((section) => section.classList.toggle('hidden', section.id !== view));
    document.querySelectorAll('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.view === view));
  }

  function renderGyms() {
    const query = document.getElementById('search').value.toLowerCase();
    const city = document.getElementById('city').value;
    const tier = document.getElementById('tier').value;
    const sort = document.getElementById('sort').value;
    let list = data.gyms.filter((gym) =>
      (city === 'All' || gym.city === city) &&
      (state.filters.type === 'All' || gym.type === state.filters.type) &&
      (tier === 'All' || gym.tier === tier) &&
      (state.filters.activity === 'All' || gym.activities.includes(state.filters.activity)) &&
      (!query || `${gym.name} ${gym.area} ${gym.city} ${gym.pin} ${gym.activities.join(' ')}`.toLowerCase().includes(query))
    );
    list.sort((a,b) => sort === 'engagement' ? b.engagement-a.engagement : sort === 'visitors' ? b.visitors-a.visitors : Number(b.rating)-Number(a.rating));
    document.getElementById('gymGrid').innerHTML = list.map((gym) => `
      <article class="gym-card glass"><div class="gym-image"><img src="${gym.image}" alt="${gym.name}">
        <div class="badges"><span class="badge">${gym.type === 'Unisex' ? 'Unisex' : gym.type + ' Only'}</span><span class="badge tier">${gym.tier}</span></div>
        <div class="rating">★ ${gym.rating}</div></div>
        <div class="gym-body"><h3 class="gym-title">${gym.name}</h3><div class="location">${gym.area}, ${gym.city} (${gym.pin})</div>
          <div class="activities">${gym.activities.map((item) => `<span class="activity">${item}</span>`).join('')}</div>
          <div class="metrics"><div class="metric glass-subtle"><div class="metric-label">Open Slots</div><div class="metric-value">${gym.slots}</div></div><div class="metric glass-subtle"><div class="metric-label">Visitors</div><div class="metric-value">${gym.visitors}</div></div><div class="metric glass-subtle"><div class="metric-label">Engagement</div><div class="metric-value green">${gym.engagement}%</div></div></div>
          <div class="ratings">${[['Equipment',4.8],['Cleanliness',4.7],['Trainers',4.5]].map((rating) => `<div class="rating-line"><span>${rating[0]}</span><div class="bar-wrap"><div class="bar"><i style="width:${rating[1]*20}%"></i></div><span class="rating-num">${rating[1].toFixed(1)}</span></div></div>`).join('')}</div>
          <div class="card-footer"><span class="included">${['Lite','Pro'].includes(gym.tier) ? 'Included in your pass' : `Requires ${gym.tier} plan`}</span><button class="dark-btn" data-book="${gym.name}">View Slots</button></div>
        </div></article>`).join('');
  }

  function renderPlans() {
    document.getElementById('plansGrid').innerHTML = data.plans.map((plan,index) => `
      <article class="plan-card ${index === 3 ? 'dark' : 'glass'}"><h3>${plan.name}</h3>
        <div style="font-size:11px;color:${index === 3 ? '#cbd5e1' : '#64748b'}">${plan.tag}</div>
        <div class="plan-price">₹${plan.price}<span style="font-size:10px;color:#94a3b8"> /month</span></div>
        <div style="font-size:10px;color:${index === 3 ? '#fcd34d' : '#047857'}">${plan.tag}</div>
        <ul class="plan-features">${plan.features.map((feature) => `<li>${feature}</li>`).join('')}</ul>
        <button class="${plan.name === state.tier ? 'emerald-btn' : 'dark-btn'} full" data-plan="${plan.name}">${plan.name === state.tier ? 'Current Plan' : 'Switch to ' + plan.name}</button>
      </article>`).join('');
  }

  document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => showView(button.dataset.view)));
  document.querySelectorAll('#typePills [data-type]').forEach((button) => button.addEventListener('click', () => {
    state.filters.type = button.dataset.type;
    document.querySelectorAll('#typePills [data-type]').forEach((item) => item.classList.toggle('active', item === button));
    store.save(state);renderGyms();
  }));
  document.querySelectorAll('[data-activity]').forEach((button) => button.addEventListener('click', () => {
    state.filters.activity = button.dataset.activity;
    document.querySelectorAll('[data-activity]').forEach((item) => item.classList.toggle('active', item === button));
    store.save(state);renderGyms();
  }));
  ['search','city','tier','sort'].forEach((id) => document.getElementById(id).addEventListener(id === 'search' ? 'input' : 'change', renderGyms));
  document.getElementById('plansGrid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-plan]');
    if (!button) return;
    state.tier = button.dataset.plan;
    store.save(state);
    document.getElementById('headerPlan').textContent = `${state.tier} Plan`;
    document.getElementById('passTierName').textContent = `${state.tier} Pass`;
    document.getElementById('priorityPlan').textContent = state.tier;
    document.getElementById('priorityAllowance').textContent = state.tier === 'Lite' ? 'No Priority Pass' : state.tier === 'Pro' ? '2 Priority Passes/mo' : 'Unlimited Priority Pass';
    renderPlans();
  });
  document.getElementById('gymGrid').addEventListener('click', (event) => {
    if (event.target.closest('[data-book]')) showView('pass');
  });
  document.getElementById('priorityToggle').addEventListener('click', () => {
    if (state.tier === 'Lite') {document.getElementById('priorityStatus').textContent = 'Upgrade Needed';return;}
    state.priorityActive = !state.priorityActive;
    store.save(state);
    document.getElementById('priorityStatus').textContent = state.priorityActive ? 'Active' : 'Not Active';
    document.getElementById('priorityToggle').textContent = state.priorityActive ? 'Deactivate' : 'Activate';
  });

  document.getElementById('memberId').addEventListener('change', (event) => {
    state.memberId = event.target.value.trim() || state.memberId;
    store.save(state);
    document.getElementById('passMemberId').textContent = `ID: ${state.memberId}`;
  });
  document.getElementById('headerPlan').textContent = `${state.tier} Plan`;
  document.getElementById('passTierName').textContent = `${state.tier} Pass`;
  document.getElementById('memberId').value = state.memberId;
  renderGyms();
  renderPlans();
})();
