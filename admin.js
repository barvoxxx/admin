// Admin JS: salva disponibilidade, lista agendamentos e registra financeiro
const auth = window.firebase && firebase.auth && firebase.auth();
const db = window.db || (window.firebase && firebase.firestore());

const priceEl = document.getElementById('price');
const startEl = document.getElementById('startTime');
const endEl = document.getElementById('endTime');
const saveBtn = document.getElementById('saveSettings');
const bookingList = document.getElementById('bookingList');
const totalValue = document.getElementById('totalValue');
const financeList = document.getElementById('financeList');

const adminEmail = document.getElementById('adminEmail');
const adminPass = document.getElementById('adminPass');
const btnLogin = document.getElementById('btnLogin');
const btnLogout = document.getElementById('btnLogout');
const authStatus = document.getElementById('authStatus');

let isAdmin = false;

const settingsSection = document.getElementById('settings');
const bookingsSection = document.getElementById('bookings');
const financeSection = document.getElementById('finance');

// esconder seções sensíveis até autenticar
if(settingsSection) settingsSection.style.display = 'none';
if(bookingsSection) bookingsSection.style.display = 'none';
if(financeSection) financeSection.style.display = 'none';

async function loadSettings(){
  const doc = await db.collection('settings').doc('main').get();
  if(doc.exists){
    const data = doc.data();
    priceEl.value = data.price || '';
    startEl.value = data.startTime || '09:00';
    endEl.value = data.endTime || '18:00';
    const days = data.days || [];
    document.querySelectorAll('#days input[type=checkbox]').forEach(cb=>{
      cb.checked = days.includes(Number(cb.value));
    })
  }
}

saveBtn.addEventListener('click', async ()=>{
  if(!isAdmin){ alert('Ação permitida apenas para admin'); return; }
  const days = Array.from(document.querySelectorAll('#days input:checked')).map(i=>Number(i.value));
  await db.collection('settings').doc('main').set({
    days, startTime: startEl.value, endTime: endEl.value, price: Number(priceEl.value || 0)
  });
  alert('Configurações salvas');
});

function renderBooking(b){
  const li = document.createElement('li');
  li.innerHTML = `<strong>${b.name}</strong> — ${b.phone} — ${b.date} ${b.time} — <em>${b.status}</em>`;
  const accept = document.createElement('button'); accept.textContent='Aceitar';
  const deny = document.createElement('button'); deny.textContent='Negar';
  const done = document.createElement('button'); done.textContent='Concluir';
  accept.onclick = ()=>updateBooking(b.id,'accepted');
  deny.onclick = ()=>updateBooking(b.id,'denied');
  done.onclick = ()=>completeBooking(b.id,b);
  li.appendChild(accept); li.appendChild(deny); li.appendChild(done);
  return li;
}

async function updateBooking(id,status){
  await db.collection('bookings').doc(id).update({status});
}

async function completeBooking(id, booking){
  await db.collection('bookings').doc(id).update({status:'completed'});
  const settings = (await db.collection('settings').doc('main').get()).data() || {};
  const amount = settings.price || booking.amount || 0;
  await db.collection('finance').add({bookingId:id, amount, date: new Date().toISOString()});
}

function listenBookings(){
  db.collection('bookings').orderBy('createdAt','desc').onSnapshot(snap=>{
    bookingList.innerHTML='';
    snap.forEach(d=>{
      const b = d.data(); b.id = d.id;
      bookingList.appendChild(renderBooking(b));
    })
  })
}

function listenFinance(){
  db.collection('finance').orderBy('date','desc').onSnapshot(snap=>{
    financeList.innerHTML='';
    let total = 0;
    snap.forEach(d=>{
      const f = d.data();
      total += Number(f.amount || 0);
      const li = document.createElement('li');
      li.textContent = `${f.date} — R$ ${Number(f.amount).toFixed(2)}`;
      financeList.appendChild(li);
    })
    totalValue.textContent = total.toFixed(2);
  })
}

// NÃO carregar dados antes da autenticação do admin

// --- Autenticação ---
btnLogin && btnLogin.addEventListener('click', async ()=>{
  const email = adminEmail.value; const pass = adminPass.value;
  try{
    await firebase.auth().signInWithEmailAndPassword(email, pass);
  }catch(e){ authStatus.textContent = 'Erro ao entrar: '+e.message }
});

btnLogout && btnLogout.addEventListener('click', ()=>{
  firebase.auth().signOut();
});

firebase.auth().onAuthStateChanged(async user=>{
  if(!user){
    authStatus.textContent = 'Não autenticado';
    btnLogout.style.display='none';
    btnLogin.style.display='inline-block';
    isAdmin = false;
    // esconder seções sensíveis
    if(settingsSection) settingsSection.style.display = 'none';
    if(bookingsSection) bookingsSection.style.display = 'none';
    if(financeSection) financeSection.style.display = 'none';
    return;
  }
  const token = await user.getIdTokenResult(true);
  isAdmin = token.claims && token.claims.admin === true;
  authStatus.textContent = isAdmin ? ('Autenticado como admin: '+user.email) : ('Autenticado (sem permissão admin): '+user.email);
  if(isAdmin){
    btnLogout.style.display='inline-block';
    btnLogin.style.display='none';
    // mostrar seções sensíveis
    if(settingsSection) settingsSection.style.display = '';
    if(bookingsSection) bookingsSection.style.display = '';
    if(financeSection) financeSection.style.display = '';
    // carregar dados que exigem permissão
    await loadSettings();
    listenBookings();
    listenFinance();
  }
});
