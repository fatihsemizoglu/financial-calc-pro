import webpush from 'web-push';

const vapidKeys = webpush.generateVAPIDKeys();

console.log('\n--- NEW VAPID KEYS GENERATED ---');
console.log('PUBLIC KEY:');
console.log(vapidKeys.publicKey);
console.log('\nPRIVATE KEY:');
console.log(vapidKeys.privateKey);
console.log('--------------------------------\n');
console.log('Lütfen bu anahtarları .env dosyanıza ekleyin:');
console.log(`VAPID_PUBLIC_KEY="${vapidKeys.publicKey}"`);
console.log(`VAPID_PRIVATE_KEY="${vapidKeys.privateKey}"`);
console.log('VAPID_SUBJECT="mailto:admin@financialcalcpro.com"');
