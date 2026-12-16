window.GymBroStore = {
  key: 'gym-bro-state',
  defaults: {tier:'Pro',memberId:'GYMBRO-4829',priorityActive:false,filters:{type:'All',activity:'All'},bookings:[]},
  load() {
    try {return {...this.defaults, ...JSON.parse(localStorage.getItem(this.key) || '{}')};}
    catch {return {...this.defaults};}
  },
  save(state) {localStorage.setItem(this.key, JSON.stringify(state));}
};
