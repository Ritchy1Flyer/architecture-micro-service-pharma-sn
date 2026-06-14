import express from 'express';
import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());

const RABBITMQ_URL = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}@${process.env.RABBITMQ_HOST}:5672`;
const JWT_SECRET = process.env.JWT_SECRET;

const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: process.env.SMTP_PORT || 1025,
  secure: false
});

const twilioClient = process.env.TWILIO_SID && process.env.TWILIO_TOKEN
  ? twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN)
  : null;

// Base de données en mémoire pour les alertes (à remplacer par PostgreSQL en prod)
const alertes = new Map(); // patient_id -> [{ medicament_id, lat, lng, rayon }]

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token requis' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalide' });
  }
};

app.get('/up', (req, res) => res.json({ status: 'ok', service: 'notifications' }));

// Gestion des alertes
app.post('/alertes', authMiddleware, (req, res) => {
  const { medicament_id, lat, lng, rayon = 10 } = req.body;
  const patient_id = req.user.sub;

  if (!medicament_id || !lat || !lng) {
    return res.status(400).json({ error: 'medicament_id, lat, lng requis' });
  }

  const userAlertes = alertes.get(patient_id) || [];
  userAlertes.push({ medicament_id, lat, lng, rayon });
  alertes.set(patient_id, userAlertes);

  res.json({ message: 'Alerte créée', alerte: { medicament_id, lat, lng, rayon } });
});

app.get('/alertes', authMiddleware, (req, res) => {
  const patient_id = req.user.sub;
  const userAlertes = alertes.get(patient_id) || [];
  res.json(userAlertes);
});

app.delete('/alertes/:medicament_id', authMiddleware, (req, res) => {
  const patient_id = req.user.sub;
  const medicament_id = parseInt(req.params.medicament_id);
  const userAlertes = alertes.get(patient_id) || [];
  const filtered = userAlertes.filter(a => a.medicament_id !== medicament_id);
  alertes.set(patient_id, filtered);
  res.json({ message: 'Alerte supprimée' });
});

// Consumer RabbitMQ
async function consumeEvents() {
  const conn = await amqp.connect(RABBITMQ_URL);
  const channel = await conn.createChannel();
  const exchange = 'pharma.events';
  const queue = 'notifications.alertes';

  await channel.assertExchange(exchange, 'topic', { durable: true });
  await channel.assertQueue(queue, { durable: true });
  await channel.bindQueue(queue, exchange, 'stock.modifie');

  console.log('[Notifications] En attente d\'événements...');

  channel.consume(queue, async (msg) => {
    const event = JSON.parse(msg.content.toString());
    console.log('[Event]', event.event, event.payload);

    try {
      if (event.event === 'stock.modifie' && event.payload.quantite > 0) {
        await checkAndNotify(event.payload);
      }
      channel.ack(msg);
    } catch (err) {
      console.error('Erreur notification:', err);
      channel.nack(msg, false, true);
    }
  });
}

async function checkAndNotify({ pharmacie_id, medicament_id, quantite }) {
  console.log(`[Check] Stock disponible: pharmacie ${pharmacie_id}, médicament ${medicament_id}`);

  // Trouver patients ayant une alerte pour ce médicament
  for (const [patient_id, userAlertes] of alertes) {
    for (const alerte of userAlertes) {
      if (alerte.medicament_id === medicament_id) {
        await sendNotification(patient_id, {
          pharmacie_id,
          medicament_id,
          quantite,
          ...alerte
        });
      }
    }
  }
}

async function sendNotification(patient_id, { pharmacie_id, medicament_id, quantite }) {
  // Email (simulé)
  try {
    await emailTransporter.sendMail({
      from: 'noreply@pharmasn.com',
      to: `patient_${patient_id}@example.com`, // À remplacer par vraie adresse
      subject: 'Médicament disponible !',
      text: `Le médicament ${medicament_id} est disponible à la pharmacie ${pharmacie_id} (quantité: ${quantite}).`
    });
    console.log(`[Email] Envoyé à patient ${patient_id}`);
  } catch (err) {
    console.error('[Email] Erreur:', err.message);
  }

  // SMS (si Twilio configuré)
  if (twilioClient) {
    try {
      await twilioClient.messages.create({
        body: `PharmaSN: médicament ${medicament_id} dispo pharmacie ${pharmacie_id}`,
        from: process.env.TWILIO_FROM,
        to: `+221_patient_${patient_id}` // À remplacer par vrai numéro
      });
      console.log(`[SMS] Envoyé à patient ${patient_id}`);
    } catch (err) {
      console.error('[SMS] Erreur:', err.message);
    }
  }
}

app.listen(3000, () => {
  console.log('[Notifications] API sur :3000');
  consumeEvents();
});
