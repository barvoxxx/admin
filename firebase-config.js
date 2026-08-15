/*
  Cole aqui sua configuração do Firebase (substitua os valores abaixo)
  Exemplo:
  const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "..." };
*/
const firebaseConfig = {
  apiKey: "AIzaSyAs9QvVc-eTW8nwV86zybJ4ZkTjbKqel-8",
  authDomain: "agendamentobarb.firebaseapp.com",
  projectId: "agendamentobarb",
  storageBucket: "agendamentobarb.firebasestorage.app",
  messagingSenderId: "499772064642",
  appId: "1:499772064642:web:737acc6aa9cc0a7087059b"
};
if(Object.keys(firebaseConfig).length===0) console.warn('firebase-config.js: preencha firebaseConfig antes de usar.');
if(window.firebase){
  firebase.initializeApp(firebaseConfig);
  window.db = firebase.firestore();
}
