// Script para atribuir claim `admin:true` a um usuário
// Uso: colocar serviceAccountKey.json (do Firebase Console) na mesma pasta
//       e executar: node set-admin.js <UID_DO_USUARIO>

const admin = require('firebase-admin');
const fs = require('fs');

const keyPath = './serviceAccountKey.json';
if(!fs.existsSync(keyPath)){
  console.error('Coloque o arquivo serviceAccountKey.json (credenciais) na pasta e tente novamente.');
  process.exit(1);
}

const serviceAccount = require(keyPath);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

const uid = process.argv[2];
if(!uid){
  console.error('Usage: node set-admin.js <UID>');
  process.exit(1);
}

async function setAdmin(){
  try{
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    console.log('Claim admin definido para', uid);
    process.exit(0);
  }catch(err){
    console.error('Erro ao definir claim:', err);
    process.exit(1);
  }
}

setAdmin();
