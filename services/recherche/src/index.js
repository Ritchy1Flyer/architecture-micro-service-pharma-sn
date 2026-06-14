import express from 'express';
import { Client } from '@elastic/elasticsearch';
import amqp from 'amqplib';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());

const ES_HOST = process.env.ES_HOST || 'elasticsearch:9200';
const RABBITMQ_URL = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}@${process.env.RABBITMQ_HOST}:5672`;
const JWT_SECRET = process.env.JWT_SECRET;
const INDEX = 'disponibilite';

const esClient = new Client({ node: `http://${ES_HOST}` });

// Middleware JWT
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

// Healthcheck
app.get('/up', (req, res) => res.json({ status: 'ok', service: 'recherche' }));

// Recherche par proximité
app.get('/recherche', authMiddleware, async (req, res) => {
  const { medicament_id, lat, lng, rayon = 10 } = req.query;

  if (!medicament_id || !lat || !lng) {
    return res.status(400).json({ error: 'medicament_id, lat, lng requis' });
  }

  try {
    const result = await esClient.search({
      index: INDEX,
      body: {
        query: {
          bool: {
            must: [
              { term: { medicament_id: parseInt(medicament_id) } },
              { range: { quantite: { gt: 0 } } }
            ],
            filter: {
              geo_distance: {
                distance: `${rayon}km`,
                geo_point: { lat: parseFloat(lat), lon: parseFloat(lng) }
              }
            }
          }
        },
        sort: [
          {
            _geo_distance: {
              geo_point: { lat: parseFloat(lat), lon: parseFloat(lng) },
              order: 'asc',
              unit: 'km'
            }
          }
        ]
      }
    });

    const pharmacies = result.hits.hits.map(hit => ({
      ...hit._source,
      distance_km: hit.sort[0]
    }));

    res.json(pharmacies);
  } catch (err) {
    console.error('Erreur Elasticsearch:', err);
    res.status(500).json({ error: 'Erreur de recherche' });
  }
});

// Consumer RabbitMQ
async function consumeEvents() {
  const conn = await amqp.connect(RABBITMQ_URL);
  const channel = await conn.createChannel();
  const exchange = 'pharma.events';
  const queue = 'recherche.indexation';

  await channel.assertExchange(exchange, 'topic', { durable: true });
  await channel.assertQueue(queue, { durable: true });
  await channel.bindQueue(queue, exchange, 'stock.modifie');
  await channel.bindQueue(queue, exchange, 'pharmacie.maj');

  console.log('[Recherche] En attente d\'événements...');

  channel.consume(queue, async (msg) => {
    const event = JSON.parse(msg.content.toString());
    console.log('[Event]', event.event, event.payload);

    try {
      if (event.event === 'stock.modifie') {
        await indexStock(event.payload);
      } else if (event.event === 'pharmacie.maj') {
        await indexPharmacie(event.payload);
      }
      channel.ack(msg);
    } catch (err) {
      console.error('Erreur indexation:', err);
      channel.nack(msg, false, true);
    }
  });
}

async function indexStock({ pharmacie_id, medicament_id, quantite }) {
  const docId = `${pharmacie_id}_${medicament_id}`;
  await esClient.update({
    index: INDEX,
    id: docId,
    body: {
      doc: { pharmacie_id, medicament_id, quantite, updated_at: new Date() },
      doc_as_upsert: true
    },
    retry_on_conflict: 3
  });
  console.log(`[ES] Stock indexé: ${docId}`);
}

async function indexPharmacie({ pharmacie_id, nom, point }) {
  if (!point) return;

  await esClient.updateByQuery({
    index: INDEX,
    body: {
      script: {
        source: 'ctx._source.nom_pharmacie = params.nom; ctx._source.geo_point = params.geo_point',
        params: { nom, geo_point: { lat: point.lat, lon: point.lng } }
      },
      query: { term: { pharmacie_id } }
    }
  });
  console.log(`[ES] Pharmacie indexée: ${pharmacie_id}`);
}

// Init
async function init() {
  try {
    const exists = await esClient.indices.exists({ index: INDEX });
    if (!exists) {
      await esClient.indices.create({
        index: INDEX,
        body: {
          mappings: {
            properties: {
              pharmacie_id: { type: 'integer' },
              medicament_id: { type: 'integer' },
              quantite: { type: 'integer' },
              nom_pharmacie: { type: 'text' },
              geo_point: { type: 'geo_point' },
              updated_at: { type: 'date' }
            }
          }
        }
      });
      console.log('[ES] Index créé');
    }

    await consumeEvents();
  } catch (err) {
    console.error('Erreur init:', err);
    setTimeout(init, 5000);
  }
}

app.listen(3000, () => {
  console.log('[Recherche] API sur :3000');
  init();
});
