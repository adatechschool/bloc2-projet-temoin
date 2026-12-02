import type { RequestHandler } from 'express';
import client from 'prom-client';
import type { Message, ModeleLangage } from '../ia/modele.js';

/**
 * Métriques au format Prometheus, exposées sur /metriques.
 * Prometheus vient les lire toutes les 15 secondes ; Grafana les affiche.
 */
export class Metriques {
  readonly registre = new client.Registry();

  readonly requetes = new client.Counter({
    name: 'http_requetes_total',
    help: 'Requêtes HTTP reçues, par méthode, route et code de réponse',
    labelNames: ['methode', 'route', 'code'],
    registers: [this.registre],
  });

  readonly dureeRequetes = new client.Histogram({
    name: 'http_duree_secondes',
    help: 'Durée de traitement des requêtes HTTP',
    labelNames: ['methode', 'route'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [this.registre],
  });

  readonly appelsIA = new client.Counter({
    name: 'ia_appels_total',
    help: 'Appels au modèle de langage, par résultat (succes ou erreur)',
    labelNames: ['resultat'],
    registers: [this.registre],
  });

  readonly dureeIA = new client.Histogram({
    name: 'ia_duree_secondes',
    help: 'Durée des appels au modèle de langage',
    buckets: [0.5, 1, 2, 5, 10, 30, 60],
    registers: [this.registre],
  });

  readonly jetonsIA = new client.Counter({
    name: 'ia_jetons_total',
    help: 'Jetons (tokens) consommés, en entrée et en sortie : la base du calcul du coût',
    labelNames: ['sens'],
    registers: [this.registre],
  });

  constructor() {
    client.collectDefaultMetrics({ register: this.registre }); // mémoire, CPU, boucle d'événements
  }

  /** Middleware : mesure chaque requête. */
  mesurer: RequestHandler = (req, res, next) => {
    const fin = this.dureeRequetes.startTimer();
    res.on('finish', () => {
      // On utilise le modèle de route (/ateliers/:id), pas l'URL réelle (/ateliers/42) :
      // sinon chaque identifiant créerait une nouvelle série et ferait exploser Prometheus.
      const base = typeof res.locals.base === 'string' ? res.locals.base : '';
      const route = req.route ? `${base}${req.route.path}`.replace(/(.)\/$/, '$1') : 'inconnue';
      this.requetes.inc({ methode: req.method, route, code: res.statusCode });
      fin({ methode: req.method, route });
    });
    next();
  };

  /**
   * À placer devant chaque routeur monté (app.use('/ateliers', noterBase, …)) :
   * Express efface req.baseUrl une fois sorti du routeur, on le garde pour la mesure.
   */
  static noterBase: RequestHandler = (req, res, next) => {
    res.locals.base = req.baseUrl;
    next();
  };

  /** Entoure un modèle de langage pour compter ses appels et mesurer leur durée. */
  mesurerModele(modele: ModeleLangage): ModeleLangage {
    return {
      completer: async (messages: Message[]) => {
        const fin = this.dureeIA.startTimer();
        try {
          const reponse = await modele.completer(messages);
          this.appelsIA.inc({ resultat: 'succes' });
          return reponse;
        } catch (erreur) {
          this.appelsIA.inc({ resultat: 'erreur' });
          throw erreur;
        } finally {
          fin();
        }
      },
    };
  }

  /** À brancher sur le client du modèle : il transmet les jetons consommés à chaque appel. */
  compterJetons = (usage: { entree: number; sortie: number }): void => {
    this.jetonsIA.inc({ sens: 'entree' }, usage.entree);
    this.jetonsIA.inc({ sens: 'sortie' }, usage.sortie);
  };

  /** Route /metriques, protégée par un jeton si METRIQUES_JETON est défini. */
  exposer(jetonAttendu?: string): RequestHandler {
    return async (req, res) => {
      if (jetonAttendu && req.headers.authorization !== `Bearer ${jetonAttendu}`) {
        res.status(401).json({ erreur: 'Accès réservé à la supervision.' });
        return;
      }
      res.type(this.registre.contentType).send(await this.registre.metrics());
    };
  }
}
